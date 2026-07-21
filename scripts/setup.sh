#!/bin/bash
# ShiftSync — One-Command Setup Script
set -e

echo "════════════════════════════════════════════════"
echo "  ShiftSync — Enterprise Setup"
echo "════════════════════════════════════════════════"

if ! command -v docker &> /dev/null; then
  echo "✗ Docker not found. Install from https://docs.docker.com/get-docker/"
  exit 1
fi

if ! docker compose version &> /dev/null; then
  echo "✗ Docker Compose v2 not found. Update Docker Desktop or install the compose plugin."
  exit 1
fi

if [ ! -f .env ]; then
  echo "→ Creating .env from .env.example..."
  cp .env.example .env
  echo "  ⚠ Please edit .env and set secure passwords before deploying to production!"
fi

echo "→ Building and starting all services..."
docker compose up -d --build

echo "→ Waiting for backend health check..."
for i in {1..30}; do
  if curl -sf http://localhost:8080/actuator/health > /dev/null 2>&1; then
    echo "  ✓ Backend is healthy"
    break
  fi
  sleep 2
done

echo ""
echo "════════════════════════════════════════════════"
echo "  ✓ ShiftSync is running!"
echo "════════════════════════════════════════════════"
echo "  Frontend:    http://localhost:3000"
echo "  Backend API: http://localhost:8080"
echo "  Swagger UI:  http://localhost:8080/api/swagger-ui.html"
echo "════════════════════════════════════════════════"
echo "  Open http://localhost:3000 to start the Setup Wizard"
echo "════════════════════════════════════════════════"
