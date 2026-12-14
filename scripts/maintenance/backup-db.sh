#!/bin/sh
# Runs inside the backup container (docker-compose.prod.yml). Connection
# values come from PG* environment variables; the password never appears in
# the command line.
set -eu

STAMP=$(date -u +%Y%m%d-%H%M%S)
TARGET="/backups/crm-${STAMP}.dump"

pg_dump --format=custom --no-owner --file="${TARGET}.partial"
mv "${TARGET}.partial" "${TARGET}"
echo "backup written: ${TARGET}"

find /backups -name 'crm-*.dump' -type f -mtime +"${RETENTION_DAYS:-14}" -delete
