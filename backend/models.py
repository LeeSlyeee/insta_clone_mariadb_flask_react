from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# 상호작용(좋아요, 북마크)을 위한 명시적 모델 정의
# 다대다 관계를 해소하고, 복합 키(Composite Key)를 사용하여 중복을 방지하며 추가 정보(Time)를 저장합니다.

class Member(db.Model):
    """
    회원 정보를 저장하는 테이블 모델
    - 사용자 인증 및 프로필 정보를 관리합니다.
    """
    __tablename__ = 'Member'
    userKey = db.Column(db.Integer, primary_key=True, autoincrement=True) # 고유 식별 키
    userID = db.Column(db.String(50), nullable=False, unique=True) # 사용자 핸들 (아이디)
    email = db.Column(db.String(100), nullable=True, unique=True) # 로그인용 이메일 중복 방지 (Privacy Refactor 추가)
    userPW = db.Column(db.String(255), nullable=False) # 해시된 비밀번호
    name = db.Column(db.String(100)) # 사용자 이름
    bio = db.Column(db.Text) # 프로필 소개
    website = db.Column(db.String(255)) # 웹사이트 링크
    profileImg = db.Column(db.String(255)) # 프로필 이미지 URL
    
    # 관계 설정
    posts = db.relationship('Post', backref='author', lazy=True, cascade='all, delete-orphan') # 작성한 게시물
    comments = db.relationship('Comment', backref='author', lazy=True) # 작성한 댓글
    
    def to_dict(self):
        """객체 정보를 딕셔너리로 변환 (JSON 응답용)"""
        return {
            'userKey': self.userKey,
            'userID': self.userID,
            'name': self.name,
            'bio': self.bio,
            'website': self.website,
            'profileImg': self.profileImg
        }

class Post(db.Model):
    """
    게시물 정보를 저장하는 테이블 모델
    """
    __tablename__ = 'Post'
    postKey = db.Column(db.Integer, primary_key=True, autoincrement=True)
    userKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), nullable=False) # 작성자 FK
    caption = db.Column(db.Text) # 게시글 내용
    location = db.Column(db.String(255)) # 위치 정보
    createdAt = db.Column(db.DateTime, default=datetime.utcnow) # 생성 시간
    
    # 관계 설정 (Cascade 삭제 적용)
    media = db.relationship('Media', backref='post', lazy=True, cascade='all, delete-orphan')
    comments = db.relationship('Comment', backref='post', lazy=True, cascade='all, delete-orphan')
    likes = db.relationship('Likes', backref='post', lazy=True, cascade='all, delete-orphan')
    bookmarks = db.relationship('Bookmark', backref='post', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        """게시물 정보 변환 (미디어 포함)"""
        return {
            'postKey': self.postKey,
            'userKey': self.userKey,
            'caption': self.caption,
            'location': self.location,
            'createdAt': self.createdAt.isoformat(),
            'media': [m.to_dict() for m in self.media],
            # counts can be added dynamically
        }

class Media(db.Model):
    """
    게시물에 포함된 미디어(이미지, 동영상) 정보
    """
    __tablename__ = 'Media'
    mediaKey = db.Column(db.Integer, primary_key=True, autoincrement=True)
    postKey = db.Column(db.Integer, db.ForeignKey('Post.postKey', ondelete='CASCADE'), nullable=False)
    url = db.Column(db.String(500), nullable=False) # 파일 경로 또는 URL
    type = db.Column(db.String(20), nullable=False) # 'image' 또는 'video'
    order = db.Column(db.Integer, default=0) # 표시 순서

    def to_dict(self):
        return {
            'mediaKey': self.mediaKey,
            'url': self.url,
            'type': self.type,
            'order': self.order
        }

class Comment(db.Model):
    """
    댓글 및 대댓글 정보
    """
    __tablename__ = 'Comment'
    commentKey = db.Column(db.Integer, primary_key=True, autoincrement=True)
    postKey = db.Column(db.Integer, db.ForeignKey('Post.postKey', ondelete='CASCADE'), nullable=False)
    userKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    parentKey = db.Column(db.Integer, db.ForeignKey('Comment.commentKey', ondelete='CASCADE'), nullable=True) # 대댓글을 위한 부모 댓글 키
    depth = db.Column(db.Integer, default=0) # 댓글 깊이 (0: 댓글, 1: 대댓글 등)
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)

    # 대댓글 관계 (Self-referential)
    replies = db.relationship('Comment', backref=db.backref('parent', remote_side=[commentKey]), lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'commentKey': self.commentKey,
            'postKey': self.postKey,
            'userKey': self.userKey,
            'content': self.content,
            'parentKey': self.parentKey,
            'depth': self.depth,
            'createdAt': self.createdAt.isoformat(),
            'author': self.author.to_dict() if self.author else None
        }

# --- 상호작용 테이블 (복합 기본 키 사용) ---
class Likes(db.Model):
    __tablename__ = 'Likes'
    postKey = db.Column(db.Integer, db.ForeignKey('Post.postKey', ondelete='CASCADE'), primary_key=True)
    userKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), primary_key=True)
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)

class Bookmark(db.Model):
    __tablename__ = 'Bookmark'
    userKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), primary_key=True)
    postKey = db.Column(db.Integer, db.ForeignKey('Post.postKey', ondelete='CASCADE'), primary_key=True)
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)

class Follow(db.Model):
    __tablename__ = 'Follow'
    followerKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), primary_key=True)
    followingKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), primary_key=True)
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)

class Notification(db.Model):
    """
    알림 정보 (좋아요, 댓글, 팔로우 등)
    """
    __tablename__ = 'Notification'
    notiKey = db.Column(db.Integer, primary_key=True, autoincrement=True)
    receiverKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), nullable=False) # 수신자
    senderKey = db.Column(db.Integer, db.ForeignKey('Member.userKey', ondelete='CASCADE'), nullable=False) # 발신자
    type = db.Column(db.String(20), nullable=False) # 알림 유형: 'like', 'comment', 'follow'
    targetId = db.Column(db.Integer, nullable=True) # 관련 게시물 키 등
    isRead = db.Column(db.Boolean, default=False) # 읽음 상태
    createdAt = db.Column(db.DateTime, default=datetime.utcnow)
    
    sender = db.relationship('Member', foreign_keys=[senderKey])
    receiver = db.relationship('Member', foreign_keys=[receiverKey])

    def to_dict(self):
        return {
            'notiKey': self.notiKey,
            'type': self.type,
            'targetId': self.targetId,
            'isRead': self.isRead,
            'createdAt': self.createdAt.isoformat(),
            'sender': self.sender.to_dict()
        }
