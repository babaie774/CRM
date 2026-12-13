# Business modules

Each folder here is one business module, built with the `new-module` skill
(`.claude/skills/new-module/SKILL.md`) and owned by exactly one package:
`core`, `marketing`, `education` or `clinic`. The package of every module is
listed in `docs/architecture.md` at the workspace root.

`src/base` never imports from here, and the app starts with this folder
empty (`.cursorrules` 3.2.1).
