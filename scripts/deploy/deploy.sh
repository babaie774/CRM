#!/usr/bin/env bash
# Deploys one app of the production stack to an image tag.
#   scripts/deploy/deploy.sh api <tag>   migrations, then api + worker
#   scripts/deploy/deploy.sh web <tag>   the panel
#   scripts/deploy/deploy.sh all <tag>   both, api first
# CI calls it over SSH (see .github/workflows/*.yml). It can also be run by
# hand on the server from the project folder (default /opt/crm).
# The last good tag of each app is kept in docker/.deployed-tags (and in
# .env.prod); when the
# new containers do not become healthy, the previous tag is started again.
set -euo pipefail

APP="${1:?usage: deploy.sh <api|web|all> <image-tag>}"
TAG="${2:?usage: deploy.sh <api|web|all> <image-tag>}"
PROJECT_DIR="${PROJECT_DIR:-/opt/crm}"
COMPOSE_FILE="docker/docker-compose.prod.yml"
ENV_FILE="docker/.env.prod"
STATE_FILE="docker/.deployed-tags"
HEALTH_TIMEOUT_SECONDS="${HEALTH_TIMEOUT_SECONDS:-180}"

log() { printf '[deploy] %s\n' "$*"; }
fail() { printf '[deploy] ERROR: %s\n' "$*" >&2; exit 1; }

cd "$PROJECT_DIR"
[ -f "$COMPOSE_FILE" ] || fail "missing $COMPOSE_FILE"
[ -f "$ENV_FILE" ] || fail "missing $ENV_FILE (copy docker/.env.prod.example)"
[ -f docker/.env.api ] || fail "missing docker/.env.api (copy docker/.env.api.example)"
[ -f docker/.env.web ] || fail "missing docker/.env.web (copy docker/.env.web.example)"
touch "$STATE_FILE"

compose() { docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

previous_tag() { grep "^$1=" "$STATE_FILE" | cut -d= -f2 || true; }

# Keeps the good tag in the state file and in .env.prod, so a later
# "docker compose up -d" by hand starts the same images.
save_tag() {
  local app=$1 tag=$2 var
  grep -v "^$app=" "$STATE_FILE" > "$STATE_FILE.tmp" || true
  echo "$app=$tag" >> "$STATE_FILE.tmp"
  mv "$STATE_FILE.tmp" "$STATE_FILE"
  var="$(echo "$app" | tr '[:lower:]' '[:upper:]')_IMAGE_TAG"
  sed -i "s/^${var}=.*/${var}=${tag}/" "$ENV_FILE"
}

if [ -n "${REGISTRY_USERNAME:-}" ] && [ -n "${REGISTRY_PASSWORD:-}" ]; then
  registry_host=$(grep '^REGISTRY=' "$ENV_FILE" | cut -d= -f2 | cut -d/ -f1)
  printf '%s' "$REGISTRY_PASSWORD" | docker login "$registry_host" -u "$REGISTRY_USERNAME" --password-stdin >/dev/null
fi

wait_healthy() {
  local service=$1 waited=0 container status
  container=$(compose ps -q "$service")
  while [ "$waited" -lt "$HEALTH_TIMEOUT_SECONDS" ]; do
    status=$(docker inspect -f '{{.State.Health.Status}}' "$container" 2>/dev/null || echo starting)
    [ "$status" = healthy ] && return 0
    sleep 5
    waited=$((waited + 5))
  done
  return 1
}

start_services() {
  local tag_var=$1 tag=$2
  shift 2
  export "$tag_var=$tag"
  compose up -d --no-deps "$@"
}

deploy_api() {
  local old
  old=$(previous_tag api)
  export API_IMAGE_TAG="$TAG"
  log "api: pulling $TAG"
  compose pull api worker
  compose up -d postgres redis
  log "api: running migrations"
  compose --profile migrate run --rm migrate || fail "migrations failed; the running api was not touched"
  start_services API_IMAGE_TAG "$TAG" api worker
  if wait_healthy api; then
    save_tag api "$TAG"
    log "api: $TAG is healthy"
    return 0
  fi
  if [ -n "$old" ]; then
    log "api: $TAG is not healthy, going back to $old"
    start_services API_IMAGE_TAG "$old" api worker
  fi
  fail "api $TAG did not become healthy"
}

deploy_web() {
  local old
  old=$(previous_tag web)
  export WEB_IMAGE_TAG="$TAG"
  log "web: pulling $TAG"
  compose pull web
  start_services WEB_IMAGE_TAG "$TAG" web
  if wait_healthy web; then
    save_tag web "$TAG"
    compose up -d --no-deps nginx
    log "web: $TAG is healthy"
    return 0
  fi
  if [ -n "$old" ]; then
    log "web: $TAG is not healthy, going back to $old"
    start_services WEB_IMAGE_TAG "$old" web
  fi
  fail "web $TAG did not become healthy"
}

case "$APP" in
  api) deploy_api ;;
  web) deploy_web ;;
  all) deploy_api; deploy_web ;;
  *) fail "unknown app '$APP' (api, web or all)" ;;
esac

docker image prune -f --filter "until=168h" >/dev/null || true
log "done"
