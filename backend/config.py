import os # 운영체제 기능 및 환경 변수 접근
from dotenv import load_dotenv # .env 파일 로드를 위한 라이브러리

# .env 파일 로드 (환경 변수 활성화)
# 프로젝트 루트에 있는 .env 파일에서 설정값을 읽어와 os.environ에 적재합니다.
load_dotenv()

class Config:
    # 보안 (Security) 설정
    # SECRET_KEY: 세션 관리 및 암호화 서명에 사용 (실제 배포 시 환경변수로 관리 필수)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'default-secret-key'
    # JWT_SECRET_KEY: JWT 토큰 생성 및 검증에 사용되는 키
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'default-jwt-secret-key'
    
    # 데이터베이스 (Database) 설정
    # .env 파일에서 환경 변수로 관리되는 DB 접속 정보를 가져옵니다.
    # 이렇게 하면 소스 코드에 비밀번호가 노출되지 않아 보안이 강화됩니다.
    DB_USER = os.environ.get('DB_USER')
    DB_PASSWORD = os.environ.get('DB_PASSWORD')
    DB_HOST = os.environ.get('DB_HOST')
    DB_NAME = os.environ.get('DB_NAME')
    DB_CHARSET = os.environ.get('DB_CHARSET', 'utf8mb4')

    # 가져온 정보들을 조합하여 SQLAlchemy 접속 URI 생성
    SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}/{DB_NAME}?charset={DB_CHARSET}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False # SQLAlchemy 이벤트 시스템 비활성화 (성능 최적화)
    
    # 파일 업로드 (Uploads) 설정
    BASE_DIR = os.path.abspath(os.path.dirname(__file__)) # 현재 파일 기준 절대 경로
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'static', 'uploads') # 업로드 파일 저장 위치
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 최대 업로드 크기 제한 (16MB)
