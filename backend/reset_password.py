from app import create_app
from models import db, Member
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    user = Member.query.filter_by(userID='kiking@example.com').first()
    if user:
        user.userPW = generate_password_hash('1234')
        db.session.commit()
        print(f"Password for {user.userID} reset to '1234'")
    else:
        print("User not found")
