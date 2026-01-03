from app import create_app
from models import db, Member

app = create_app()

with app.app_context():
    users = Member.query.all()
    print(f"Total users: {len(users)}")
    for u in users:
        print(f"User: {u.userID}, Name: {u.name}, Password Hash: {u.userPW[:20]}...")
