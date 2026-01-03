from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Notification
from sqlalchemy import desc

notification_bp = Blueprint('notification', __name__)

@notification_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications():
    current_user_id = get_jwt_identity()
    
    # 읽지 않은 알림 또는 전체 알림 조회 (최신 50개 제한)
    notis = Notification.query.filter_by(receiverKey=current_user_id)\
        .order_by(desc(Notification.createdAt))\
        .limit(50)\
        .all()
        
    # 읽음 처리 로직 (선택적: 조회 시 즉시 읽음 처리 또는 별도 엔드포인트)
    # 현재는 단순 조회만 수행
    
    result = []
    for n in notis:
        result.append(n.to_dict())
        
    return jsonify({'notifications': result}), 200
