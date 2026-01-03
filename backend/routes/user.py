from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity,  get_jwt
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, Member, Post, Bookmark, Follow, Likes, Comment, Media
from sqlalchemy import desc

user_bp = Blueprint('user', __name__)

@user_bp.route('/<string:user_id>', methods=['GET'])
@jwt_required(optional=True)
def get_user_profile(user_id):
    current_user_id = get_jwt_identity() # 로그인하지 않은 경우 None 반환
    
    user = Member.query.filter_by(userID=user_id).first_or_404() # 사용자 조회 실패 시 404 에러 반환
    
    user_data = user.to_dict()
    
    # 사용자 통계 정보 조회 (게시물 수, 팔로워 수, 팔로잉 수)
    user_data['postCount'] = Post.query.filter_by(userKey=user.userKey).count()
    user_data['followerCount'] = Follow.query.filter_by(followingKey=user.userKey).count()
    user_data['followingCount'] = Follow.query.filter_by(followerKey=user.userKey).count()
    
    # 팔로우 상태 확인
    user_data['isFollowing'] = False
    user_data['isMe'] = False
    
    if current_user_id:
        if str(current_user_id) == str(user.userKey):
            user_data['isMe'] = True
        else:
             follow = Follow.query.filter_by(followerKey=current_user_id, followingKey=user.userKey).first()
             if follow:
                 user_data['isFollowing'] = True
                 
    return jsonify({'user': user_data}), 200

@user_bp.route('/<string:user_id>/posts', methods=['GET'])
@jwt_required(optional=True) # 좋아요 상태 확인 등을 위해 로그인 여부가 선택적으로 필요함
def get_user_posts(user_id):
    current_user_id = get_jwt_identity()
    user = Member.query.filter_by(userID=user_id).first_or_404()
    
    posts = Post.query.filter_by(userKey=user.userKey).order_by(desc(Post.createdAt)).all()
    
    result = []
    for post in posts:
        # 피드/그리드 호환을 위한 전체 상세 정보 포함
        p_data = post.to_dict()
        p_data['likeCount'] = Likes.query.filter_by(postKey=post.postKey).count()
        p_data['commentCount'] = Comment.query.filter_by(postKey=post.postKey).count()
        
        # 댓글 미리보기 (최신 3개)
        recent_comments = Comment.query.filter_by(postKey=post.postKey)\
            .order_by(desc(Comment.createdAt))\
            .limit(3).all()
        
        preview_comments = []
        for c in recent_comments:
            c_data = c.to_dict()
            c_author = Member.query.get(c.userKey)
            c_data['author'] = {
                'userID': c_author.userID,
                'profileImg': c_author.profileImg
            }
            preview_comments.append(c_data)
        
        preview_comments.reverse()
        p_data['preview_comments'] = preview_comments
        
        # 작성자 정보 추가 (PostCard 컴포넌트에서 표시하기 위해 필수)
        p_data['author'] = user.to_dict() 
        
        # 상호작용 상태 (로그인 사용자 기준)
        p_data['isLiked'] = False
        p_data['isBookmarked'] = False
        
        if current_user_id:
            if Likes.query.filter_by(postKey=post.postKey, userKey=current_user_id).first():
                p_data['isLiked'] = True
            if Bookmark.query.filter_by(postKey=post.postKey, userKey=current_user_id).first():
                p_data['isBookmarked'] = True
        
        result.append(p_data)
        
    return jsonify({'posts': result}), 200

@user_bp.route('/<string:user_id>/bookmarks', methods=['GET'])
@jwt_required()
def get_user_bookmarks(user_id):
    current_user_id = get_jwt_identity()
    target_user = Member.query.filter_by(userID=user_id).first_or_404()
    
    # 보안 검사: 내 북마크는 나만 볼 수 있어야 함
    if str(current_user_id) != str(target_user.userKey):
        return jsonify({'message': '권한이 없습니다.'}), 403
        
    bookmarks = Bookmark.query.filter_by(userKey=target_user.userKey).order_by(desc(Bookmark.createdAt)).all()
    
    result = []
    for b in bookmarks:
        post = Post.query.get(b.postKey)
        if post:
            p_data = post.to_dict()
            p_data['likeCount'] = Likes.query.filter_by(postKey=post.postKey).count()
            p_data['commentCount'] = Comment.query.filter_by(postKey=post.postKey).count()
            
            # Preview Comments
            recent_comments = Comment.query.filter_by(postKey=post.postKey)\
                .order_by(desc(Comment.createdAt))\
                .limit(3).all()
            
            preview_comments = []
            for c in recent_comments:
                c_data = c.to_dict()
                c_author = Member.query.get(c.userKey)
                c_data['author'] = {
                    'userID': c_author.userID,
                    'profileImg': c_author.profileImg
                }
                preview_comments.append(c_data)
            
            preview_comments.reverse()
            p_data['preview_comments'] = preview_comments
            # 저장됨 탭에서 게시물 카드를 표시하기 위해 원본 게시물 작성자 정보 필요
            p_data['author'] = post.author.to_dict()
            result.append(p_data)
            
    return jsonify({'posts': result}), 200

@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    current_user_id = get_jwt_identity()
    user = Member.query.get(current_user_id)
    
    
    name = request.form.get('name')
    bio = request.form.get('bio')
    website = request.form.get('website')
    
    # JSON 데이터 처리 (프론트엔드에서 FormData 대신 JSON을 보낼 경우 대비)
    # 현재 프론트엔드는 FormData를 사용하므로 이 블록은 레거시 지원 또는 예외 처리를 위한 것임
    if request.is_json:
        data = request.get_json()
        name = data.get('name')
        bio = data.get('bio')
        website = data.get('website')
        # JSON으로 프로필 이미지 URL 문자열이 넘어올 수도 있지만, 현재는 파일 업로드를 우선함

    if name is not None: user.name = name
    if bio is not None: user.bio = bio
    if website is not None: user.website = website
    
    # Image Upload
    if 'profileImg' in request.files:
        file = request.files['profileImg']
        if file and file.filename != '':
            from werkzeug.utils import secure_filename
            import os
            from config import Config
            import time
            
            ext = file.filename.rsplit('.', 1)[1].lower()
            filename = f"profile_{user.userKey}_{int(time.time())}.{ext}"
            # 파일 경로 및 URL 설정
            # 로컬 개발 환경: 실제 파일 시스템 경로 생성
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            
            # 권한 및 디렉토리 존재 여부는 app.py의 초기화 과정에서 이미 확인됨
            # 파일 저장 수행
            file.save(file_path)
            img_url = f"/static/uploads/{filename}"
            user.profileImg = img_url
            
    try:
        db.session.commit()
        return jsonify({'message': '프로필이 수정되었습니다.', 'user': user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({'message': '오류가 발생했습니다.'}), 500

@user_bp.route('/password', methods=['PUT'])
@jwt_required()
def change_password():
    current_user_id = get_jwt_identity()
    user = Member.query.get(current_user_id)
    
    data = request.get_json()
    current_password = data.get('currentPassword')
    new_password = data.get('newPassword')
    
    if not current_password or not new_password:
        return jsonify({'message': '모든 필드를 입력해주세요.'}), 400
    
    if not check_password_hash(user.userPW, current_password):
        return jsonify({'message': '현재 비밀번호가 일치하지 않습니다.'}), 401
        
    user.userPW = generate_password_hash(new_password)
    
    try:
        db.session.commit()
        return jsonify({'message': '비밀번호가 변경되었습니다.'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': '오류가 발생했습니다.'}), 500

# 사용자 검색 API (Reference: /search/users?q=)
@user_bp.route('/search/users', methods=['GET'])
def search_users():
    query = request.args.get('q', '')
    if not query:
        return jsonify({'users': []}), 200
        
    # Simple like search
    users = Member.query.filter(Member.userID.like(f"%{query}%") | Member.name.like(f"%{query}%")).all()
    
    return jsonify({'users': [u.to_dict() for u in users]}), 200

@user_bp.route('/<string:user_id>/follow', methods=['POST'])
@jwt_required()
def toggle_follow(user_id):
    current_user_id = get_jwt_identity()
    target_user = Member.query.filter_by(userID=user_id).first_or_404()
    
    if str(current_user_id) == str(target_user.userKey):
        return jsonify({'message': '자신을 팔로우할 수 없습니다.'}), 400
        
    existing_follow = Follow.query.filter_by(followerKey=current_user_id, followingKey=target_user.userKey).first()
    
    try:
        if existing_follow:
            db.session.delete(existing_follow)
            is_following = False
        else:
            new_follow = Follow(followerKey=current_user_id, followingKey=target_user.userKey)
            db.session.add(new_follow)
            is_following = True
            
            is_following = True
            
            # 알림 생성 로직
            from models import Notification
            noti = Notification(
                receiverKey=target_user.userKey,
                senderKey=current_user_id,
                type='follow',
                targetId=None
            )
            db.session.add(noti)
            
        db.session.commit()
        return jsonify({'isFollowing': is_following}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': '오류가 발생했습니다.'}), 500
