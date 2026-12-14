#!/usr/bin/env bash
# Downloads the local AI models (14.10, 14.01) into a folder, on any machine
# with internet and Docker. Copy the folder to the server as docker/data/ai;
# the server itself needs no internet.
#
#   scripts/ai/fetch-models.sh <folder> [chat-model] [speech-model]
#   e.g. scripts/ai/fetch-models.sh ./ai-models qwen2.5:7b Systran/faster-whisper-large-v3
#
# The images are the same tags as docker/docker-compose.ai.yml.
set -euo pipefail

USAGE='usage: fetch-models.sh <folder> [chat-model] [speech-model]'
DIR=${1:?$USAGE}
CHAT_MODEL=${2:-qwen2.5:7b}
SPEECH_MODEL=${3:-Systran/faster-whisper-large-v3}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
COMPOSE="$ROOT/docker/docker-compose.ai.yml"

image_of() {
  grep -E "^\s+image: .*$1" "$COMPOSE" | head -1 | awk '{print $2}'
}
CHAT_IMAGE=$(image_of ollama/ollama)
SPEECH_IMAGE=$(image_of speaches)
[ -n "$CHAT_IMAGE" ] && [ -n "$SPEECH_IMAGE" ] || { echo "images not found in $COMPOSE" >&2; exit 1; }

mkdir -p "$DIR/ollama" "$DIR/hf"
DIR=$(cd "$DIR" && pwd)
CHAT_BOX=crm-ai-fetch-chat-$$
SPEECH_BOX=crm-ai-fetch-speech-$$
trap 'docker rm -f "$CHAT_BOX" "$SPEECH_BOX" >/dev/null 2>&1 || true' EXIT

echo "== Chat model $CHAT_MODEL"
docker run -d --name "$CHAT_BOX" -v "$DIR/ollama:/root/.ollama" "$CHAT_IMAGE" >/dev/null
for _ in $(seq 1 30); do
  docker exec "$CHAT_BOX" ollama list >/dev/null 2>&1 && break
  sleep 2
done
docker exec "$CHAT_BOX" ollama pull "$CHAT_MODEL"

echo "== Speech model $SPEECH_MODEL"
# The speech image runs as uid 1000 and writes its cache there.
chown -R 1000:1000 "$DIR/hf" 2>/dev/null || chmod -R a+rwX "$DIR/hf"
docker run -d --name "$SPEECH_BOX" -p 127.0.0.1:18000:8000 \
  -v "$DIR/hf:/home/ubuntu/.cache/huggingface/hub" "$SPEECH_IMAGE" >/dev/null
for _ in $(seq 1 60); do
  curl -fsS http://127.0.0.1:18000/health >/dev/null 2>&1 && break
  sleep 2
done
curl -fsS -X POST "http://127.0.0.1:18000/v1/models/$SPEECH_MODEL" >/dev/null

echo "Done. Copy $DIR to the server as <CRM_HOME>/docker/data/ai, for example:"
echo "  rsync -a $DIR/ server:/opt/crm/docker/data/ai/"
