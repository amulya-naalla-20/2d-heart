"""
Test login credentials and password verification
"""
from database import SessionLocal
from models import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

db = SessionLocal()

# Check user exists
user = db.query(User).filter(User.email == "doctor@test.com").first()

if user:
    print(f"✓ User found: {user.email}")
    print(f"  Name: {user.full_name}")
    print(f"  Role: {user.role}")
    print(f"  Password hash: {user.password_hash[:50]}...")
    
    # Test password verification
    try:
        result = pwd_context.verify("password", user.password_hash)
        print(f"\n✓ Password verification: {result}")
        if result:
            print("  ✅ Password 'password' matches!")
        else:
            print("  ❌ Password does NOT match!")
    except Exception as e:
        print(f"\n❌ Password verification error: {e}")
else:
    print("❌ User not found!")

db.close()
