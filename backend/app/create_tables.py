from app.database import Base, engine

# Import all database models
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.conversion_history import ConversionHistory
from app.models.generated_files import GeneratedFile


# Create all tables in MySQL
Base.metadata.create_all(bind=engine)

print("All database tables created successfully!")