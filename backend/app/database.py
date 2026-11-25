import os
import logging
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("signnodetogether.database")

# Load environment variables from .env file in backend root
env_path = Path(__file__).resolve().parent.parent / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

# Build database URL
raw_db_url = os.getenv("DATABASE_URL") or os.getenv("MYSQL_URL")

if not raw_db_url:
    # Build from individual env vars if provided
    db_host = os.getenv("DB_HOST")
    db_port = os.getenv("DB_PORT", "3306")
    db_user = os.getenv("DB_USER", "root")
    db_password = os.getenv("DB_PASSWORD", "")
    db_name = os.getenv("DB_NAME", "signnodetogether")
    
    if db_host:
        raw_db_url = f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"

# Normalize URL for SQLAlchemy
db_url = None
if raw_db_url:
    # Ensure pymysql driver dialect is specified if standard mysql:// is used
    if raw_db_url.startswith("mysql://"):
        db_url = raw_db_url.replace("mysql://", "mysql+pymysql://", 1)
    else:
        db_url = raw_db_url

# Fallback mechanism: SQLite if MySQL is not configured or cannot be reached
is_sqlite_fallback = False
engine = None

if db_url:
    try:
        # Create MySQL engine with connection pool & pre-ping to handle drops
        test_engine = create_engine(
            db_url,
            pool_recycle=3600,
            pool_pre_ping=True,
            connect_args={"connect_timeout": 5}
        )
        # Verify connection immediately
        with test_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        engine = test_engine
        logger.info(f"Connected successfully to MySQL database: {db_url.split('@')[-1] if '@' in db_url else 'configured db'}")
    except Exception as e:
        logger.warning(
            f"Failed to connect to configured MySQL database ({e}). "
            "Falling back to local SQLite database (sqlite:///./sql_app.db) to ensure zero-downtime execution."
        )
        is_sqlite_fallback = True

if engine is None:
    # Fallback SQLite engine
    sqlite_path = Path(__file__).resolve().parent.parent / "sql_app.db"
    db_url = f"sqlite:///{sqlite_path.as_posix()}"
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False}
    )
    is_sqlite_fallback = True
    logger.info(f"Using SQLite database engine at {sqlite_path}")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency to yield database sessions per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_health() -> dict:
    """Diagnostic helper for checking database status, engine, and tables."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        
        dialect_name = engine.dialect.name
        from sqlalchemy import inspect
        inspector = inspect(engine)
        table_names = inspector.get_table_names()

        return {
            "status": "healthy",
            "dialect": dialect_name,
            "is_fallback": is_sqlite_fallback,
            "tables": table_names,
            "connected": True
        }
    except Exception as exc:
        return {
            "status": "unhealthy",
            "error": str(exc),
            "connected": False
        }
