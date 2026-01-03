# 임포트: Flask 프레임워크 및 필수 확장 모듈
from flask import Flask, jsonify # 웹 애플리케이션 생성 및 JSON 응답 유틸리티
from flask_cors import CORS # Cross-Origin Resource Sharing (프론트엔드-백엔드 연동) 처리
from flask_jwt_extended import JWTManager # JWT 기반 인증 토큰 관리
from flask_migrate import Migrate # 데이터베이스 마이그레이션 관리 (스키마 변경 추적)
import os # 운영체제 기능 (파일 경로 등) 접근
from config import Config # 앱 설정 클래스 로드
from models import db # SQLAlchemy 데이터베이스 객체 로드

# 블루프린트 임포트: 기능별 라우트 모듈화
from routes.auth import auth_bp # 인증 관련 라우트 (로그인/회원가입)
from routes.feed import feed_bp # 피드/게시물 관련 라우트
from routes.interaction import interaction_bp # 좋아요/댓글 등 상호작용 라우트
from routes.user import user_bp # 사용자 프로필 관련 라우트
from routes.notification import notification_bp # 알림 관련 라우트

def create_app():
    """
    Flask 애플리케이션 팩토리 함수
    - 설정 로드, DB 초기화, 블루프린트 등록 등을 수행합니다.
    """
    app = Flask(__name__)
    app.config.from_object(Config)

    # 업로드 폴더 존재 여부 확인 및 생성
    if not os.path.exists(app.config['UPLOAD_FOLDER']):
        os.makedirs(app.config['UPLOAD_FOLDER'])

    # 확장 모듈 초기화
    db.init_app(app)
    migrate = Migrate(app, db) # DB 마이그레이션 도구
    jwt = JWTManager(app) # JWT 인증 관리
    CORS(app) # 개발 편의를 위해 모든 출처 허용 (배포 시 보안 설정 필요)

    # 블루프린트 등록: 각 기능별 URL 프리픽스 설정
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(feed_bp, url_prefix='/posts')
    app.register_blueprint(user_bp, url_prefix='/users')
    app.register_blueprint(interaction_bp, url_prefix='/interactions')
    app.register_blueprint(notification_bp, url_prefix='/notifications')
    
    # 기본 헬스 체크 경로
    @app.route('/')
    def index():
        return jsonify({"message": "InstaClone Backend v2 Running"})

    return app

app = create_app()

if __name__ == '__main__':
    app.run(port=5001, debug=True)
