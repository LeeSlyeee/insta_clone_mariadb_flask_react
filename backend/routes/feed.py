import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db, Post, Media, Member, Likes, Bookmark, Comment
from sqlalchemy import desc

feed_bp = Blueprint('feed', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@feed_bp.route('', methods=['POST'])
@jwt_required()
def create_post():
    """
    게시글 생성 API
    - 캡션, 위치, 미디어 파일들을 받아 새로운 게시글을 생성합니다.
    """
    try:
        current_user_id = get_jwt_identity()
        
        # 폼 데이터 추출
        caption = request.form.get('caption', '')
        location = request.form.get('location', '')
        
        # 파일 확인
        if 'files' not in request.files:
             return jsonify({'message': '파일이 없습니다.'}), 400
        
        files = request.files.getlist('files')
        
        if not files or files[0].filename == '':
            return jsonify({'message': '파일을 선택해주세요.'}), 400

        # 게시글 메타데이터 저장
        new_post = Post(
            userKey=current_user_id,
            caption=caption,
            location=location
        )
        db.session.add(new_post)
        db.session.flush() # postKey 생성을 위해 flush
        
        # 파일 저장 및 미디어 정보 DB 저장
        for idx, file in enumerate(files):
            if file and allowed_file(file.filename):
                ext = file.filename.rsplit('.', 1)[1].lower()
                filename = f"{uuid.uuid4()}.{ext}"
                file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                file.save(file_path)
                
                media_type = 'video' if ext in ['mp4', 'mov'] else 'image'
                # URL 생성 (로컬 정적 파일 경로)
                url = f"/static/uploads/{filename}"
                
                new_media = Media(
                    postKey=new_post.postKey,
                    url=url,
                    type=media_type,
                    order=idx
                )
                db.session.add(new_media)
        
        db.session.commit()
        return jsonify({'message': '게시글이 성공적으로 업로드되었습니다.', 'post': new_post.to_dict()}), 201

    except Exception as e:
        db.session.rollback()
        print(f"Error uploading post: {e}")
        return jsonify({'message': '게시글 업로드 중 오류가 발생했습니다.'}), 500

@feed_bp.route('', methods=['GET'])
@jwt_required(optional=True) # 비로그인 사용자에게도 피드 노출 (Spec: Global Feed)
def get_feed():
    """
    피드 조회 API
    - 전체 게시글을 최신순으로 페이징하여 조회합니다.
    - 로그인 사용자의 경우 좋아요, 북마크 상태를 포함합니다.
    - 댓글 미리보기(최신 3개) 정보를 포함합니다.
    """
    try:
        current_user_id = get_jwt_identity() # 비로그인 시 None
        page = request.args.get('page', 1, type=int)
        per_page = 10
        
        # 글로벌 피드: 생성일시 기준 내림차순 정렬
        pagination = Post.query.order_by(desc(Post.createdAt)).paginate(page=page, per_page=per_page, error_out=False)
        posts = pagination.items
        
        result = []
        for post in posts:
            post_data = post.to_dict()
            
            # 작성자 정보 추가
            author = Member.query.get(post.userKey)
            post_data['author'] = author.to_dict()
            
            # 상호작용 상태 (로그인한 경우)
            post_data['isLiked'] = False
            post_data['isBookmarked'] = False
            
            if current_user_id:
                if Likes.query.filter_by(postKey=post.postKey, userKey=current_user_id).first():
                    post_data['isLiked'] = True
                if Bookmark.query.filter_by(postKey=post.postKey, userKey=current_user_id).first():
                    post_data['isBookmarked'] = True
            
            # 좋아요 및 댓글 수 카운트
            post_data['likeCount'] = Likes.query.filter_by(postKey=post.postKey).count()
            post_data['commentCount'] = Comment.query.filter_by(postKey=post.postKey).count()
            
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
            
            # 오래된 순으로 정렬 (UI 표시용)
            preview_comments.reverse()
            post_data['preview_comments'] = preview_comments
            
            result.append(post_data)
            
        return jsonify({
            'posts': result,
            'total': pagination.total,
            'pages': pagination.pages,
            'has_next': pagination.has_next
        }), 200

    except Exception as e:
        print(f"Error fetching feed: {e}")
        return jsonify({'message': '피드를 불러오는 중 오류가 발생했습니다.'}), 500

@feed_bp.route('/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_post(post_id):
    """
    게시글 삭제 API
    - 본인이 작성한 게시글만 삭제 가능합니다.
    - 게시글에 연결된 미디어 파일도 파일시스템에서 함께 삭제합니다.
    """
    current_user_id = get_jwt_identity()
    post = Post.query.get_or_404(post_id)
    
    # 권한 확인 (작성자 본인 여부)
    if str(post.userKey) != str(current_user_id):
        return jsonify({'message': '권한이 없습니다.'}), 403
        
    try:
        # 파일 시스템에서 미디어 파일 삭제
        for media in post.media:
            # URL에서 파일명 추출 (예: /static/uploads/filename)
            if 'static/uploads/' in media.url:
                filename = media.url.split('static/uploads/')[-1]
                file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                if os.path.exists(file_path):
                    os.remove(file_path)
        
        db.session.delete(post)
        db.session.commit()
        return jsonify({'message': '게시글이 삭제되었습니다.'}), 200
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({'message': '삭제 중 오류가 발생했습니다.'}), 500
