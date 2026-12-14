#!/usr/bin/env bash
# Vendor side (23.09): makes the offline install bundle for a customer's
# server. Runs where the images exist (after CI pushed them, or a local build).
#
#   scripts/onprem/build-bundle.sh <version> <registry> <license-public.pem>
#   e.g. scripts/onprem/build-bundle.sh 1.4.0 registry.example.com/crm keys/license-public.pem
#
# Output: dist/crm-onprem-<version>.tar.gz and its .sha256. The bundle holds
# every image (saved with docker save), the compose files, nginx config and
# the install/update scripts. The customer's server needs no internet.
set -euo pipefail

USAGE='usage: build-bundle.sh <version> <registry> <license-public.pem>'
VERSION=${1:?$USAGE}
REGISTRY=${2:?$USAGE}
PUBLIC_KEY=${3:?$USAGE}
[ -f "$PUBLIC_KEY" ] || { echo "public key not found: $PUBLIC_KEY" >&2; exit 1; }
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
LOCAL_REGISTRY=crm-local
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
OUT="$ROOT/dist"
NAME="crm-onprem-$VERSION"
STAGE="$WORK/$NAME"

# Third-party images: the same tags as docker-compose.prod.yml.
THIRD_PARTY=$(grep -E '^\s+image: [a-z]' "$ROOT/docker/docker-compose.prod.yml" | awk '{print $2}' | sort -u)

mkdir -p "$STAGE/images" "$STAGE/docker" "$STAGE/config" "$STAGE/scripts" "$OUT"

images=()
for app in crm-backend crm-web; do
  docker pull "$REGISTRY/$app:$VERSION"
  docker tag "$REGISTRY/$app:$VERSION" "$LOCAL_REGISTRY/$app:$VERSION"
  images+=("$LOCAL_REGISTRY/$app:$VERSION")
done
for image in $THIRD_PARTY; do
  docker pull "$image"
  images+=("$image")
done
echo "Saving ${#images[@]} images"
docker save "${images[@]}" | gzip -6 > "$STAGE/images/images.tar.gz"

cp "$ROOT/docker/docker-compose.prod.yml" "$ROOT/docker/docker-compose.onprem.yml" "$STAGE/docker/"
cp "$ROOT/docker/.env.api.example" "$ROOT/docker/.env.web.example" "$ROOT/docker/.env.prod.example" "$STAGE/docker/"
cp -r "$ROOT/config/nginx" "$STAGE/config/"
mkdir -p "$STAGE/scripts/maintenance" "$STAGE/scripts/onprem"
cp "$ROOT/scripts/maintenance/backup-db.sh" "$STAGE/scripts/maintenance/"
cp "$ROOT/scripts/onprem/install.sh" "$ROOT/scripts/onprem/update.sh" "$ROOT/scripts/onprem/common.sh" "$STAGE/scripts/onprem/"
chmod +x "$STAGE/scripts/onprem/"*.sh
echo "$VERSION" > "$STAGE/VERSION"
# Only the public key: the API checks license signatures with it.
cp "$PUBLIC_KEY" "$STAGE/license-public.pem"

tar -C "$WORK" -czf "$OUT/$NAME.tar.gz" "$NAME"
(cd "$OUT" && sha256sum "$NAME.tar.gz" > "$NAME.tar.gz.sha256")
echo "Bundle: $OUT/$NAME.tar.gz"
