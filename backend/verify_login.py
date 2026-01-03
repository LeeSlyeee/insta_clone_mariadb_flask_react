from app import create_app
from models import db, Member
from werkzeug.security import check_password_hash

app = create_app()

with app.app_context():
    user = Member.query.filter_by(userID='kiking@example.com').first()
    if user:
        is_valid = check_password_hash(user.userPW, '1234')
        print(f"User: {user.userID}")
        print(f"Hash: {user.userPW}")
        print(f"Password '1234' matches: {is_valid}")
    else:
        print("User not found")
