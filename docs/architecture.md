# CRM architecture

A multi-tenant Persian CRM, sold as a **standard core plus add-on packages**. The full feature list is the "crm final.xlsx" master sheet (فهرست مادر CRM: 28 sections, each item tagged with a package). This document maps that list to code and records the decisions every module follows.

## Layout

| Folder     | What                                          | Stack                                                          | Its own rules                               |
| ---------- | --------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------- |
| `backend/` | API (`crm-service`), port 3002                | NestJS 11 + Fastify, TypeORM, PostgreSQL 16, Jest              | `backend/CLAUDE.md`, `backend/.cursorrules` |
| `web/`     | Panel for tenant staff (`crm-web`), port 3001 | Next.js 16, React 19, TypeScript, Tailwind 4, TanStack Query 5 | `web/CLAUDE.md`, `web/.cursorrules`         |
| `docker/`  | Local dev services (PostgreSQL, Redis)        | Docker Compose                                                 | root `CLAUDE.md`                            |
| `config/`  | Database config (read-only MCP role)          | SQL                                                            | root `CLAUDE.md`                            |

The rules were brought over from an earlier project of the same team and adapted: clean architecture layers in the backend (`domain`, `use-case`, `infra`, `presentation`), the flat response envelope, Persian text only in message constants, and a three-layer panel (`route -> feature ui -> feature hooks -> @/api`). Building blocks those rules name (logger, cache, queue helpers) are added to `backend/src/base` when the first module needs them, not before.

## Tenancy

- One database, shared schema. Every tenant-owned table has `tenant_id uuid NOT NULL`; indexes and unique constraints start with it.
- The tenant comes from the authenticated server session, never from the request body, query or URL. See `backend/.cursor/rules/multi-tenancy.mdc`.
- Platform staff (ADMIN, SUPPORT) work across tenants only through support routes (`support-route` skill).

## Packages

| Package                      | Key         | Colour token (web)          |
| ---------------------------- | ----------- | --------------------------- |
| CRM استاندارد (core)         | `core`      | —                           |
| افزونه بازاریابی             | `marketing` | `--color-package-marketing` |
| افزونه آموزش و مشاوره تحصیلی | `education` | `--color-package-education` |
| افزونه مطب و کلینیک          | `clinic`    | `--color-package-clinic`    |

A core module never imports an add-on module. An add-on may import core modules through their public use cases. An add-on route is guarded by the tenant's package list.

## Sections to modules

Counts are items per package in the master sheet. "Main package" is where most items sit; mixed sections are split into a core module and an add-on module of the same area.

| #   | Section                           | Items (core / marketing / education / clinic) | Module(s)                                                                                                                                                                                                             |
| --- | --------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | بانک اطلاعات مخاطبان و مشتریان    | 13 / 1 / – / –                                | `contact`                                                                                                                                                                                                             |
| 02  | ورود و جمع‌آوری لید               | 5 / 7 / – / –                                 | `lead` (core: manual and API intake, returning leads, review queue), `lead-capture` (marketing: public web forms, UTM, anti-abuse)                                                                                    |
| 03  | تخصیص و توزیع لید                 | 3 / 7 / – / –                                 | `lead` (manual assign, transfer with history), `lead-routing` (marketing: rules, round robin, capacity, skill, city, cap, reclaim job)                                                                                |
| 04  | مدیریت لید و ارزیابی اولیه        | 3 / 9 / – / –                                 | `lead` (needs, interests, objections, lost reasons), `lead-routing` (marketing: scoring rules, reactivation job)                                                                                                      |
| 05  | قیف فروش و فرصت‌های تجاری         | – / 14 / – / –                                | `deal` (marketing)                                                                                                                                                                                                    |
| 06  | تماس‌ها و مرکز ارتباطات           | 13 / 2 / – / –                                | `activity` (call, meeting and note log), `communication` (templates, SMS gateway, message log; `MESSAGE_SENDER_PORT`)                                                                                                 |
| 07  | وظایف، یادآوری و پیگیری فروش      | 12 / 1 / – / –                                | `task`, `notification` (in-panel alerts)                                                                                                                                                                              |
| 08  | بازاریابی و کمپین‌ها              | – / 14 / – / –                                | `campaign` (marketing: costs, leads, cost per lead and customer, referrers; message sending later)                                                                                                                    |
| 09  | محصولات، پیشنهاد فروش و ثبت سفارش | 10 / – / – / –                                | `catalog`, `order` (draft → confirmed → fulfilled, invoice from an order, order from a won deal through `ORDER_CREATION_PORT`; quotes live in `invoice`)                                                              |
| 10  | اتوماسیون و موتور گردش کار        | 3 / 8 / – / –                                 | `automation` (core engine: run queue with idempotency keys, retry with backoff, loop and depth guard, run history; handlers register through `AUTOMATION_HANDLER_REGISTRY_PORT`), marketing rules on top later        |
| 11  | فرم‌ساز و شخصی‌سازی               | 10 / 1 / 1 / –                                | `form-builder`, `custom-field` (definitions per record type, sections and order, role visibility, show-if conditions, safe number formulas)                                                                           |
| 12  | کاربران، تیم‌ها و کنترل دسترسی    | 11 / – / – / –                                | `identity` (users, teams, roles), `trash` (12.12: bin, restore with child records, 30-day purge)                                                                                                                      |
| 13  | گزارش‌ها و تحلیل عملکرد           | 5 / 11 / – / –                                | `report` (core: sales and call figures against the previous period)                                                                                                                                                   |
| 14  | هوش مصنوعی و ابزارهای هوشمند      | 1 / 8 / – / –                                 | `assistant` (marketing)                                                                                                                                                                                               |
| 15  | تجربه کاربری و کارتابل اپراتور    | 9 / 1 / – / –                                 | `search` (global search through `SearchRegistryService`, saved filters), `attachment` (files on any record, with visibility), notes with mentions in `activity`, bulk SMS in `communication`, `workspace` (web-heavy) |
| 16  | مدیریت پلتفرم و یکپارچه‌سازی      | 13 / – / – / –                                | `tenant`, `integration` (API keys, signed webhooks fed by `audit.recorded`, retried by the worker), `billing`                                                                                                         |
| 17  | پرونده عمومی، نوبت و خدمات ساده   | 9 / – / – / –                                 | `case`, `appointment` (booking, attendance, SMS reminder)                                                                                                                                                             |
| 18  | فاکتور، پیش‌فاکتور و مالی سبک     | 15 / – / – / –                                | `invoice`                                                                                                                                                                                                             |
| 19  | پرونده تخصصی و تعهدات خدمات       | – / – / 14 / –                                | `service-file` (education)                                                                                                                                                                                            |
| 20  | پشتیبانی، تیکت و ارتباط خدمات     | 11 / – / – / – (v2: moved to core)            | `ticket`                                                                                                                                                                                                              |
| 21  | پورتال اختصاصی مشتری و والدین     | 2 / – / 10 / –                                | `portal` (customer accounts: invite, login, SMS reset, sessions; shows only files and custom fields marked for the portal)                                                                                            |
| 22  | بسته تخصصی مشاوره تحصیلی          | – / – / 16 / –                                | `education`                                                                                                                                                                                                           |
| 23  | افزونه‌های صنفی آینده و اصول ERP  | 5 / – / 1 / 2                                 | design principles; no module of its own                                                                                                                                                                               |
| 24  | افزونه‌پذیری و شخصی‌سازی پیشرفته  | 11 / – / – / –                                | `extension` (package registry, settings)                                                                                                                                                                              |
| 25  | تکمیل فروش، خدمات و پورتال        | 9 / 10 / 6 / 4                                | spread over the modules above, per item                                                                                                                                                                               |
| 26  | اتصال به نرم‌افزارهای حسابداری    | 10 / – / – / –                                | `accounting` (outbox of invoices, receipts and credit notes; HTTP JSON or CSV file exchange; settlement import, matching, reconcile)                                                                                  |
| 27  | عملیات پیشرفته مرکز تماس          | 3 / 12 / – / –                                | `communication`, `call-center` (marketing)                                                                                                                                                                            |
| 28  | بسته تخصصی پزشکان و کلینیک        | – / – / – / 12                                | `clinic`                                                                                                                                                                                                              |

Module names are a starting proposal. Fix a name when the module is created (`new-module` skill) and update this table in the same commit.

## Cross-module links

A module reaches another only through a port exported by its module (`CONTACT_REFERENCE_PORT`, `USER_DIRECTORY_PORT`, `TENANT_LOOKUP_PORT`, `PRODUCT_LOOKUP_PORT`, `NOTIFIER_PORT`, `MESSAGE_SENDER_PORT`, `CONTACT_INTAKE_PORT`, `LEAD_MANAGEMENT_PORT`, `CAMPAIGN_LOOKUP_PORT`) or through an event (`contact.merged`, `activity.logged`, `audit.recorded`, `lead.saved`). `base` never imports a business module: modules register themselves in base registries instead (`SearchRegistryService` for search providers, `ApiKeyVerifierRegistry` for API keys, `TrashRegistryService` for binned record types and purge guards).

One exception to "a module reads only its own tables": `report` runs read-only SQL across tables (contacts, orders, invoices, payments, deals, activities). Every query filters by `tenant_id`, and it never writes. Core modules emit events; add-ons listen. Example: `lead` (core) emits `lead.saved`; `lead-routing` (marketing) checks the tenant has the add-on, links the lead to the campaign its `utm_campaign` names, assigns it by the first matching rule, and writes its auto score, all through `LEAD_MANAGEMENT_PORT`. Public web forms (`/public/forms/{token}`) need no login: the token picks the tenant, and the work runs under `runAsTenantSystem`. Background work that must not be lost goes through the `automation` run queue (`AUTOMATION_QUEUE_PORT`). Scheduled jobs are `@Cron` classes in each module's `presentation/job`; they run only in the worker process (`src/worker.ts`), which adds `ScheduleModule` on top of `AppModule`.

## Build order (proposal)

1. Platform: `tenant`, `identity` (auth, roles, teams), `extension` (package list per tenant).
2. Core CRM: `contact`, `lead`, `task`, `communication`, `catalog`/`order`, `invoice`, `report` basics.
3. One add-on end to end (the first paying niche), then the others.

## Accounting HTTP contract

An `http_json` connection talks to an adapter on the accounting side. Calls send JSON and, when a token is set, `Authorization: Bearer <token>`. Redirects are not followed and private addresses are refused. Amounts are in the connection's currency (rial or toman).

- `POST {baseUrl}/documents` with header `Idempotency-Key`: one document (`type` invoice, receipt or credit_note, `crmNumber`, `reference`, `issueDate`, `dueDate`, `currency`, `counterparty`, `revenueAccount`, `costCenter`, `lines`, `subtotal`, `discountTotal`, `taxTotal`, `total`, `roundingDifference`, `note`). 2xx or 409 (already booked) means accepted; the answer may carry `{ externalRef, counterpartyCode }`.
- `GET {baseUrl}/settlements?since=<ISO time>`: a JSON array of `{ reference, invoiceRef, invoiceNumber, amount, paidAt }`.
- `GET {baseUrl}/balances`: a JSON array of `{ invoiceRef, invoiceNumber, balance }`, used by reconcile.

A `file` connection exchanges the same data as CSV: documents are exported, settlements and balances are imported.
