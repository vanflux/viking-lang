# AGENTS.md (@vanflux/viking-web)

React 19 + Vite simulator UI. Function components and hooks only. Paths are relative to `packages/web`.

- `src/machine/`: UI-free logic. `machine.ts` creates the simulation and its devices, `build.ts` turns a source (assembly
  or viking-lang) into object code, disassembly and symbols. Covered by `tests/` (vitest).
- `src/hooks/useEmitterValue.ts`: reads a core `EventEmitter` value through `useSyncExternalStore`, throttled. Use it for
  anything that changes on every simulated cycle.
- `src/editor/`: Monaco languages, theme and line highlighting. Monaco itself is loaded from a CDN by
  `@monaco-editor/react`; the `monaco-editor` dev dependency only provides types, so keep it at the loader's version.
- `src/components/`: one folder per panel. `Simulator` owns the state; the panels receive props.
- `examples/`: programs offered in the "Load Example" menu, registered in `src/machine/examples.ts`.

## Gotchas

- `@vanflux/viking-core` is aliased to `../core/src` in `vite.config.ts` and `tsconfig.json`, so core edits hot-reload and
  no core build is needed. Its source is therefore also type-checked with this package's TypeScript.
- `antlr4ts` requires the Node modules `assert` and `util`; core depends on the npm packages of the same name so they work in the
  browser. `util` reads `process.env.NODE_DEBUG` on load, hence the `define` in `vite.config.ts`.
- Saved programs live in `localStorage` under `asmCode` (same key as the old viking-sim-web) and `vikingCode`.
