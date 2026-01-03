from app import create_app
from models import db, Member

app = create_app()

with app.app_context():
    users = Member.query.all()
    print(f"Found {len(users)} users to migrate.")
    
    count = 0
    for user in users:
        # If email is already set, skip
        if user.email:
            continue
            
        # Current userID is email-like e.g. "test@example.com"
        old_id = user.userID
        if '@' in old_id:
            email = old_id
            new_handle = old_id.split('@')[0]
            
            # Check if handle already taken (unlikely in this migration flow but possible)
            # If taken, append random or keep original? For now, assume unique split.
            
            user.email = email
            user.userID = new_handle
            db.session.add(user)
            count += 1
            print(f"Migrated: {old_id} -> ID: {new_handle}, Email: {email}")
    
    try:
        db.session.commit()
        print(f"Successfully migrated {count} users.")
    except Exception as e:
        db.session.rollback()
        print(f"Migration failed: {e}")
