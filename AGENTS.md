# AGENTS.md

npm workspaces monorepo. Read the guide of the package you are working on:

- [packages/core/AGENTS.md](packages/core/AGENTS.md): `@vanflux/viking-core`, the assembler, disassembler, simulator and compiler
- [packages/web/AGENTS.md](packages/web/AGENTS.md): `@vanflux/viking-web`, the React simulator (private, not published)

## Commands (repository root)

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Web dev server | `npm run dev` |
| Core playground | `npm start` |
| Test / type-check / build everything | `npm test` / `npm run typecheck` / `npm run build` |
| One package only | add `-w @vanflux/viking-core` or `-w @vanflux/viking-web` |
| Format | `npm run format` |

## Conventions

- Do not add comments to the code. The one exception: each pass in `packages/core/src/compiler/optimizer/` starts with a `/* Before: … After: … */` SSA example above its class; a new pass gets one too.
- There is a single `package-lock.json`, at the root. Core uses TypeScript 4 and web uses TypeScript 7; npm keeps both.
- `.github/workflows/publish.yml` runs on `v*` tags and publishes only `@vanflux/viking-core`.
