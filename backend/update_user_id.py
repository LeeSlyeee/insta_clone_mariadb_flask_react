from app import create_app
from models import db, Member

app = create_app()

with app.app_context():
    user = Member.query.filter_by(userID='kiking@example.com').first()
    if user:
        user.userID = 'kiking' # Change to simple handle
        db.session.commit()
        print(f"Updated userID to 'kiking'")
    else:
        print("User 'kiking@example.com' not found (might have been already updated or deleted)")
