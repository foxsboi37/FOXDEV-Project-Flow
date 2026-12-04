#!/usr/bin/env bash

set -e

# Always run from the project root.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo ""
echo "=========================================="
echo "       FOXDEV PROJECTFLOW STARTUP"
echo "=========================================="
echo ""

# Check Docker availability.
if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: Docker is not installed or unavailable."
  exit 1
fi

# Start PostgreSQL.
echo "[1/3] Starting PostgreSQL database..."

docker compose up -d

echo ""
echo "[2/3] Starting frontend and backend..."
echo ""

echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:4000"
echo "Health:   http://localhost:4000/api/health"
echo ""
echo "Press CTRL+C to stop the development servers."
echo ""

# Start both npm workspace development servers.
npm run dev
