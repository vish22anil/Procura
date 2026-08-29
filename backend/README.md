# Procura Backend Service

FastAPI-powered backend service for the Procura AI Procurement Intelligence Platform.

---

## Directory Structure

```text
backend/
├── app/
│   ├── main.py            # FastAPI application factory & middleware
│   ├── core/
│   │   └── config.py      # Pydantic Settings & environment config
│   ├── api/
│   │   └── routes/        # API v1 route handlers (health, etc.)
│   ├── models/            # SQLAlchemy declarative models
│   ├── schemas/           # Pydantic request/response schemas
│   ├── services/          # Business logic & domain services
│   └── db/                # Engine, sessionmaker, and DB dependencies
├── alembic/               # Database migration scripts
├── tests/                 # Pytest test suite
├── alembic.ini            # Alembic configuration
├── requirements.txt       # Python dependencies
└── README.md
```

---

## Getting Started

### 1. Create and Activate Virtual Environment

```bash
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Development Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Interactive API Documentation

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Health Check**: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## Running Tests

```bash
pytest tests/ -v
```
