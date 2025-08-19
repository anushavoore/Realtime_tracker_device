# Use slim Python
FROM python:3.12-slim

# Install tools + Litestream binary
RUN apt-get update && apt-get install -y wget ca-certificates bash && \
    wget -qO /usr/local/bin/litestream \
      https://github.com/benbjohnson/litestream/releases/download/v0.3.13/litestream-linux-amd64 && \
    chmod +x /usr/local/bin/litestream && \
    rm -rf /var/lib/apt/lists/*

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Your Django lives here
WORKDIR /app

# Install Python deps (your file doesn't include gunicorn, so add it)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && \
    pip install --no-cache-dir gunicorn

# Copy the Django source
COPY . .

# (Optional) If you later add STATIC_ROOT, you can enable collectstatic
# RUN python manage.py collectstatic --noinput

# Runtime paths & port
# Real DB lives in /tmp (Cloud Run's writable dir)
ENV DJANGO_SQLITE_PATH=/tmp/app.db
ENV PORT=8080

# Litestream config (edit the bucket name in litestream.yml)
COPY litestream.yml /app/litestream.yml

# Start sequence:
#  1) Make sure Django's expected file (/app/db.sqlite3) points to /tmp/app.db
#  2) Restore from GCS if a replica exists
#  3) Start Litestream replication and run migrations once
#  4) Launch Gunicorn for your 'tracker' project
CMD bash -lc '\
  ln -sf ${DJANGO_SQLITE_PATH} /app/db.sqlite3 && \
  litestream restore -if-replica-exists -o ${DJANGO_SQLITE_PATH} gcs://${LITESTREAM_BUCKET}/sqlite/app.db || true && \
  litestream replicate -config /app/litestream.yml \
    -exec "bash -lc \"python manage.py migrate --noinput && gunicorn tracker.wsgi:application --bind 0.0.0.0:${PORT}\""'

