from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Likes, Bookmark, Comment, Post, Notification, Member

interaction_bp = Blueprint('interaction', __name__)

# --- Likes ---
@interaction_bp.route('/post/<int:post_id>/like', methods=['POST'])
@jwt_required()
def toggle_like(post_id):
    current_user_id = get_jwt_identity()
    post = Post.query.get_or_404(post_id)
    
    existing_like = Likes.query.filter_by(postKey=post_id, userKey=current_user_id).first()
    
    try:
        if existing_like:
            db.session.delete(existing_like)
            liked = False
        else:
            new_like = Likes(postKey=post_id, userKey=current_user_id)
            db.session.add(new_like)
            liked = True
            
            # Create Notification (if not self-like)
            if str(post.userKey) != str(current_user_id):
                noti = Notification(
                    receiverKey=post.userKey,
                    senderKey=current_user_id,
                    type='like',
                    targetId=post.postKey
                )
                db.session.add(noti)

        db.session.commit()
        return jsonify({'liked': liked}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': '오류가 발생했습니다.'}), 500

# --- Bookmarks ---
@interaction_bp.route('/post/<int:post_id>/bookmark', methods=['POST'])
@jwt_required()
def toggle_bookmark(post_id):
    current_user_id = get_jwt_identity()
    
    existing_bookmark = Bookmark.query.filter_by(postKey=post_id, userKey=current_user_id).first()
    
    try:
        if existing_bookmark:
            db.session.delete(existing_bookmark)
            bookmarked = False
        else:
            new_bookmark = Bookmark(postKey=post_id, userKey=current_user_id)
            db.session.add(new_bookmark)
            bookmarked = True
            
        db.session.commit()
        return jsonify({'bookmarked': bookmarked}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': '오류가 발생했습니다.'}), 500

# --- Comments ---
@interaction_bp.route('/post/<int:post_id>/comments', methods=['GET'])
def get_comments(post_id):
    """
    댓글 조회 API
    - 특정 게시물의 모든 댓글을 조회합니다.
    - 현재는 평면적인 리스트로 반환하며, 프론트엔드에서 구조화할 수 있습니다.
    - 요구사항 110-112: 인라인 댓글 및 프리뷰(3개) 기능을 지원합니다.
    """
    
    comments = Comment.query.filter_by(postKey=post_id)\
        .order_by(Comment.createdAt.asc())\
        .all()
        
    result = []
    for c in comments:
        c_data = c.to_dict()
        # 작성자 간단 정보 추가
        author = Member.query.get(c.userKey)
        c_data['author'] = {
            'userID': author.userID,
            'profileImg': author.profileImg
        }
        result.append(c_data)
        
    return jsonify({'comments': result}), 200

@interaction_bp.route('/post/<int:post_id>/comments', methods=['POST'])
@jwt_required()
def create_comment(post_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    content = data.get('content')
    parent_key = data.get('parentKey') # 대댓글일 경우 부모 댓글 키 (선택 사항)
    
    if not content:
        return jsonify({'message': '내용을 입력해주세요.'}), 400
        
    try:
        post = Post.query.get_or_404(post_id)
        
        new_comment = Comment(
            postKey=post_id,
            userKey=current_user_id,
            content=content,
            parentKey=parent_key,
            depth=1 if parent_key else 0 # 대댓글 깊이 설정 (간소화된 로직)
        )
        db.session.add(new_comment)
        
        # 알림 생성 (작성자가 본인이 아닌 경우)
        if str(post.userKey) != str(current_user_id):
             noti = Notification(
                receiverKey=post.userKey,
                senderKey=current_user_id,
                type='comment',
                targetId=post.postKey
            )
             db.session.add(noti)
            
        db.session.commit()
        
        # 프론트엔드 추가용 전체 댓글 객체 반환
        c_data = new_comment.to_dict()
        author = Member.query.get(current_user_id)
        c_data['author'] = {
            'userID': author.userID,
            'profileImg': author.profileImg
        }
        
        return jsonify({'message': '댓글이 작성되었습니다.', 'comment': c_data}), 201
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({'message': '댓글 작성 중 오류가 발생했습니다.'}), 500
