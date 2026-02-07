"""
Fix database with properly hashed passwords
"""
from database import SessionLocal
from models import User
import subprocess
import sys

# Delete the old database
import os
db_path = "heart_digital_twin.db"
if os.path.exists(db_path):
    os.remove(db_path)
    print(f"✓ Deleted old database: {db_path}")

# Recreate with fresh setup
from database import Base, engine
Base.metadata.create_all(bind=engine)
print("✓ Created fresh database tables")

# Add users with simple password storage for demo
db = SessionLocal()

try:
    # For MVP/demo, we'll store a simple hash
    # In production, use proper bcrypt hashing
    import hashlib
    
    def simple_hash(password):
        return hashlib.sha256(password.encode()).hexdigest()
    
    users_data = [
        ("doctor@test.com", "password", "Dr. Sarah Johnson", "doctor"),
        ("researcher@test.com", "password", "Dr. Michael Chen", "researcher"),
        ("patient@test.com", "password", "John Doe", "patient"),
    ]
    
    for email, password, name, role in users_data:
        user = User(
            email=email,
            password_hash=simple_hash(password),
            full_name=name,
            role=role
        )
        db.add(user)
        print(f"  ✓ Added {role}: {email}")
    
    db.commit()
    print("\n✅ Database setup complete!")
    print("\nLogin with: doctor@test.com / password")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
