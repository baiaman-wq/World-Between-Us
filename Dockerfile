# Backend and frontend are served by the same Django container.
FROM python:3.13-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set the working directory in the container
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . /app/

# Default container environment. Override these in docker-compose.yml or hosting panel.
ENV DATABASE_PATH=/data/db.sqlite3
ENV DEBUG=False
ENV ALLOWED_HOSTS=localhost,127.0.0.1

# Collect frontend static files into STATIC_ROOT for WhiteNoise.
RUN python manage.py collectstatic --noinput

# Expose port 8000
EXPOSE 8000

# Run database migrations and start Django through Gunicorn.
CMD ["sh", "-c", "python manage.py migrate --noinput && gunicorn wbu.wsgi:application --bind 0.0.0.0:8000 --workers 2 --timeout 60"]
