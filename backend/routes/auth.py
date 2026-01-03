from flask import Blueprint, request, jsonify # Flask: 블루프린트(모듈화), 요청 파싱, JSON 응답
from werkzeug.security import generate_password_hash, check_password_hash # 보안: 비밀번호 암호화(해싱) 및 검증
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity,  get_jwt # 인증: JWT 토큰 생성, 갱신, 보호, 사용자 식별
from models import db, Member # 데이터베이스: DB 객체 및 회원 모델
from datetime import timedelta # 유틸: 토큰 만료 시간 설정을 위한 시간 계산 객체

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    회원가입 API
    - 이메일, 아이디(핸들), 비밀번호를 받아 새로운 사용자를 생성합니다.
    - 필수 필드 검증 및 중복 체크(이메일, 아이디)를 수행합니다.
    """
    data = request.get_json()
    email = data.get('email')
    user_id = data.get('userID') # Handle (사용자 식별 아이디)
    password = data.get('userPW')
    name = data.get('name')
    # 선택 필드
    bio = data.get('bio', '')
    website = data.get('website', '')
    
    # 필수 입력값 검증
    if not email or not user_id or not password:
        return jsonify({'message': '이메일, 아이디, 비밀번호는 필수입니다.'}), 400
        
    # 중복 회원 검사 (이메일 또는 아이디)
    if Member.query.filter((Member.email == email) | (Member.userID == user_id)).first():
        return jsonify({'message': '이미 존재하는 이메일 또는 아이디입니다.'}), 409
        
    # 비밀번호 해싱 및 사용자 객체 생성
    hashed_password = generate_password_hash(password)
    new_user = Member(
        email=email,
        userID=user_id,
        userPW=hashed_password,
        name=name,
        bio=bio,
        website=website,
        profileImg='' # 기본값: 빈 문자열 (프론트에서 기본 이미지 처리 가능)
    )
    
    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({'message': '회원가입이 완료되었습니다.'}), 201
    except Exception as e:
        db.session.rollback() # 트랜잭션 롤백
        return jsonify({'message': '회원가입 중 오류가 발생했습니다.', 'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    로그인 API
    - 아이디(또는 이메일)와 비밀번호를 검증하고 JWT 토큰을 발급합니다.
    """
    data = request.get_json()
    login_id = data.get('userID') # 프론트엔드에서는 'userID' 필드로 이메일 또는 ID를 전송
    password = data.get('userPW')
    
    if not login_id or not password:
         return jsonify({'message': '아이디(이메일)와 비밀번호를 입력해주세요.'}), 400

    # 이메일 또는 아이디로 사용자 조회
    user = Member.query.filter((Member.email == login_id) | (Member.userID == login_id)).first()
    
    # 비밀번호 검증
    if user:
        is_valid = check_password_hash(user.userPW, password)
    else:
        is_valid = False

    if not user or not is_valid:
        return jsonify({'message': '아이디 또는 비밀번호가 올바르지 않습니다.'}), 401
        
    # JWT 토큰 생성 (Access Token & Refresh Token)
    access_token = create_access_token(identity=str(user.userKey), expires_delta=timedelta(hours=1))
    refresh_token = create_refresh_token(identity=str(user.userKey), expires_delta=timedelta(days=30))
    
    return jsonify({
        'message': '로그인 성공',
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': user.to_dict()
    }), 200

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    """
    토큰 갱신 API
    - 유효한 Refresh Token을 사용하여 새로운 Access Token을 발급합니다.
    """
    current_user = get_jwt_identity()
    new_access_token = create_access_token(identity=current_user, expires_delta=timedelta(hours=1))
    return jsonify({'access_token': new_access_token}), 200
