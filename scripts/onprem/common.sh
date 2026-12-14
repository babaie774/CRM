#!/usr/bin/env bash
# Shared by install.sh and update.sh on the customer's server.
set -euo pipefail

CRM_HOME=${CRM_HOME:-/opt/crm}
LOCAL_REGISTRY=crm-local
COMPOSE_FILES=(-f docker-compose.prod.yml -f docker-compose.onprem.yml)

say() { printf '\n== %s\n' "$*"; }
fail() { printf 'Error: %s\n' "$*" >&2; exit 1; }

need_root() { [ "$(id -u)" -eq 0 ] || fail "run as root (sudo)"; }

need_docker() {
  command -v docker >/dev/null || fail "Docker is not installed. Install Docker Engine 24+ with the compose plugin first."
  docker compose version >/dev/null 2>&1 || fail "The docker compose plugin is missing."
}

# The local AI services (docker-compose.ai.yml) join when .env.prod has
# AI_LOCAL=true, which install.sh sets for a bundle made with WITH_AI=1.
compose() {
  local files=("${COMPOSE_FILES[@]}")
  if grep -q '^AI_LOCAL=true' "$CRM_HOME/docker/.env.prod" 2>/dev/null; then
    files+=(-f docker-compose.ai.yml)
  fi
  (cd "$CRM_HOME/docker" && docker compose "${files[@]}" --env-file .env.prod "$@")
}

# The ID the vendor needs to issue a machine-bound license (23.13). Same
# formula as the API's HardwareService: sha256("crm-license-v1:" + machine id).
server_fingerprint() {
  [ -s /etc/machine-id ] || fail "/etc/machine-id is missing"
  printf 'crm-license-v1:%s' "$(tr -d '[:space:]' < /etc/machine-id)" | sha256sum | cut -c1-32
}

random_secret() { openssl rand -base64 48 | tr -d '/+=\n' | cut -c1-48; }

# Sets KEY=value in an env file, replacing the line if it exists.
set_env() {
  local file=$1 key=$2 value=$3
  local escaped
  escaped=$(printf '%s' "$value" | sed -e 's/[\\/&|]/\\&/g')
  if grep -q "^$key=" "$file"; then
    sed -i "s|^$key=.*|$key=$escaped|" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >> "$file"
  fi
}

load_images() {
  local bundle=$1
  say "Loading images (this takes a few minutes)"
  gunzip -c "$bundle/images/images.tar.gz" | docker load
}

wait_healthy() {
  local service=$1 tries=60
  while [ $tries -gt 0 ]; do
    local id
    id=$(compose ps -q "$service")
    if [ -n "$id" ] && [ "$(docker inspect -f '{{.State.Health.Status}}' "$id" 2>/dev/null)" = healthy ]; then
      return 0
    fi
    sleep 5
    tries=$((tries - 1))
  done
  fail "$service did not become healthy; see: docker compose logs $service"
}
