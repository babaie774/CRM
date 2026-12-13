---
name: new-module
description: Create the skeleton of a new backend business module (or a new entity inside one) in the four layers this project uses: domain, use-case, infra, presentation, with repository port and token, mapper, DTOs and module registration. Use when a task needs a new module under src/modules or a new entity with its repository.
---

# Create a module

Rules: `.cursor/rules/clean-architecture.mdc` (16.1, 16.2, 16.4, 16.4.1) and `.cursorrules` 3.1, 3.2. Before creating anything, check that no existing module already owns this responsibility (`.cursorrules` 4 and 5): a new module is the last choice.

There is no business module yet. The first module built with this skill becomes the model to copy: once it exists, name it here (its `*.module.ts`, one repository pair and one controller).

Every business module belongs to exactly one package (core, marketing, education or clinic) and follows `.cursor/rules/multi-tenancy.mdc`. Write the package next to the module in `docs/architecture.md` (workspace root) in the same commit.

## Layout

Only create the folders the task needs. Every folder that other files import from has an `index.ts`.

```text
src/modules/<name>/
  index.ts                         export * from './<name>.module';
  <name>.module.ts
  domain/
    constant/   <name>.constants.ts, <name>-messages.constants.ts, index.ts
    entity/     <name>.entity.ts, index.ts
    enum/       <name>-status.enum.ts, index.ts
    interface/  <name>.repository.interface.ts, index.ts
  use-case/
    dto/        <name>-request.dto.ts, <name>-response.dto.ts
    mapper/     <name>.mapper.ts
    service/    <name>-command.service.ts, <name>-query.service.ts
    config/     <name>.swagger.config.ts
    port/       <name>-<capability>.port.ts, index.ts   (only if other modules call this one)
  infra/
    repository/ <name>.repository.ts, index.ts
  presentation/
    controller/ <name>.controller.ts, <name>-support.controller.ts
```

## What goes where

- **domain**: entities (TypeORM mapping decorators are allowed here and nowhere else in the domain), enums, constants, message constants, repository interfaces and their DI tokens. No `@nestjs/*`, no queries, no `Repository` or `EntityManager`.
- **use-case**: services that hold the business flow, DTOs with validation decorators, the mapper, ports for other modules. Services inject the repository **interface** through its token. No `@InjectRepository`, `createQueryBuilder`, `DataSource` or `EntityManager` here.
- **infra**: the repository class that implements the interface (`@InjectRepository` lives here), external clients, queue processors.
- **presentation**: controllers only. Parse, validate, call one service, map, return a response factory.

Import direction: `presentation → use-case → domain`, `infra → use-case, domain`. `domain` imports nothing from the other three.

## The repository pair

Interface and token together in `domain/interface/<name>.repository.interface.ts`:

```ts
export interface ThingRepositoryPort {
  findById(id: string): Promise<Thing | null>;
}

export const THING_REPOSITORY_TOKEN = Symbol('THING_REPOSITORY_TOKEN');
```

Class in `infra/repository/`, listed in the module's `providers` and bound to the token:

```ts
ThingRepository,
{ provide: THING_REPOSITORY_TOKEN, useExisting: ThingRepository },
```

A port has at most 20 methods; split it by use case before it grows past that.

## Wiring

- `<name>.module.ts`: `TypeOrmModule.forFeature([...entities])`, controllers, services, the mapper, the repository binding. Export only what other modules may use.
- Add the module to `src/app.module.ts`.
- A new table needs a migration: use the `new-migration` skill.

## Talking to other modules

Another module may import only this module's public API: `domain/**`, `use-case/dto/**`, `use-case/port/**`, `presentation/decorator|guard/**` and `<name>.module`. To let another module call behaviour here, add a port in `use-case/port/` (interface and token in one file), provide it with `useExisting: <Service>` and export the token. Never import another module's service, mapper or `infra`.

`src/base` never imports from `src/modules`.

## Text and constants

- User-facing text is Persian and lives only in `domain/constant/<name>-messages.constants.ts`. Code and comments are English.
- Constants are flat: no nested UPPER_CASE groups. Numbers with business meaning are constants.
- Errors: `throw AppException.notFound(<NAME>_MESSAGES.NOT_FOUND)`, never a Nest HTTP exception outside presentation.

## Finish

Staff routes: the `support-route` skill. Add a spec next to each service and mapper with logic, then run `/verify`.
