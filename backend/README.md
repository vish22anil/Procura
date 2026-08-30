# Procura Backend Service

FastAPI-powered backend service for the Procura AI Procurement Intelligence Platform.
Built on SQLAlchemy 2.x, PostgreSQL, Alembic, and Pydantic v2.

---

## Directory Structure

```text
backend/
├── alembic/               # Database migration scripts
│   └── versions/          # Versioned migrations (001, 002, 003)
├── app/
│   ├── main.py            # FastAPI application factory & lifespan context
│   ├── core/
│   │   └── config.py      # Pydantic Settings & environment variables
│   ├── api/
│   │   └── routes/        # REST API endpoints (/api/v1)
│   ├── models/            # SQLAlchemy 2.x declarative domain models
│   ├── schemas/           # Pydantic v2 request/response models
│   ├── services/          # Domain services & business logic
│   ├── intelligence/      # PDF ingestion & deterministic clause engine
│   └── db/                # Engine, sessionmaker, and database dependencies
├── tests/                 # Pytest automated test suites
├── alembic.ini            # Alembic configuration
├── requirements.txt       # Python dependencies
└── README.md
```

---

## Getting Started

### 1. Create and Activate Virtual Environment

```bash
python -m venv .venv
# On Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Create a `.env` file in the project root or configure environment variables:

```ini
PROJECT_NAME="Procura API"
ENVIRONMENT="development"
DEBUG=True
API_V1_STR="/api/v1"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/procura"
# If PostgreSQL is not configured, the system automatically falls back to local SQLite at sqlite:///./procura.db for test isolation
STORAGE_ROOT="storage"
```

### 4. Database Migrations

Apply Alembic migrations to initialize the database tables:

```bash
alembic upgrade head
```

### 5. Run the Development Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 6. Interactive API Documentation

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Health Check**: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## Running Automated Tests

Run the complete pytest test suite:

```bash
pytest tests/ -v
```

Execute manual CLI verification scripts:

```bash
# Verify PDF document ingestion
python tests/verify_document_ingestion.py

# Verify clause segmentation and fact extraction
python tests/verify_clause_extraction.py

# Verify end-to-end REST API integration
python tests/verify_e2e.py
```
