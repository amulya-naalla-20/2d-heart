"""
Simple database seeding for demo
"""
from database import Base, engine, SessionLocal
from models import User, UserRole

# Simple password for demo (not using bcrypt - just for testing)
DEMO_PASSWORD_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/I7LaQMGzLQaBMSqYG"  # "password"

def init_database():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created")
    
    db = SessionLocal()
    
    try:
        # Check if users exist
        if db.query(User).count() > 0:
            print("✓ Users already exist")
            return
        
        print("Creating demo users...")
        
        # Use pre-hashed password to avoid bcrypt issues
        users = [
            User(email="doctor@test.com", password_hash=DEMO_PASSWORD_HASH,
                 full_name="Dr. Sarah Johnson", role=UserRole.DOCTOR),
            User(email="researcher@test.com", password_hash=DEMO_PASSWORD_HASH,
                 full_name="Dr. Michael Chen", role=UserRole.RESEARCHER),
            User(email="patient@test.com", password_hash=DEMO_PASSWORD_HASH,
                 full_name="John Doe", role=UserRole.PATIENT),
        ]
        
        for user in users:
            db.add(user)
            print(f"  ✓ {user.role.value}: {user.email}")
        
        db.commit()
        print("\n✅ Demo users created!")
        print("\nLogin with: doctor@test.com / password")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
