#!/usr/bin/env bash
# Update a customer's server to the version of this unpacked bundle (23.09).
# Takes a database backup first; if the new API does not come up, the old
# images start again (the backup is there for a schema rollback).
#
#   sudo ./scripts/onprem/update.sh
set -euo pipefail

BUNDLE=$(cd "$(dirname "$0")/../.." && pwd)
# shellcheck source=common.sh
. "$BUNDLE/scripts/onprem/common.sh"

need_root
need_docker
[ -f "$CRM_HOME/docker/.env.prod" ] || fail "no install found in $CRM_HOME; use install.sh"
VERSION=$(cat "$BUNDLE/VERSION")
OLD_VERSION=$(cat "$CRM_HOME/VERSION" 2>/dev/null || echo unknown)
[ "$VERSION" != "$OLD_VERSION" ] || fail "version $VERSION is already installed"

say "Updating $OLD_VERSION -> $VERSION"
say "Backing up the database"
compose exec -T backup sh /backup-db.sh

load_images "$BUNDLE"

say "Copying the new files (settings, data and certificates are kept)"
cp "$BUNDLE/docker/docker-compose.prod.yml" "$BUNDLE/docker/docker-compose.onprem.yml" "$BUNDLE/docker/"*.example "$CRM_HOME/docker/"
cp -r "$BUNDLE/config" "$BUNDLE/scripts" "$CRM_HOME/"

cd "$CRM_HOME/docker"
set_env .env.prod API_IMAGE_TAG "$VERSION"
set_env .env.prod WEB_IMAGE_TAG "$VERSION"

say "Updating the tables"
compose --profile migrate run --rm migrate

say "Starting the new version"
compose up -d
if (wait_healthy api); then
  echo "$VERSION" > "$CRM_HOME/VERSION"
  echo "Updated to $VERSION."
else
  say "The new version did not start; going back to $OLD_VERSION"
  set_env .env.prod API_IMAGE_TAG "$OLD_VERSION"
  set_env .env.prod WEB_IMAGE_TAG "$OLD_VERSION"
  compose up -d
  fail "update failed; the old version runs again. If its tables were changed, restore the backup in $CRM_HOME/docker/data/backups."
fi
