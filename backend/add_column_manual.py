from app import create_app
from models import db
from sqlalchemy import text

app = create_app()

with app.app_context():
    try:
        # Check if column exists first to avoid error
        with db.engine.connect() as conn:
            # MariaDB syntax to check column might be complex, easier to just try add and catch
            try:
                print("Attempting to add 'email' column to Member table...")
                conn.execute(text("ALTER TABLE Member ADD COLUMN email VARCHAR(100) UNIQUE;"))
                print("Column 'email' added successfully.")
            except Exception as e:
                print(f"Column might already exist or error: {e}")
                
    except Exception as e:
        print(f"Database connection error: {e}")
