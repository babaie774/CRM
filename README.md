# CRM

CRM چندمستأجری فارسی: یک هسته استاندارد به‌همراه افزونه‌های بازاریابی، آموزش و مشاوره تحصیلی، و مطب و کلینیک.

A multi-tenant Persian CRM: a standard core plus marketing, education and clinic add-ons.

| Folder | What |
| --- | --- |
| `backend/` | API, NestJS 11 + Fastify, TypeORM, PostgreSQL (port 3002) |
| `web/` | Panel, Next.js 16, TypeScript, Tailwind 4 (port 3001) |
| `docker/` | Local PostgreSQL and Redis |
| `docs/` | Architecture, tenancy, packages, module map |

## Quick start

Requires Node 24 (`.nvmrc`) and Docker.

```bash
npm install                      # root: git hooks (husky)

cp docker/.env.example docker/.env          # set the passwords
docker compose -f docker/docker-compose.dev.yml --env-file docker/.env up -d

cd backend
cp .env.example .env                        # same DB values as docker/.env
npm install
npm run migration:run
npm run start:dev                           # http://localhost:3002/api/health/ready, docs at /docs

cd ../web
cp .env.example .env.local
npm install
npm run dev:http                            # http://localhost:3001
```

## Rules

Coding rules live with each app (`backend/CLAUDE.md`, `web/CLAUDE.md`, their `.cursorrules` and `.cursor/rules/`). Workspace rules and the boundary between the apps are in the root `CLAUDE.md`. Read `docs/architecture.md` before adding a module.
