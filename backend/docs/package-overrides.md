# package.json overrides

Every `overrides` entry is a temporary patch (`.cursorrules` 8). Each one is
listed here with why it exists and when to remove it.

| Override                | Why                                                                                                                                                                                                         | Remove when                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `"fastify": "$fastify"` | `@nestjs/platform-fastify` brings its own patch version of Fastify. Two copies make plugin types (for example `@fastify/helmet`) not match the app instance, and `app.register(helmet)` fails the typecheck. | `npm ls fastify` shows one copy without the override (the Nest adapter and the app agree). |
