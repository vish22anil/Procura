# Use official Python runtime as base image
FROM python:3.11-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8000

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential tesseract-ocr tesseract-ocr-eng ghostscript \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend codebase
COPY . .

# Expose port (metadata only)
EXPOSE 8000

# Run seed script if SEED_DEMO is true, then start FastAPI app via uvicorn with dynamic port configuration
CMD ["sh", "-c", "if [ \"$SEED_DEMO\" = \"true\" ]; then python scripts/seed_demo_data.py; fi && uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
