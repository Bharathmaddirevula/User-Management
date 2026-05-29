from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./sql_app.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def run_migrations():
    """Add any missing columns to existing tables (safe to run on every startup)."""
    with engine.connect() as conn:
        # Check existing columns in 'roles'
        result = conn.execute(text("PRAGMA table_info(roles)"))
        existing = {row[1] for row in result.fetchall()}  # row[1] = column name

        if "level" not in existing:
            conn.execute(text("ALTER TABLE roles ADD COLUMN level INTEGER DEFAULT 99"))
            conn.commit()

        if "description" not in existing:
            conn.execute(text("ALTER TABLE roles ADD COLUMN description TEXT DEFAULT ''"))
            conn.commit()

        # Check existing columns in 'users'
        result_users = conn.execute(text("PRAGMA table_info(users)"))
        existing_users = {row[1] for row in result_users.fetchall()}
        
        user_columns_to_add = [
            ("full_name", "TEXT"),
            ("phone_number", "TEXT"),
            ("department", "TEXT"),
            ("employee_id", "TEXT"),
            ("profile_image", "TEXT"),
            ("created_by_id", "INTEGER")
        ]
        
        for col_name, col_type in user_columns_to_add:
            if col_name not in existing_users:
                conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}"))
                conn.commit()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

