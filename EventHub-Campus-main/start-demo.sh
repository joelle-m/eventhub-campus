#!/bin/bash
echo "==========================================="
echo "  EventHub Campus - Demo Start Script"
echo "  Ensuring Greenfield Presentation"
echo "==========================================="

echo "[1/5] Cleaning up previous instances..."
docker compose down --volumes --remove-orphans

echo "[2/5] Building and Starting Services (Detached)..."
docker compose up -d --build

echo "[3/5] Waiting 15s for Database to accept connections..."
sleep 15

echo "[4/5] Running Migrations (prisma migrate dev)..."
docker compose exec backend npx prisma migrate dev --name init

echo "[5/5] Seeding Database (prisma db seed)..."
docker compose exec backend npx prisma db seed

echo "==========================================="
echo "  Setup Complete! Attaching logs..."
echo "  (Press Ctrl+C to stop)"
echo "==========================================="
docker compose logs -f
