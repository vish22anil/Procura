# Backend

FastAPI server for Procura. Setup steps are in the [main README](../README.md).

```
app/api/routes/     the endpoints
app/services/       RFQs, documents, files, audit log
app/intelligence/   reading PDFs, matching requirements, scoring
app/models/         database tables
alembic/versions/   database changes, in order
tests/              run with pytest
```

With the server running, every endpoint is listed at http://localhost:8000/docs.

After changing a table, add a migration:

```bash
alembic revision --autogenerate -m "what changed"
alembic upgrade head
```
