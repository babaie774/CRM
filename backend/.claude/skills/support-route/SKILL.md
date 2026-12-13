---
name: support-route
description: Add or change an admin or support management route in the backend with the correct URL shape and @Roles list (the /support and /admin last-segment policy). Use when a task adds an endpoint for staff, admins or support, or moves one.
---

# Add an admin or support route

Rules: `.cursor/rules/api-cache-response.mdc` section 6.1. ESLint enforces them with `local/route-policy` (literal paths only).

In the CRM, `ADMIN` and `SUPPORT` are **platform staff** (the people who run the CRM service for all tenants). Routes used by a tenant's own users (managers, sales agents, counsellors, receptionists) are not staff routes: they have no `/support` or `/admin` segment and are guarded by the tenant's roles and enabled packages (`.cursor/rules/multi-tenancy.mdc`).

## 1. Pick the segment and the roles

| The route manages                                                       | Last URL segment | Decorator                                  |
| ----------------------------------------------------------------------- | ---------------- | ------------------------------------------ |
| Anything except billing, subscription and the staff audit log             | `support`        | `@Roles(RoleType.ADMIN, RoleType.SUPPORT)` |
| Billing or subscription                                                   | `admin`          | `@Roles(RoleType.ADMIN)`                   |
| The global staff audit log (`system/log/admin`, `system/log/:id/admin`) | `admin`          | `@Roles(RoleType.ADMIN)`                   |

- `@Roles(...)` is the exact access list. `@Roles(RoleType.SUPPORT)` means support only; it does not let admins in.
- Support never reaches billing, subscription or audit log routes.
- No other route may contain an `admin` segment.

## 2. Put the segment last

`support` and `admin` are always the **final** URL segment.

| Correct                       | Wrong                         |
| ----------------------------- | ----------------------------- |
| `@Get(':id/support')`         | `@Get('support/:id')`         |
| `@Post('support')`            | `@Post('admin/create')`       |
| `@Get('reports/daily/admin')` | `@Get('admin/reports/daily')` |

## 3. Write the handler like the existing ones

Model: none yet. The first staff controller written with this skill becomes the model; name it here once it exists.

- Put staff routes in their own controller, `<name>-support.controller.ts` or `<name>-admin.controller.ts`, with `@UseGuards(JwtAuthGuard, RolesGuard)` and `@Roles(...)` on the class.
- The controller path comes from a constant (`<MODULE>_CONSTANTS.CONTROLLER_PATH`), with `version: '1'`.
- Each handler: `@ApiEndpoint(<name>Endpoint())` from the module's `use-case/config/*.swagger.config.ts`, a `*RequestDto` with validation decorators, one call to a use-case service, the mapper, then a response factory (`GetResponseFactory`, `ListResponseFactory`, `MutationResponseFactory`). No business logic in the controller.
- The actor comes from `@CurrentUser() actor: JwtUser`, never from the request body.
- List routes: cursor pagination, `limit <= 50`.
- A mutation on a sensitive entity writes an audit log and emits `cache.invalidate` (sections 7 and 18.11).
- Response `data` is flat (`.cursor/rules/flat-response-shape.mdc`).

Register a new controller in the module's `controllers: [...]`.

## 4. Check it

```bash
npx eslint --max-warnings=0 <the controller file>
```

When the role module exists, add a `route-policy.spec.ts` that checks every registered route against section 6.1, and run it here.

Then `/verify`. If the dashboard or the public site calls this route, the change also touches the `api` repo: say so (see the root `CLAUDE.md`, "Boundaries between the repos").
