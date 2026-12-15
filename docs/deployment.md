# Deployment and CI/CD

The CRM runs on one Linux server with Docker Compose, the same way the Talazo server runs (without Swarm). CI builds the images, pushes them to a registry, and deploys over SSH. Nothing is built on the server.

## What runs where

| File | What |
| --- | --- |
| `docker/docker-compose.prod.yml` | The CRM: PostgreSQL 16, Redis 7, `migrate` (one-shot), `api`, `worker`, `web`, `nginx`, `backup` |
| `docker/docker-compose.git.yml` | Optional self-hosted git service: Gitea, its PostgreSQL, a Gitea Actions runner |
| `docker/docker-compose.dev.yml` | Local development only (PostgreSQL, Redis) |
| `config/nginx/` | Reverse proxy: panel at `/`, API at `/api`, one domain, TLS from Let's Encrypt |
| `scripts/deploy/deploy.sh` | Deploys `api`, `web` or `all` to an image tag, with migrations, health wait and rollback |
| `scripts/maintenance/backup-db.sh` | Daily `pg_dump` (run by the `backup` container) |
| `.github/workflows/backend.yml`, `web.yml` | One pipeline per app, each started only by changes in its own folder |

The `api` and `worker` containers use the same `crm-backend` image. `APP_PROCESS_ROLE` decides the role: `web` serves HTTP, `worker` runs queues and scheduled jobs (reminders, SMS, recurring tasks).

## Pipelines

Both workflow files run unchanged on GitHub Actions and on Gitea Actions.

| Job | When | What |
| --- | --- | --- |
| `check` | every pull request and push that touches the app | lint, typecheck, tests, migrations on a fresh database (backend), build |
| `image` | push to `main` or `develop`, and the `REGISTRY` variable is set | builds and pushes `<REGISTRY>/crm-backend` or `crm-web`, tagged `<branch>-<sha8>` and `<branch>` |
| `deploy` | push to `main`, and `DEPLOY_ENABLED` is `true` | copies the stack files to the server and runs `deploy.sh` with the new tag |

Path filters: a change under `backend/**` starts only the backend pipeline, and a change under `web/**` only the web pipeline.

Until the server is ready, leave `DEPLOY_ENABLED` unset: the `check` job still runs and nothing tries to connect.

### Variables and secrets

Set them in the repository settings (GitHub: Settings → Secrets and variables → Actions; Gitea: Settings → Actions → Secrets / Variables).

| Name | Type | Example | Used by |
| --- | --- | --- | --- |
| `REGISTRY` | variable | `git.example.com/crm` or `ghcr.io/<owner>` | image, server `.env.prod` |
| `REGISTRY_USERNAME` | secret | registry user | image |
| `REGISTRY_PASSWORD` | secret | registry token with push rights | image |
| `NPM_REGISTRY` | variable, optional | `https://mirror-npm.runflare.com/` | image (npm mirror inside Iran) |
| `WEB_PUBLIC_API_URL` | variable, optional | `/api` (default) | web image |
| `DEPLOY_ENABLED` | variable | `true` | deploy |
| `DEPLOY_PATH` | variable, optional | `/opt/crm` (default) | deploy |
| `DEPLOY_HOST` | secret | server IP or name | deploy |
| `DEPLOY_PORT` | secret, optional | `22` | deploy |
| `DEPLOY_USER` | secret | `deploy` | deploy |
| `DEPLOY_SSH_KEY` | secret | private key of the deploy user (ed25519) | deploy |
| `DEPLOY_KNOWN_HOSTS` | secret | output of `ssh-keyscan -p 22 <host>` | deploy |

The deploy job uses `environment: production`. On GitHub you can add required reviewers to that environment to make every production deploy wait for a click.

## First setup of the server

Run once, as an admin on the server (Ubuntu 24 with Docker Engine and the compose plugin).

1. Create the deploy user and folder:
   `sudo adduser --disabled-password deploy && sudo usermod -aG docker deploy && sudo mkdir -p /opt/crm && sudo chown deploy: /opt/crm`
2. Add the public half of `DEPLOY_SSH_KEY` to `/home/deploy/.ssh/authorized_keys`.
3. Copy `docker/`, `config/` and `scripts/` from the repository to `/opt/crm` (the first deploy does this too).
4. Create the env files from the examples and fill every `CHANGE_ME`:
   `docker/.env.prod`, `docker/.env.api`, `docker/.env.web`. Secrets: `openssl rand -base64 48`.
5. Log the server in to the registry once, as `deploy`: `docker login <registry host>`.
6. Get the TLS certificate before nginx starts: `sudo certbot certonly --standalone -d <CRM_DOMAIN>`, and a renew hook that runs `docker compose -f /opt/crm/docker/docker-compose.prod.yml --env-file /opt/crm/docker/.env.prod exec nginx nginx -s reload`.
7. First start: `scripts/deploy/deploy.sh all <tag>` (the tag of the last `image` job), then create the platform owner: `docker compose -f docker/docker-compose.prod.yml --env-file docker/.env.prod run --rm migrate node dist/src/seed.js`.
8. In the repository, set the variables and secrets above, then `DEPLOY_ENABLED=true`.

## Git service (Gitea)

Gitea holds the repository, pull requests and a container registry, and its runner runs the same workflow files.

1. Start the CRM stack first (it creates the `crm_frontend_net` network).
2. `cp docker/.env.git.example docker/.env.git` and fill it. Leave `GITEA_RUNNER_TOKEN` empty for now.
3. Turn on the nginx site: copy `config/nginx/optional/git.conf.template` to `config/nginx/templates/`, add `GIT_DOMAIN` to `docker/.env.prod` and to the nginx `environment` block, get a certificate for the git domain, restart nginx.
4. `docker compose -f docker/docker-compose.git.yml --env-file docker/.env.git up -d gitea-db gitea`, then create the admin: `docker compose -f docker/docker-compose.git.yml --env-file docker/.env.git exec -u git gitea gitea admin user create --admin --username <name> --email <email> --random-password`.
5. In Gitea: Site Administration → Actions → Runners → Create new runner. Put the token in `GITEA_RUNNER_TOKEN`, then `up -d runner`.
6. Push the repository to Gitea (or mirror it from GitHub). In the repository settings set the variables and secrets from the table. With the Gitea registry, `REGISTRY` is `<GIT_DOMAIN>/<owner>`, and the username and password are a Gitea user and an access token with the `write:package` scope.

Git over SSH listens on `GIT_SSH_PORT` (default 2222), so the server's own SSH stays on 22.

## Phone system (call center)

The CRM does not talk to the PBX directly. A small bridge next to the phone system (for Issabel, a script on its AMI) does two things:

1. **Events in.** For every call it posts JSON to `https://<panel>/api/public/telephony/<token>/events`; the token is on the call center settings page and can be rotated there. Send `ringing` (with `direction`, `from`, `to`, `extension`), `answered`, `hangup` and, if recordings are kept, `recording` with `recordingUrl`. Use the PBX's own call id as `callId` for all events of one call.
2. **Click to call out.** Set the bridge URL and token on the settings page. The API posts `{ callId, extension, number }` with `Authorization: Bearer <token>`; the bridge rings the extension, then the number, and sends `crmCallId = callId` on the first event of that call.

If the bridge is on the LAN (a private address), set `TELEPHONY_ALLOW_PRIVATE_DIALER=true` in `docker/.env.api`; otherwise private addresses are refused.

The AI tools (marketing add-on) call the model API each business sets under Settings, AI. If that model, or the phone system that serves call recordings, is on the LAN, set `AI_ALLOW_PRIVATE_ENDPOINT=true` in `docker/.env.api`; otherwise private addresses are refused.

The clinic add-on's insurance bridge (28.14) is refused on a private address too. When the bridge runs on the clinic's own network, set `CLINIC_LINK_ALLOW_PRIVATE_ENDPOINT=true` in `docker/.env.api`.

Subscriptions (vendor panel, section 29) are paid online through Zarinpal. Put the merchant id in `PAYMENT_MERCHANT_ID` in `docker/.env.api`; `WEB_URL` must be the public panel address, because the gateway sends the customer back to `<WEB_URL>/pay/<token>/result`. Platform staff sign in at `/login` without a business name and land in `/vendor`. The daily billing job (reminders, renewal invoices, past due, suspension) runs in the worker at 7 AM.

## On-prem install (customer's own server)

A customer who wants the CRM on their own Linux server gets an offline bundle: one business, no vendor panel, modules and limits from a signed license. The server needs Docker Engine 24+ with the compose plugin and `openssl`; it needs no internet.

**Vendor, once:** make the signing keys on a safe machine and keep the private key off every server and out of the repository:
`node backend/scripts/license/issue-license.mjs keygen ~/crm-license-keys`

**Vendor, per release:** after CI pushed the images for a tag,
`scripts/onprem/build-bundle.sh <version> <registry> ~/crm-license-keys/license-public.pem`
gives `dist/crm-onprem-<version>.tar.gz` and its `.sha256`.

**Per customer:**
1. Copy the bundle to the server, check the checksum, unpack it, and run `sudo ./scripts/onprem/install.sh fingerprint`. The customer sends that server ID to the vendor.
2. The vendor issues the license for that ID (or for a USB key, see below):
   `node backend/scripts/license/issue-license.mjs license --key <private.pem> --customer "<name>" --max-users 20 --max-storage-mb 20000 --max-sms 2000 --modules clinic --expires 2027-12-31 --fingerprint <server ID> > customer.crmlic`
3. On the server: `sudo LICENSE_FILE=customer.crmlic ./scripts/onprem/install.sh`. It asks for the domain, the organization name and ID and the owner's name, mobile and password; every value can also be set in the environment for an unattended install. It installs into `/opt/crm` (`CRM_HOME`), generates every secret, uses `TLS_CERT`/`TLS_KEY` if given or makes a self-signed certificate, creates the tables, the business and its owner, applies the license and starts everything. The database is backed up daily into `/opt/crm/docker/data/backups`.
4. More modules later: `issue-license.mjs module --key <private.pem> --license-id <id> --module marketing > marketing.crmlic`; the owner uploads it on the License page. A new license (more users, a new end date) is uploaded there too.

**USB key instead of the machine:** `issue-license.mjs usb-key --key <private.pem>` prints a key id and a signed file; copy the file to the USB drive, issue the license with `--usb-key-id <id>`, mount the drive into the `api` and `worker` services and set `LICENSE_USB_KEY_FILE` in `docker/.env.api` to the file's path inside the container.

**Updates:** unpack the new bundle on the server and run `sudo ./scripts/onprem/update.sh`. It backs up the database, loads the images, runs the migrations and starts the new version; if the API does not become healthy, the old version starts again.

**Moving a business:** the owner exports everything on Settings, Export and import data (a file encrypted with their passphrase) and imports it on the other server. Imports up to 2 GB pass nginx (`/api/org-transfer/imports`).

Limit to tell customers honestly: the license signature stops fake licenses and module files, but code on a server someone controls can't be made impossible to copy.

## Local AI model (no foreign provider)

The AI tools can run on a model on the business's own server (14.10), with Persian speech to text (14.01), so they keep working under sanctions or with the internet down. It is optional and runs beside the production stack:

- `ai-chat` (`ollama/ollama`): chat model with an OpenAI-style API.
- `ai-speech` (`speaches`, Whisper models): `/v1/audio/transcriptions`.
- `ai-gateway` (nginx, `config/nginx/optional/ai-gateway.conf`): one address for the API, `http://ai-gateway/v1`, on the internal network only.

Steps:
1. On any machine with internet and Docker: `scripts/ai/fetch-models.sh ./ai-models qwen2.5:7b Systran/faster-whisper-large-v3`. Copy `ai-models/` to the server as `/opt/crm/docker/data/ai/` (it holds `ollama/` and `hf/`).
2. Start with the extra file: `docker compose -f docker-compose.prod.yml -f docker-compose.ai.yml --env-file .env.prod up -d`. Set `AI_ALLOW_PRIVATE_ENDPOINT=true` in `docker/.env.api` and restart the API and the worker.
3. In the panel, Settings, AI: press "Use the model installed on our server" (it fills `http://ai-gateway/v1` and the two model names), turn the tools on and save. Any API key works.

On-prem: make the bundle with `WITH_AI=1 scripts/onprem/build-bundle.sh ...` and install with `AI_MODELS_DIR=<folder> ./scripts/onprem/install.sh`; it copies the models, sets `AI_LOCAL=true` in `.env.prod` (so install and update start the AI services too) and `AI_ALLOW_PRIVATE_ENDPOINT=true`.

Sizing, honestly: a 7B model needs about 6 GB of RAM and on a CPU-only server answers in tens of seconds; transcribing a one-minute call takes about as long. Memory and CPU limits are `AI_CHAT_*` and `AI_SPEECH_*` in `.env.prod`. A GPU server (with the GPU images of the same projects) is much faster. Smaller models (e.g. `qwen2.5:3b`, `Systran/faster-whisper-small`) are quicker but weaker in Persian.

## Monitoring and load test

- The API keeps request timings per route. `GET /api/monitoring/metrics` returns p50/p95/p99 and error counts with the header `x-metrics-token: <METRICS_TOKEN>`; without the right token it answers 404.
- Server errors (500), browser errors and requests slower than `SLOW_REQUEST_MS` are grouped by fingerprint. The worker sends an alert for a new or repeating error at most every 30 minutes, and checks `MONITOR_HEALTH_URL` every minute (down after 2 failures, then "back up").
- Alerts go by SMS to `ALERT_PHONES` (comma list) and/or a bot: `ALERT_BOT_API_BASE` (`https://tapi.bale.ai` for Bale, `https://api.telegram.org` for Telegram), `ALERT_BOT_TOKEN`, `ALERT_BOT_CHAT_ID`. All are in `backend/.env.example`; with none set, alerts are only logged.
- Load test, against dev or staging only: `cd backend && LOAD_BASE_URL=https://<host>/api LOAD_TENANT=<slug> LOAD_PHONE=<phone> LOAD_PASSWORD=<password> npm run load:test -- --users 50 --seconds 60 --out load-report.md`. It only reads, writes a Markdown report and exits 1 when p95 or the error rate is over the target (`--p95-ms`, `--max-error-rate`).

## Day-to-day

- Deploy by hand: `cd /opt/crm && scripts/deploy/deploy.sh api <tag>` (or `web`, `all`).
- Roll back: run `deploy.sh` with the previous tag (the last good tags are in `docker/.deployed-tags`).
- Logs: `docker compose -f docker/docker-compose.prod.yml --env-file docker/.env.prod logs -f api`.
- Backups: `docker/data/backups/crm-*.dump`, 14 days by default. Copy them off the server as well. Restore into an empty database with `pg_restore --no-owner -d crm <file>`.
- A migration that drops a column or table ships one release after the code that stops using it (`backend/.cursor/rules/database-security.mdc`, 18.4).
