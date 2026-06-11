#!/bin/sh
set -e
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="${BACKUP_DIR:-./scripts/backup}"
mkdir -p "$BACKUP_DIR"
docker exec vozdopovo-db pg_dump -U vozdopovo voz_do_povo_ro > "$BACKUP_DIR/backup_$TIMESTAMP.sql"
echo "Backup salvo em $BACKUP_DIR/backup_$TIMESTAMP.sql"
find "$BACKUP_DIR" -name "backup_*.sql" -mtime +7 -delete
