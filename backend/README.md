# Backend

FastAPI owns frame validation, ISL inference, and MySQL database management.

## Database (MySQL)

SignNodeTogether uses a MySQL database with SQLAlchemy ORM and PyMySQL.

### Tables:
- `users`: User authentication, profile info, and academic institution. Passwords hashed using `bcrypt`.
- `user_settings`: User accessibility preferences (`tts_enabled`, `landmarks_enabled`, `high_contrast`).
- `call_history`: Real-time WebRTC call sessions and durations.

### Setup Instructions:

1. **Import Schema (Optional / Standalone MySQL):**
   ```bash
   mysql -u root -p < backend/schema.sql
   ```
   *(Note: FastAPI also automatically initializes and creates missing tables on startup via SQLAlchemy `create_all`)*

2. **Configure Environment Variables (`.env`):**
   Copy `.env.example` to `.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Set your connection string:
   ```env
   DATABASE_URL=mysql+pymysql://username:password@hostname:3306/signnodetogether
   ```
   *(If MySQL is not available locally or in dev, the server gracefully falls back to local SQLite to ensure zero-downtime execution)*

## Run

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python -m uvicorn backend.app.main:app --reload --port 8000
```

## API Endpoints:

- `GET /health` - Service health check
- `GET /api/db-status` - Database health & table diagnostics
- `POST /api/auth/signup` - Register a new user account
- `POST /api/auth/signin` - Authenticate user & get JWT token
- `GET /api/auth/me` - Get current authenticated user profile
- `PUT /api/auth/profile` - Update profile details
- `PUT /api/auth/password` - Change password
- `PUT /api/auth/settings` - Update accessibility preferences
- `GET /api/history/calls` - Retrieve call history
- `POST /api/history/calls` - Record completed call
- `WS /ws/interpreter` - Real-time ISL WebSocket inference

