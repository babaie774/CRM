# Build phases

What each phase of the CRM build added. This file replaces the notes that used to live in the pull request description; new phases are added here.

## What this adds

**Phase 0: running it on a server**
- Production stack on Docker Compose: PostgreSQL, Redis, a one-shot migrate job, API, worker, web, nginx and a daily database backup.
- `scripts/deploy/deploy.sh`: pulls the new image tag, runs migrations, waits for health checks and rolls back to the last tag if the new one is unhealthy.
- CI per app (`backend.yml`, `web.yml`): checks, then image build, then deploy over SSH. Image and deploy jobs stay off until the `REGISTRY` and `DEPLOY_ENABLED` variables are set, so nothing touches a server yet.
- Self-hosted git: Gitea with Gitea Actions and a runner in `docker/docker-compose.git.yml`. The same workflow files run on GitHub and on Gitea.
- `docs/deployment.md` lists every variable and secret, plus the first server setup steps.

**Phase 1: backend core**
- Auth: phone and password login per tenant, short access cookie and rotating refresh session, session list and sign-out of other devices, global role and package guard.
- Tenants, users, teams and the platform admin seed.
- Contacts with duplicate check, tags, relations, bulk edit, CSV import and export, recycle bin and merge.
- Activity log, in-panel notifications, tasks with repeat rules, reminders and overdue alerts.
- Products, quotes (versions, convert to invoice), invoices, payments settled on invoices, instalment plans and a contact statement.
- Sales pipeline for the marketing add-on: several pipelines, custom stages, kanban and table, required fields per stage, stale deals, won, lost and reopen with history.
- Tenant isolation is enforced in one scoped repository. AGENT users see only their own records.
- Worker process for scheduled jobs, separate from the API containers.
- First migration with the full schema.

**Phase 1: web panel**
- Login with silent session resume. Visitors without a session go to the login page.
- Panel shell whose menu follows the tenant's packages.
- Dashboard with today's tasks, contacts (search, stage filter, profile, activity log), task board, quotes and invoices with payments and instalments, and the sales pipeline board.
- One request layer in `web/src/api` sends cookies, refreshes once on a 401, and keys every query by tenant.
- Money is stored in rials and shown in tomans. Dates are Jalali.

**Phase 2A: support, appointments and messaging (core)**
- Tickets (section 20, moved to core in v2): per-tenant numbers, categories with SLA hours scaled by priority, shared queue, replies and internal notes, escalation, resolve/close/reopen, satisfaction with the reason for an unhappy customer. A worker job warns managers once when a ticket passes its SLA.
- Messaging (06.10, 06.16, 16.06): SMS and email templates with `{{placeholders}}`, single SMS through a Kavenegar gateway behind a port, and a log of every attempt. With no `SMS_API_KEY` the message is logged as skipped and nothing is sent.
- Appointments (17.05, 17.06, 17.09): shared calendar, overlap check per provider, confirm, cancel, attended and no-show, and an SMS reminder before the start with the Jalali date and Tehran time.
- Web: ticket queue and ticket page, weekly appointment view, messages page (templates and send log), and "send SMS" on a contact's page.
- New migration `SupportAppointmentsMessaging` (additive only).

**Phase 2B: search, files, custom fields, orders, reports, integrations (core)**
- Global search (15.05) over contacts, tickets, invoices and, with the marketing package, deals. Saved list filters for yourself or the team (15.04).
- Notes that notify mentioned colleagues (15.11) and files on any record with team, managers or private visibility (15.12). Files live in `UPLOAD_DIR`, a named volume in production.
- Bulk SMS to selected contacts (15.13): queued and sent by the worker, skipping contacts with no phone or marked do-not-contact.
- Custom fields (section 11) for contacts, deals, tickets, invoices and orders: sections and order, role visibility, show-if conditions and number formulas parsed without `eval`.
- Orders (09.08, 09.10): draft, confirmed, delivered, cancelled; invoice from an order; order from a won deal (idempotent).
- Reports (13.01, 13.06): sales and call figures against the previous period. Agents see only their own calls.
- API keys (hashed, read-only unless allowed to write) and webhooks (16.04, 16.05) signed with HMAC-SHA256, refusing private addresses, retried with backoff by the worker.
- Web: header search, saved filters on contacts, custom fields and files panels on contact, ticket and order pages, mentions in notes, bulk SMS, orders list and page, reports page, custom field settings, API keys and webhooks settings, and "open the order" after a deal is won.
- New migration `SearchFilesFieldsOrdersIntegrations` (additive only).

**Phase 2C: trash, automation, customer portal, accounting sync (core)**
- Trash (12.12): deleted contacts, notes, tasks, appointments, files, tickets, products and deals stay 30 days. A contact comes back with the records deleted with it. A nightly job purges older items, but keeps a contact that an invoice or order still uses.
- Automation engine (10.08, 10.09, 10.11): a run queue with idempotency keys, retries at 1, 5, 30 and 120 minutes, loop and depth protection, and a run history with retry and cancel.
- Customer portal (21.02, 21.11): staff invite a contact by SMS link (72 hours). The customer sets a password, signs in, resets it by SMS code, and sees only their own published files and custom fields. Lockout after 5 wrong passwords, session list, sign out other devices.
- Accounting sync (26.x): invoices, receipts and credit notes go to an HTTP adapter or a CSV export, in rial or toman with rounding. Settlements come back by API pull or CSV import and are matched to invoices. Reconcile compares balances. The adapter contract is in `docs/architecture.md`.
- Web: settings pages for all four, a portal panel on the contact page, publish toggles for files and custom fields, and the customer pages under `/portal`.
- New migration `PortalAccountingAutomationTrash` (additive only). New setting `WEB_URL` for the invite link.

**Phase 3A: leads, campaigns, web forms, lead routing and scoring**
- Leads (core, 02.x and 03.x): one lead per inquiry, linked to a contact found or created by phone. Returning leads are marked. Status flow with required lost reason, assign, take, bulk transfer between experts, full history, and first response time taken from the first logged activity. Lost reasons are a settings list.
- Campaigns (marketing, 04.x): channel, period, budget, audience and UTM id. Leads with a matching utm_campaign link themselves. Cost entries, then spend, leads, valid leads, customers, cost per lead, cost per customer and conversion rate. Top referrers list.
- Web forms (marketing, 02.03): a public page at `/f/{token}` that can be embedded with an iframe. Optional email, city and need fields, honeypot, minimum fill time, 5 posts per visitor per 10 minutes, token rotation and 30-day stats.
- Routing and scoring (marketing, 03.04 to 03.09, 04.06, 04.08): rules by source, campaign and city, in priority order, round robin or least loaded, with skills, cities, caps and availability per expert. Unanswered leads go back to the queue after N hours, lost leads come back after N days (worker jobs). Scoring rules add or remove points.
- Web: leads list and page, campaigns list and page, web forms settings, routing and scoring settings, lost reasons settings, and the public form page.
- New migration `LeadsCampaignsFormsRouting` (additive only).
- Security change: `/f/` pages need no session and may be framed by any site; all other routes still refuse framing by other sites.
- Not in this phase: 03.10 (stop two experts calling the same lead at once), 08.06 to 08.10 (campaign messaging, planned for 3C), and 02.05/02.06, which wait on a call center or messenger provider.

**Phase 3B and 3C: sales reports, pipeline settings, automation, campaign SMS, discounts, commissions and loyalty**
- Pipeline settings (marketing, 05.x): stages with win probability, stale days and fields required to enter a stage. Deal list with search, filters, sort and a stale-only filter, next to the board.
- Sales reports (marketing, 07.x, 13.x): funnel, sources, experts, lost reasons, time in each stage, time to convert, and a weighted forecast. Sales targets per person or team, with progress for amount, won deals and converted leads.
- Workflow rules (marketing, 10.x): when a lead, deal or contact is created or changed (optionally one field), check conditions, then run actions or the else actions: task, notification, SMS, assign the lead, or add to a sequence. Optional delay and a dry run on one record.
- Follow-up sequences (marketing, 08.x): steps with a wait between them, run by the worker; they stop when the contact replies, if wanted.
- Smart groups and campaign SMS (marketing, 08.06 to 08.10): groups by city, stage, source, tag, owner, days without purchase or days since joining, with a size preview. Scheduled SMS to a group, an optional A/B variant for up to 50%, and sent, reply and purchase counts per variant.
- Discounts, commissions, loyalty (marketing, 25.x, 27.x): discount codes by percent or amount with dates, use limit, minimum amount and allowed contacts; an agent's code above the approval limit waits for a manager. Commissions are made when a deal is won (owner share), with assist and referrer shares and a pending, approved, paid flow; agents see only their own. Loyalty points come from payments, go back on payment delete, move the customer through tiers and can be changed by hand.
- Web: deal list, pipeline settings, sales reports, workflows, sequences, smart groups, campaign SMS, discount codes, commissions, loyalty club, and the settings page for approval limits, commission shares and tiers.
- New migration `SalesInsightsAutomationGrowth` (additive only, 12 tables).

**Phase 3D: call center (core, section 06)**
- The phone system posts call events (ringing, answered, hangup, missed) to a per-tenant link. Calls link to the contact by number; a ringing call shows a banner to the right user.
- Click to call from the panel or a contact page, through a small HTTP bridge to the phone system. Call results with a required next step, which makes a follow-up task. Transfer to a colleague, make a lead from a call, per-user call stats for managers, and recording links with a retention job.
- Web: calls page, call center settings, live call banner, call button on the contact page.

**Phase 4: education add-on (sections 21 and 22)**
- Service files per student: type, tier, team (counselor, assistant, supervisor), monthly sessions and follow-ups, intake questions, suspend, resume, renew, tier change, transfer and close, with a full history.
- Services given and cancelled, compensation sessions, monthly quota use (promised, used, left, expired), monthly goals and the assistant checklist.
- Student record: profile, exam results, parents with per-part portal access, and progress reports for parents.
- Weekly study plans with templates, optional supervisor review, scheduled publish and versions; students mark them seen and accepted and can ask for changes. Daily reports with counselor feedback, and a daily job that warns when a report is missing.
- Board with a health score per student and a promises-kept report for managers.
- Portal: an education page for the student (plan, daily report, change requests) and for parents (what the center shared).
- New migration `EducationAddOn` (additive only, 12 tables).

**Phase 5: clinic add-on (section 28, items 25.11–25.14, 23.01/23.02)**
- Reception check-in, a queue per doctor that refreshes itself, and a visit flow with optional waiting and checkout steps.
- Visit records with each service's own form, findings, actions and the next advice; confidential records only for their doctor; reception never sees clinical data; every record read is logged for managers.
- Signed consents keep the exact text and version; referrals to a doctor or a department open a new visit when reception accepts them.
- Front desk: draft invoice, payment from the wallet, the next booking and closing the visit.
- Bookings on the shared calendar with deposits, a reschedule limit, a free-cancel window, a late fee, no-show, and a waiting list that gets an SMS when a time frees up.
- Patient wallet with every line (charge, deposit, spend, refund, penalty, manager adjust) and a 360 patient file.
- New migration `ClinicAddOn` (additive only, 11 tables).

**Phase 6: call center data bank (marketing add-on, section 27)**

- Backend module `call-bank`: call lists with their own fields, result codes and lock time; chunked import with phone clean-up and duplicate, invalid and do-not-call checks; activation from the pool and new rounds; one shared queue where each operator locks the next row with `FOR UPDATE SKIP LOCKED`; result codes that retry later, close, block the number (also marks the contact do-not-contact) or send the row to sales as a lead after the required fields are filled, with an optional follow-up task; handover of a leaving operator's open leads, tasks and locks. Migration `CallBankAddOn` (4 tables). Core gets three additive port methods (contact do-not-contact by phone, task reassign, lead transfer).
- Web: `/call-bank` (operator queue), `/call-bank/lists`, `/call-bank/lists/[id]` (figures, CSV import with column mapping sent in 1000-row requests, activation, new round, rows), `/call-bank/team` (handover and do-not-call list).

**Phase 7: AI tools (marketing add-on, section 14)**

- Backend module `ai-assist`: each business sets any OpenAI-style API (base URL, key that is never sent back, chat and transcription models) and its call quality criteria. Call transcript (searchable), summary with the customer's decision and a next step, quality score per criterion, message drafts for a lead or deal, and manager questions answered from a per-member table of this period and the one before. Every output keeps its evidence and stays a draft until a person accepts, edits or rejects it; an accepted next step becomes a task. Lead priority and deal risk are data scores with reasons and need no model. LAN addresses need `AI_ALLOW_PRIVATE_ENDPOINT=true`. Migration `AiAssistAddOn` (2 tables).
- Web: `/ai` (priority, risk, drafts, questions, transcript search), `/ai/calls/[id]` (linked from the calls list), `/settings/ai`.

**Phase 8: vendor admin panel and subscriptions (section 29, 16.02, 16.12)**
- Module `subscription`: plans, subscriptions, invoices with an online payment link, a daily billing job, storage and SMS limits per plan, and support access only with the owner's approval, logged. Web: `/vendor` pages for staff, `/settings/subscription`, `/settings/support-access`, public `/pay/[token]`.

**Phase 9: finance extras (18.09–18.18)**
- Module `finance`: payment links, recurring contracts, Moadian tax submission and finance settings. Web: `/settings/finance`, `/contracts`, `/finance/tax`, invoice print page, public `/p/[token]`.

**Phase 10: extensibility (section 24)**
- Module `extensibility`: custom record types and relations, layouts, packages with version checks, config versions with restore, approval flows, shared resource bookings and portal pages with request forms. Web: `/records`, `/approvals`, `/bookings`, `/settings/record-types` and the other settings pages, portal pages.

**Phase 11: unified inbox and the rest of section 25**
- `inbox`: website chat, Telegram, Bale, Eitaa, Rubika and WhatsApp channels, a bot that asks first questions and hands over, one inbox for the team.
- `service-delivery`: checklists, customer confirmation, group sessions with credits, document requests, threads under a record (25.16–25.18, 25.25, 25.29).
- `document-template`: printable invoices, contracts and letters with a logo and fields (25.01).
- Lead forms with several steps and booking a sales meeting in free staff time (25.04, 25.05).
- Upsell rules and offers after a paid invoice, plus a product catalog screen `/products` (25.07).
- Multi-touch attribution: every campaign, referral and source a customer met is kept, and paid revenue is shared by a first, last, linear or 40/20/40 model; report `/reports/attribution` and a contact panel (25.08).
- `reseller`: sales agents and country representatives with a region and commission rate; in the portal they see only their customers, invoices, sales and commission (`/resellers`, `/portal/reseller`) (25.10).

**Phase 12: custom roles and branches (12.01–12.13, 16.03)**
- `access` (core): custom roles built on the manager or agent role, with a matrix of section × action (view, create, edit, delete, export) × data scope (own, team, branch, whole organization). Four ready presets: operator, supervisor, sales manager, system admin.
- Hidden fields per section (phones, national id, amounts, prices…): the API drops them from every answer, and a role that hides any field in a section cannot export that section.
- Branches and units as a tree (up to 5 levels), with members; branch scope means the user's branches and every unit below them.
- Reports take a branch or unit (`unitId`) and count only its users; the organization total stays the default. A role limited to its own branch never sees more, whatever it asks for.
- The owner is never limited by a custom role.

**Phase 13: language, time and direction (23.10, 23.11)**
- `localization` (core): each business sets its language (Persian or English), time zone, calendar (Solar Hijri or Gregorian) and currency (toman, rial, US dollar, euro, UAE dirham, Turkish lira). Each user can pick their own language and time zone, or follow the business.
- The API answers its messages in the language of the `x-crm-locale` header; Persian stays the default. A check (`architecture:check`) fails when a backend message has no English text.
- The panel keeps Persian as the source text and reads English from `web/src/shared/i18n/locales/en`. The page direction flips to left-to-right for English, and dates, numbers and amounts follow the chosen calendar, time zone and currency. `npm run check:i18n` fails when a Persian text in the panel has no English entry.
- New screen: `/settings/language` (business settings for managers, own settings for everyone).

**Phase 14: install on the customer's own server (23.08, 23.09, 23.12–23.14, 16.08, 16.14)**
- `installation` (core): with `DEPLOYMENT_MODE=onprem` the server holds one business. The vendor panel, billing and support-access routes do not exist there (404), and modules and limits (users, file space, SMS) come from a license file signed by the vendor (Ed25519). The license is tied to the server's machine id or to a signed key file on a USB drive.
- Every module ships in the bundle but stays locked; a signed activation file per module, uploaded on `/settings/license`, unlocks it. Without a valid license only sign-in, the license page and language settings answer, and the panel opens the license page.
- `org-transfer` (core): the owner exports all of the business's data and files into one file encrypted with their own passphrase, and can upload such a file on the same or another server, see a preview of every section and the user limit, and replace the data after typing the business ID and their password. All sessions end afterwards. Screen `/settings/transfer`.
- Install: `scripts/onprem/build-bundle.sh` (vendor) makes an offline bundle with every image; `install.sh` on the customer's Linux server loads it, generates every secret, makes a certificate, creates the tables, the business and its owner, and starts everything with daily backups; `update.sh` backs up, updates and starts the old version again if the new one fails. Vendor key and license tool: `backend/scripts/license/issue-license.mjs`. Details: `docs/deployment.md`, "On-prem install".
- An honest limit: code on a customer's server can be made hard to copy, not impossible. The signature stops fake licenses and module files; it can't stop someone who changes the code itself.

**Phase 15: items for the Iranian market (18.19, 26.11, 02.13, 28.14, 28.15, 14.01, 14.10)**
- `cheque`: received and paid cheques with bank, due date, status (in hand, deposited, cleared, bounced, returned, endorsed) and reminders before the due date; `/cheques` and a cheques panel on the contact page (18.19).
- Ready-made export files for Sepidar, Hamkaran System and Mahak in the accounting settings (26.11).
- Automatic lead sources: Instagram lead ads, Divar and Sheypoor send leads to a webhook per source with its own secret; each lead keeps its source and the event log shows what came in (02.13).
- `clinic-insurance`: insurance coverage checks and e-prescriptions, by hand or through a bridge service that holds the official insurer access (28.14).
- `clinic-booking-link`: online booking sites such as Paziresh24 and Nobat send bookings and cancels to a link per site and read free slots of each doctor (28.15).
- Optional local AI: a chat model and Persian speech to text on the business's own server (`docker/docker-compose.ai.yml`), so the AI tools keep working under sanctions or without internet; one button in AI settings fills the values (14.01, 14.10). Call text analysis (06.14) uses the same transcript and summary.
- Already covered by earlier phases and checked again: messages from Bale, Eitaa, Rubika, WhatsApp and Telegram in the inbox (02.06, 06.17) and the lead's original source with referral and UTM (02.07).
- Honest limits: insurers and booking sites only give official access to approved partners, so those links work through a bridge contract (in `docs/architecture.md`) or by hand. A local model on a CPU-only server is slow.

**Phase 16: ready-made setup, getting started and moving from other software (11.10, 11.13, 23.01, 23.05, 29.04, 15.10, 15.15, 28.13, 01.13, 16.07)**
- `setup-template` (core): a ready-made setup for a clinic, a school or a call center. Each module adds its part (contact fields, SMS templates, a sales pipeline, a lead form, clinic services, a course record type, classes, a call list), only for the packages the business has, and skips anything that already exists with the same name. Optional sample records are tagged and can be removed in one step (they go to the recycle bin). Screen `/settings/setup`.
- The vendor panel can pick a business type when it creates a customer, so the new business starts with that setup (29.04).
- Getting started: `/start` shows five steps (setup, colleagues, contacts, first SMS, first sale or booking) that tick themselves, and the main pages show a short guide at the top until each user closes it; the guides can be shown again (15.10, 15.15).
- Economy clinic: a switch in the clinic settings leaves only the daily screens in the menu (reception, bookings, front desk, patients, invoices and a few settings) (28.13).
- `data-import` (core): moving from Didar, Payamgostar or any Excel/CSV file. The panel reads .xlsx and .csv in the browser, matches columns by their common names (and lets the user change them), uploads rows in parts, checks every row (phone, email, Jalali or Gregorian dates, rial or toman amounts), shows a preview and the problems, then imports contacts, deals, invoices with payments, and call and note history in small batches with progress, and gives a report of skipped rows. Screen `/settings/import` (01.13, 16.07).
- Honest limit: Didar and Payamgostar don't publish their export columns, and they differ between versions, so matching uses common column names and the user fixes the rest by hand.

**Phase 17: public API, monitoring, tests, offline work and customer success (16.04, 16.15, 16.05, 16.10, 16.16, 16.17, 16.18, 15.14, 29.05, 29.07)**
- Public API: each API key can be limited to chosen sections and to reading, or made a 7-day read-only test key; every key has a per-minute limit with `x-ratelimit-*` headers and 429 with `retry-after` (16.04).
- `/developers`: the full API reference built from the live spec, with search, sample requests and responses, error codes, versions, paging and a try-it form, plus the webhook guide (headers, signature check, retries) (16.15, 16.05).
- `service-health` (core): the business's managers see whether SMS, telephony, messengers, webhooks and the accounting link work, and get a notice when one keeps failing (16.10). Screen `/settings/service-health`.
- `monitoring`: server errors, browser errors and slow requests are grouped and counted, with an alert by SMS or a Bale/Telegram bot; a health probe alerts when the API is down and again when it is back; `/api/monitoring/metrics` gives p50/p95/p99 per route to a token holder (16.17).
- Main-path tests in CI: login, lead, customer, deal and call, task, invoice and payment, appointment, clinic visit and education case run end to end on a real database before any image is built (16.16).
- Load test: `npm run load:test` in `backend/` sends the busiest panel requests from many users and writes a report with requests per second, p50/p95/p99 and errors per route, with pass/fail targets (16.18).
- Offline work: calls, notes, tasks and payments saved without internet stay on the device and are sent with an idempotency key once the connection is back, so nothing is saved twice; a banner shows what is waiting and `/offline` lists failed items to resend or drop. Opened pages stay readable offline and the panel can be installed on a phone (15.14).
- Support and customer success: an in-app support chat for each business with the page and app version attached, a support desk for vendor staff, real usage per customer (active users per week, used and unused sections, a health score) and a daily follow-up list when usage drops (29.07, 29.05).

**Phase 18: the gaps found in the full check of the feature list (01.03, 02.02, 09.02–09.04, 11.08, 12.09, 12.11, 13.14–13.16, 15.06, 15.08, 20.09, 20.11, 21.08, 23.06)**
- Contacts can hold several roles (customer, supplier, partner, employee) and messenger handles (Telegram, Bale, Eitaa, Rubika, WhatsApp, Instagram); the list filters by role (01.03, 02.02).
- `security-policy` and two-factor sign-in: each user can turn on a code from an authenticator app; the owner sets the password rules, session length, who must use two-factor sign-in and how long the security log is kept (12.09, 12.11). Screen `/settings/security`.
- Pricing: price lists per customer, tag or date range with a priority, a price expiry date on products, the invoice form picks products with the right price, and discounts above the set limit wait for a manager's approval (09.02–09.04). Screen `/settings/pricing`.
- Notifications: a page with all notices, a bell with the unread count, and per-category mute settings; essential notices can't be muted (11.08). Screens `/notifications`, `/settings/notifications`.
- `report-builder` (core): custom reports from contacts, invoices, activities, tickets, tasks, deals and leads with chosen columns, filters, grouping, sums and averages, scheduled sending, saved metrics and Excel, CSV and print export. Only whitelisted tables and columns reach SQL (13.14–13.16). Screens `/reports/custom`, `/reports/metrics`.
- `survey` (core): a satisfaction survey sent after a closed ticket or a visit, a public answer page without login, and a results report (20.09, 20.11). Screens `/settings/survey`, `/reports/satisfaction`, public `/s/{token}`.
- `knowledge-base` (core): articles in categories with search for staff, and the published ones in the customer portal; portal notices show on the portal home (21.08, 23.06). Screens `/knowledge`, portal `/portal/help`.
- Keyboard shortcuts: `/` jumps to search, `g` then a letter opens a page, `?` lists them, and Alt+number picks a call result with Ctrl+Enter to save (15.06, 15.08). The sidebar is now grouped into sections that open and close.

**Phase 19: screens for backend features that had no page yet, found in a second row-by-row check (01.08–01.12, 05.05–05.13, 07.01–07.13, 09.04–09.07, 12.06, 12.08–12.10, 15.12, 18.05–18.11, 20.03, 20.04)**
- Contacts: organization link, relations between people, duplicate finder and merge, consent, CSV export for managers, bulk actions and more list filters; a record history panel on contacts, deals and tasks.
- Deals: a detail page with the full form (pipeline, stage, probability, competitors, notes, owner), win, lose and reopen, and its change history; a new-deal page; owner and close-date filters.
- Tasks: a detail page, a full form (reminder, assignee, related record, repeat), cancel, reopen and delete, filters, and a week calendar with tasks and appointments.
- Invoices and payments: edit, quote versions, quote decisions, installment plans, payments per invoice, a list of all receipts and refunds, a customer statement, and a form that records one receipt split across several open invoices or a refund with its reason.
- Tickets: edit, delete and ticket categories with response times and a default assignee. Account security: change password, active sessions and the security log.
- Activities, appointments and products can be edited and deleted.
- Only managers can change who owns a contact, on the form and in bulk (12.06). Files can be attached to tasks, and file links to a deal open the deal page (15.12).

## How it was checked
- Backend: lint, typecheck, architecture check, unused-code and duplicate checks all pass. 126 unit tests pass, including the tenant-isolation tests.
- The migration ran on a clean PostgreSQL 16. A smoke run against the live API covered login, two tenants, contacts, invoices, payments, instalments, statement, tasks, pipeline moves, won, lost and reopen. Tenant B got 404 on tenant A's records, and 403 on the pipeline without the marketing package.
- Phase 2A: 168 unit tests pass. A live API run covered SLA timing, numbering, replies, status rules, rating, escalation, tenant isolation (404 for the other tenant), template placeholders, SMS logging, appointment overlap (409), attendance rules and range limits. The worker sent the appointment reminder into the message log. New pages were driven in headless Chromium (create ticket, reply, book appointment, send SMS) with no page errors, and the accessibility script reports 0 problems.
- Web: typecheck, lint, UI lint, layer import check and `next build` with `NEXT_PUBLIC_API_URL=/api` pass. Every page was opened in headless Chromium against the local API (login, dashboard, contacts, contact profile, tasks, invoices, invoice detail, pipeline, new-contact modal) with no page errors. The accessibility script reports 0 problems on desktop and mobile.

- Phase 2B: 244 unit tests pass, and lint, architecture, unused-code and duplicate checks (0.13%) pass. A live API run of 72 calls passed: search and tenant isolation, saved filters, mentions creating a notification, upload/download/visibility and refused file types, the bulk SMS queue sent by the worker, custom field validation and formulas, order rules and invoicing, deal to order, both reports, API key read-only and owner-only checks, and webhook queueing and retries. In headless Chromium, 12 flows passed (search, upload, custom fields, mention, bulk SMS, saved filter, new order to invoice, reports, field settings, API key and webhook, pipeline), and the accessibility script reports 0 problems on desktop and mobile.

- Phase 2C: 302 unit tests pass, and lint, architecture, unused-code and duplicate checks (0.10%) pass. A live API run covered trash cascade, restore, purge and the purge guard, the accounting file flow (export, import, duplicates, manual match, reconcile) and API flow (failure and retry), and the whole portal flow (invite, accept, published data only, token separation, refresh, password change, SMS reset, disable, lockout). In headless Chromium, 11 flows passed with no page errors, and the accessibility script reports 0 problems on desktop and mobile.

- Phase 3A: 360 unit tests pass, and lint, architecture, unused-code and duplicate checks (0.16%) pass. A live API run covered campaign rules, routing (cap, skill, review queue), UTM linking, scoring, returning leads, agent scoping, status and assign rules, history, first response, campaign figures, referrers, the public form (validation, honeypot, timing, rate limit, token rotation) and both worker jobs. In headless Chromium, campaign, cost, web form, public submit, scoring rule and routing rule flows passed with no page errors, and the accessibility script reports 0 problems on desktop and mobile for every new page.
- Phase 3B and 3C: new unit tests pass, and lint, prettier, types, architecture, unused-code and duplicate checks pass. A live API run covered every new endpoint and both worker jobs: reports, targets, groups, scheduled SMS with A/B, sequence steps and stop on reply, workflow runs that made a task and an enrollment, discount approval, check, redeem and use limit, commission on win and its status flow, and loyalty points with reversal. In headless Chromium, every new screen's main flow passed with no page errors. The accessibility script reports 0 problems on desktop and mobile for every new page except one: on the sales report page, Chromium's own calendar button inside a date box shows no focus outline.
- Phase 3D: lint, architecture, unused-code and duplicate checks pass. A live run covered call events, the banner, results with follow-up tasks, transfer, lead from call and dialing through a test bridge. In headless Chromium every call screen passed with no page errors, and the accessibility script reports 0 problems on desktop and mobile.
- Phase 4: lint, architecture, unused-code and duplicate checks and the new unit tests pass. A live API run covered files and team access, quotas with compensation, goals, checklist, history, profile, exams, parents, progress reports, plan review, versions and scheduled publish, the portal for a student and a parent, change requests, feedback, the board and another tenant (403). In headless Chromium the main flow of every new staff and portal screen passed with no page errors. The accessibility script reports 0 problems on desktop and mobile except Chromium's own calendar button inside date boxes.
- Phase 5: lint, architecture, unused-code and duplicate checks and the unit tests pass. A live API run covered settings, staff roles, services with consent versions, walk-in and booked visits, the doctor-only record with form checks, confidential reads and the access log, referrals, checkout with wallet and next booking, deposits, early and late cancel, reschedule limit, the waiting list offer and another tenant (403), with 0 failures. In headless Chromium the reception, doctor, front desk, bookings, patient file and settings flows passed with no page errors. The accessibility script reports 0 problems on desktop and mobile except Chromium's own calendar button inside date boxes.
- Phase 6: backend checks and unit tests pass. A live API run covered lists, import with duplicates, bad numbers and blocked numbers, two operators getting different rows, lock conflicts (409), every kind of result code, the sales field check, recharge, reopen, records search, handover and another tenant (403), with 0 failures. A load test with 1,000,000 rows in one list: next row in about 0.27 s, figures in 0.1 s, activating 100,000 rows in 2.6 s. In headless Chromium the create, import, activate, operator call, records and team flows passed. The accessibility script reports 0 problems on all four pages, desktop and mobile.
- Phase 14: backend checks and 919 unit tests pass. Live runs on two servers (cloud and on-prem with a test key): license routes are 404 on the cloud and vendor routes 404 on-prem; without a license the API answers LICENSE_REQUIRED; tampered, expired, wrong-server and wrong-kind files are refused; a module file adds its module; an export from the cloud business was imported into the on-prem business with every count equal and its 14 files moved; a file with more users than the license allows is refused. In Chromium the menu shows the right screens on each kind of server, the export downloads, the preview needs the ID, password and tick, and a changed machine id sends every page to the license page. Accessibility script: 0 problems on both new pages, desktop and mobile.
- Phase 13: backend checks and unit tests pass; a live API run returned English messages for 200, 400 and 404 answers with the header and Persian without it. Web checks, 27 unit tests and the translation check pass. In headless Chromium a user switched to English: the page turned left-to-right with English menus and titles, and switched back, with no page errors. The accessibility script reports 0 problems on the new page in both languages, desktop and mobile.
- Phase 15: backend checks and unit tests pass. Live API runs covered cheque status rules and reminders, the three accounting file layouts, webhook leads with a wrong secret refused and duplicates skipped, insurance checks and prescriptions by hand and through a test bridge (including its errors), booking link bookings, cancels, duplicates and slots, and agent and other-tenant access. In headless Chromium every new screen's main flow passed with no page errors, and the accessibility script reports 0 problems on desktop and mobile. The local AI compose file passes `docker compose config`; the services themselves were not started here (no Docker daemon).
- Phase 16: backend checks and 996 unit tests pass; web checks and 32 unit tests (including the Excel and CSV readers) pass. A live API run covered presets per package, contact import with Jalali dates, bad emails, blank rows and duplicates, invoice, deal and activity imports, setups for two businesses with a second install refused (409), sample removal, guides, the start steps, agent access (403) and a vendor-created customer with a setup. In headless Chromium the start page, page guides, setup install and sample removal, and a full Excel import with its report passed with no page errors, and the economy clinic menu showed only the daily screens. The accessibility script reports 0 problems on the new pages, desktop and mobile.
- Phase 7: backend checks and unit tests pass. A live API run against a mock OpenAI-style server covered settings (key never returned, kept when left out), AI off, agent and other-tenant access, transcript, summary, quality score, edit and task (once only), drafts for a lead and a deal, the manager question with its figures, a bad key, and both scores, with 0 failures. In headless Chromium the settings, call AI and tools flows passed, and the accessibility script reports 0 problems on all pages, desktop and mobile.

- Phase 17: backend checks and unit tests pass, the tenant-isolation sweep and the new main-path run (8 steps) pass on a real database. A live API run covered key sections (403), the rate limit (429), the public spec, the support chat on both sides and another tenant (404), usage and follow-ups, service health, the metrics token, browser error reports and the idempotency key (same answer twice, 409 on reuse, other tenant separate). A 15 s load test with 20 users on a laptop-size container gave about 480 requests per second, p95 64 ms, 0 errors. In headless Chromium the developer docs, service health, support chat, vendor desk and follow-ups opened with no page errors, and a task saved with the network off was queued, shown in the banner and sent once the network was back. The accessibility script reports 0 problems on the new pages, desktop and mobile.

- Phase 18: backend checks and unit tests pass. A live API run covered two-factor setup, login with and without the code, the policy (owner only), price lists and the price picked for a customer, discount approval, notification settings, custom reports with each filter and grouping, metrics, the survey sent and answered once, the knowledge base for staff and the portal, and other-tenant access, with 0 failures. Web checks and 47 unit tests (including the Excel writer) pass. In headless Chromium 19 flows passed (sidebar, shortcuts, security, notifications, pricing, report builder with Excel and CSV download, metrics, survey, knowledge base, contact roles, invoice product picker, call result keys, mobile width) with no page errors. The accessibility script reports 0 problems on the new pages, desktop and mobile, except Chromium's own date box segments on the metrics page.
- Phase 19: backend checks and unit tests pass, including the new owner rule. Web checks, 48 unit tests and the translation check pass, and every call matches the API contract. In headless Chromium the new pages opened with no page errors, and a receipt split across two invoices and a refund were saved. The accessibility script reports 0 problems on the new pages, desktop and mobile, except Chromium's own date box segments.

## Before merge
- Nothing deploys from this PR. To turn on image builds and deploys later, set the variables and secrets listed in `docs/deployment.md`.
- Deals move between stages with a stage list, not drag and drop, so the board works by keyboard.
