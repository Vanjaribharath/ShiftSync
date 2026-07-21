#!/bin/bash
# ShiftSync — Database Backup
set -e
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p backups
docker compose exec -T postgres pg_dump -U shiftsync shiftsync > "backups/shiftsync_${TIMESTAMP}.sql"
echo "✓ Backup saved to backups/shiftsync_${TIMESTAMP}.sql"
