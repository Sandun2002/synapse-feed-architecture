FROM python:3.12-slim
RUN groupadd --gid 1000 appgroup && \
    useradd --uid 1000 --gid appgroup --shell /bin/bash --create-home appuser
WORKDIR /app
# Only runtime dependencies - no build tools needed since we use pre-built wheels
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 libmagic1 \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade -r requirements.txt
COPY --chown=appuser:appgroup . .
USER appuser
EXPOSE 8000
# Start application with uvicorn safety limits:
# --limit-max-requests 1000: Restarts worker after 1000 requests to clear any small leaks
# --timeout-keep-alive 5: Frees up connections faster
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000 --limit-max-requests 1000 --timeout-keep-alive 5"]