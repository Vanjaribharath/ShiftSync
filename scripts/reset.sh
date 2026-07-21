#!/bin/bash
# ShiftSync — Full Reset (deletes all data)
set -e
echo "⚠  This will DELETE ALL DATA. Type 'yes' to confirm:"
read confirm
if [ "$confirm" = "yes" ]; then
  docker compose down -v
  docker compose up -d --build
  echo "✓ Reset complete. Fresh database ready."
else
  echo "Cancelled."
fi
