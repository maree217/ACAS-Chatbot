FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY app.py .
COPY api.py .
COPY knowledge_base/ ./knowledge_base/

# Expose port
EXPOSE 8080

# Run the API
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8080"]
