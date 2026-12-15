#!/usr/bin/env bash
# First install on a customer's Linux server (23.09), from the unpacked
# offline bundle. Needs Docker Engine with the compose plugin and openssl;
# no internet.
#
#   sudo ./scripts/onprem/install.sh fingerprint   # print this server's ID for the vendor
#   sudo ./scripts/onprem/install.sh               # install (asks for the values below)
#
# Values can also come from the environment, for an unattended install:
#   CRM_DOMAIN, ORG_NAME, ORG_SLUG, OWNER_NAME, OWNER_PHONE, OWNER_PASSWORD,
#   LICENSE_FILE (the signed license from the vendor),
#   TLS_CERT and TLS_KEY (optional; a self-signed certificate is made if empty),
#   CRM_HOME (default /opt/crm),
#   AI_MODELS_DIR (optional, bundle made with WITH_AI=1: the folder from
#   scripts/ai/fetch-models.sh; turns on the local AI model and speech to text).
set -euo pipefail

BUNDLE=$(cd "$(dirname "$0")/../.." && pwd)
# shellcheck source=common.sh
. "$BUNDLE/scripts/onprem/common.sh"

if [ "${1:-}" = fingerprint ]; then
  server_fingerprint
  exit 0
fi

need_root
need_docker
command -v openssl >/dev/null || fail "openssl is not installed"
[ -f "$BUNDLE/VERSION" ] || fail "run this from the unpacked bundle"
VERSION=$(cat "$BUNDLE/VERSION")
[ -f "$BUNDLE/license-public.pem" ] || fail "the bundle has no license-public.pem"
[ ! -f "$CRM_HOME/docker/.env.prod" ] || fail "already installed in $CRM_HOME; use update.sh"

ask() {
  local name=$1 prompt=$2 secret=${3:-}
  if [ -z "${!name:-}" ]; then
    if [ -n "$secret" ]; then
      read -r -s -p "$prompt: " "$name"
      echo
    else
      read -r -p "$prompt: " "$name"
    fi
  fi
  [ -n "${!name}" ] || fail "$prompt is required"
}

say "CRM $VERSION — server ID for the license: $(server_fingerprint)"
ask CRM_DOMAIN "Domain or IP the panel is opened with (e.g. crm.company.local)"
ask ORG_NAME "Organization name"
ask ORG_SLUG "Organization ID (English letters, digits and -)"
ask OWNER_NAME "Owner's full name"
ask OWNER_PHONE "Owner's mobile number (sign-in user)"
ask OWNER_PASSWORD "Owner's password (at least 8 characters)" secret
LICENSE_FILE=${LICENSE_FILE:-}
[ -z "$LICENSE_FILE" ] || [ -f "$LICENSE_FILE" ] || fail "license file not found: $LICENSE_FILE"
# Absolute paths: the steps below run from $CRM_HOME/docker.
[ -z "$LICENSE_FILE" ] || LICENSE_FILE=$(realpath "$LICENSE_FILE")
AI_MODELS_DIR=${AI_MODELS_DIR:-}
[ -z "$AI_MODELS_DIR" ] || AI_MODELS_DIR=$(realpath "$AI_MODELS_DIR")

say "Copying files to $CRM_HOME"
mkdir -p "$CRM_HOME"
cp -r "$BUNDLE/docker" "$BUNDLE/config" "$BUNDLE/scripts" "$BUNDLE/VERSION" "$CRM_HOME/"
DATA="$CRM_HOME/docker/data"
mkdir -p "$DATA/backups" "$DATA/license" "$DATA/tls/live/$CRM_DOMAIN" /var/www/certbot
chown 70:70 "$DATA/backups"

load_images "$BUNDLE"

say "Writing settings (secrets are generated here and never leave this server)"
cd "$CRM_HOME/docker"
umask 077
DB_PASSWORD=$(random_secret)
REDIS_PASSWORD=$(random_secret)
cp .env.prod.example .env.prod
set_env .env.prod REGISTRY "$LOCAL_REGISTRY"
set_env .env.prod API_IMAGE_TAG "$VERSION"
set_env .env.prod WEB_IMAGE_TAG "$VERSION"
set_env .env.prod CRM_DOMAIN "$CRM_DOMAIN"
set_env .env.prod POSTGRES_PASSWORD "$DB_PASSWORD"
set_env .env.prod REDIS_PASSWORD "$REDIS_PASSWORD"

cp .env.api.example .env.api
set_env .env.api CORS_ORIGINS "https://$CRM_DOMAIN"
set_env .env.api WEB_URL "https://$CRM_DOMAIN"
set_env .env.api DB_PASSWORD "$DB_PASSWORD"
set_env .env.api REDIS_PASSWORD "$REDIS_PASSWORD"
set_env .env.api JWT_ACCESS_SECRET "$(random_secret)"
set_env .env.api JWT_REFRESH_SECRET "$(random_secret)"
set_env .env.api PLATFORM_ADMIN_PHONE ""
set_env .env.api PLATFORM_ADMIN_PASSWORD ""
set_env .env.api PAYMENT_MERCHANT_ID ""
set_env .env.api DEPLOYMENT_MODE onprem
set_env .env.api LICENSE_PUBLIC_KEY "$(awk 'BEGIN{ORS="\\n"} {print}' "$BUNDLE/license-public.pem")"
set_env .env.api LICENSE_MACHINE_ID_FILE /etc/machine-id
set_env .env.api ONPREM_ORG_NAME "$ORG_NAME"
set_env .env.api ONPREM_ORG_SLUG "$ORG_SLUG"
set_env .env.api ONPREM_OWNER_NAME "$OWNER_NAME"
set_env .env.api ONPREM_OWNER_PHONE "$OWNER_PHONE"
set_env .env.api ONPREM_OWNER_PASSWORD "$OWNER_PASSWORD"
if [ -n "$LICENSE_FILE" ]; then
  cp "$LICENSE_FILE" "$DATA/license/license.crmlic"
  set_env .env.api ONPREM_LICENSE_FILE /license/license.crmlic
fi
cp .env.web.example .env.web

if [ -n "$AI_MODELS_DIR" ]; then
  [ -f docker-compose.ai.yml ] || fail "this bundle has no local AI; ask the vendor for one made with WITH_AI=1"
  [ -d "$AI_MODELS_DIR/ollama" ] && [ -d "$AI_MODELS_DIR/hf" ] || fail "AI_MODELS_DIR must hold ollama/ and hf/ from fetch-models.sh"
  say "Copying the local AI models"
  mkdir -p "$DATA/ai"
  cp -r "$AI_MODELS_DIR/ollama" "$AI_MODELS_DIR/hf" "$DATA/ai/"
  chown -R 1000:1000 "$DATA/ai/hf"
  set_env .env.prod AI_LOCAL true
  set_env .env.api AI_ALLOW_PRIVATE_ENDPOINT true
fi
umask 022
chown -R 1000:1000 "$DATA/license"
chmod 0500 "$DATA/license"

say "TLS certificate"
TLS_DIR="$DATA/tls/live/$CRM_DOMAIN"
if [ -n "${TLS_CERT:-}" ] && [ -n "${TLS_KEY:-}" ]; then
  cp "$TLS_CERT" "$TLS_DIR/fullchain.pem"
  cp "$TLS_KEY" "$TLS_DIR/privkey.pem"
else
  openssl req -x509 -nodes -newkey rsa:2048 -days 825 \
    -subj "/CN=$CRM_DOMAIN" -addext "subjectAltName=DNS:$CRM_DOMAIN" \
    -keyout "$TLS_DIR/privkey.pem" -out "$TLS_DIR/fullchain.pem" 2>/dev/null
  echo "Self-signed certificate made; browsers will warn until you install a real one in $TLS_DIR."
fi
chmod 600 "$TLS_DIR/privkey.pem"

say "Starting the database"
compose up -d postgres redis
wait_healthy postgres
wait_healthy redis

say "Creating the tables"
compose --profile migrate run --rm migrate

say "Creating the organization and its owner"
compose --profile init run --rm onprem-init
# The owner sets their own password from now on; don't keep it on disk.
set_env .env.api ONPREM_OWNER_PASSWORD ""

say "Starting the panel"
compose up -d
wait_healthy api

cat <<DONE

Installed CRM $VERSION.
  Panel:        https://$CRM_DOMAIN
  Sign in with: organization "$ORG_SLUG", mobile $OWNER_PHONE
  Server ID:    $(server_fingerprint)
  Backups:      $DATA/backups (daily; copy them off this server)
$( [ -n "$LICENSE_FILE" ] || echo "  No license yet: the owner uploads it on the License page after signing in." )
DONE
