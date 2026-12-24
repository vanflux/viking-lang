# AGENTS.md

Guide for coding agents working in `viking-lang`. It covers the TypeScript toolchain for the **Viking** educational CPU
architecture: assembler, disassembler, simulator, and a work-in-progress compiler for a small C-like language. The
npm package `viking-lang` is used by [viking-sim-web](https://github.com/vanflux/viking-sim-web).

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| All tests (mocha + ts-node, ~1s) | `npm t` |
| Tests in watch mode | `npm run test:watch` |
| Run one test file | `npx mocha -r mocha-suppress-logs -r ts-node/register tests/integration/compiler/programs.test.ts` |
| Type-check only | `npx tsc --noEmit` |
| Build library to `dist/` | `npm run build` (plain `tsc`) |
| Scratch playground | `npm start` (runs `src/entry.ts` with ts-node-dev; it compiles, assembles and simulates a hard-coded program) |
| Regenerate the ANTLR parser | `npm run gen-parser` (needs Java; run it after editing `viking.g4`) |
| Coverage | `npm run coverage` |
| Format | `npm run format` (Prettier: 140 cols, 2 spaces, single quotes, `arrowParens: avoid`) |

`.nvmrc` pins Node 16, and CI uses Node 16. Newer Node versions also work, but they print a harmless
`MODULE_TYPELESS_PACKAGE_JSON` warning during tests.

`webpack.config.js` exists for bundle analysis only. The published package is built with `tsc`.

## Layout

```
src/
  index.ts              public package exports
  entry.ts              dev playground (excluded from tsconfig build)
  common/               architecture model shared by every component
    architectureManager.ts   getViking16Arch() / getViking32Arch(): registers + memory regions
    instruction.ts, operand.ts
    operations/basic/*  real ISA ops: encoding (opcode) + simulator semantics (executeR/executeI)
    operations/pseudo/* pseudo-op declarations
    operations/operationsManager.ts  registry, lookup by name/opcode
  assembler/            3-pass assembler (parse+pseudo expansion+symbols → resolve symbols → encode)
    pseudos/*           pseudo → basic instruction expansion (push, pop, ldi, mov, …)
  disassembler/
  simulator/            Simulation (event emitter), Memory, RegisterBank, memory-mapped IO devices
    io/devices/         ConsoleDevice (readc/readi/writec/writei), CanvasDevice
  compiler/             WIP compiler (see below); src/compiler/README.md walks through an example
tests/
  integration/assembler/   asm fixtures compared against the official Viking assembler's hex output
  integration/compiler/    end-to-end compile → assemble → simulate, plus SSA text snapshots
  fixtures/                programs + helpers (functions.ts: genAst, genSSA, compile, assemble, compileAndRun)
```

## Viking architecture essentials

- 8 registers: `r0` (alias `at`), `r1`–`r4`, `r5` (`sr`), `r6` (`lr`), `r7` (`sp`). Words are 16 bits in the
  default Viking16 architecture and 2 bytes wide, so the stack moves in steps of 2.
- Memory regions (Viking16): code/data at `0x0000`, stack top at `0xdffe`, IO at `0xf000`.
- IO ports are memory-mapped. `simulation.getPortsSymbolTable()` exposes them as symbols named
  `<device>_<port>`, for example `console_writei`. Pass that table to the assembler with
  `assembler.addExtraSymbolTable(...)` before assembling.
- `hcf` stops the simulation and emits the `'run ended'` event.
- **Unconditional jump idiom:** `bnz r7, label`. `sp` is never zero, so the branch is always taken.

## Compiler pipeline (`src/compiler`)

`Compiler.compile(source)` → `{ code: string }` (Viking assembly). The stages are:

1. **Lex/parse**: ANTLR4 (`antlr4ts`). The grammar is `lex-parser/viking.g4`. The files in `lex-parser/antlr/` are
   **generated**: never hand-edit them; edit the grammar and run `npm run gen-parser`.
2. **AST** (`ast-ir/`): `Ast` wraps parse-tree contexts into `AST*Statement` / `AST*Expression` classes.
3. **SSA with block arguments** (`ssa-ir/`): `new SSA(ast)` builds `blocksPerFunction: Map<fnName, SSABlock[]>`.
   - Variables are `base + version` (`c0`, `c1`). Temporaries use the base `_T`.
   - A function's block 0 is its entry (`<fn>_0`), and its args are the function parameters.
   - Block arguments are inferred lazily. When a block reads a variable that only exists in a predecessor
     (`prev`), `SSABlock.getVar` adds a block argument. `registerArgsChangeHandler` then appends the matching param
     to every branch already targeting that block. Branch instructions must be added with `addInstruction` so that
     `setBlock` wires this up.
   - `SSA.toString()` output is snapshot-tested (`tests/integration/compiler/ssa-ir/conversion.test.ts`), so any
     change to block or variable naming breaks that test.
4. **Register allocation** (`register-allocator/linear-scan.ts`): this is a simplified per-block linear scan. It
   writes the result straight onto `SSAVariable.register` (`'r1'`–`'r4'`) or `SSAVariable.stackPos` (a byte offset,
   multiple of 2). Branch targets inherit the allocations of the incoming params from the first predecessor
   processed.
5. **Code generation** (`code-gen/codegen.ts`, `CodeGen implements ICodeGen`): walks the SSA and emits assembly text.

### Code-gen conventions (must stay consistent with each other)

- Allocatable registers: `r1`–`r4` (`registerCount = 4`). `r0` is scratch for immediates and address math.
  `lr` doubles as a temp when breaking a register cycle during argument reconciliation.
- **Return value** goes in `r1`. Functions return through a `<fn>_ret` label.
- **Frame:** the prologue is `push lr; push sr; mov sr, sp; sub sp, <stackSize>; sub sr, 2`. A stack-allocated
  variable at `stackPos p` lives at address `sr - p`. The epilogue restores `sp`, `sr` and `lr`, then does
  `bnz r7, lr`.
- **Calls:** the caller saves `r1`–`r4` (skipping the destination register), places arguments, sets
  `ldi lr, <post_call_label>`, jumps, then moves `r1` into the destination. Arguments allocated to registers are
  passed in those registers. Arguments allocated to the stack are written *below* the caller's `sp`, at
  `sp - (p + 6)`, which is exactly where the callee's `sr - p` will point after its prologue (6 = pushed
  `lr` + pushed `sr` + the `sub sr, 2`).
- **Block argument passing** (`reconciliate` / `reconciliateForCall`): moves values into the target block's
  argument locations and resolves move chains and cycles. These two functions are near-duplicates (marked
  `TODO: REFACTOR`), so a fix in one usually belongs in the other.
- Program entry: the code starts with a jump to `main_0`. `main`'s epilogue writes `r1` to `console_writei` and runs
  `hcf`, so **the value returned from `main` is the program's observable output**. Tests rely on this.
- `CodeGen.generate` `console.log`s the SSA before and after allocation for debugging. Tests suppress the output
  through `mocha-suppress-logs`.

### Language support status

Parsed by the grammar: `int` only, functions, local `int x = …;`, assignment, `if`/`else`, `while`, `return`,
`+ - < >`, unary `-`, calls, plus string and array literals and indexing.

Actually compiled end-to-end today:
- functions with any number of `int` params (register- or stack-passed)
- recursion
- `if`/`else`, `while`
- binary `+ - < >` on variables and literals

**Not implemented yet** (these throw `Not implemented` / `Unsupported` or are ignored):
- unary `-` in codegen (SSA handles it, codegen does not)
- strings and arrays past the AST
- global variable declarations
- `RET` of a literal (SSA always moves the value to a temporary first, so this branch is normally unreachable)
- stack-to-stack moves during reconciliation (`'number to number failed'`)
- no `printn`/builtins, even though the sample in `src/compiler/README.md` uses `printn`

## Testing workflow

- Add compiler programs as fixtures in `tests/fixtures/c-programs/cProgramN.ts` (a function returning the source
  string). Register them in `tests/integration/compiler/programs.test.ts` with the expected
  `{ numbers: [<main's return value>], chars: [] }`. `compileAndRun` runs the real assembler and simulator, so this
  is the main end-to-end check for codegen changes.
- To debug a program, put it in `src/entry.ts` and run `npm start`. The playground prints the SSA, the allocated
  SSA, the generated asm and the simulation output.
- The assembler tests compare against hex produced by the official Viking assembler. Treat those expected strings as
  ground truth; don't update them to match new output.
- All 13 tests should pass, and `npx tsc --noEmit` should be clean, before you finish a change.

## Gotchas

- Instruction encoding and simulator behaviour live together in each `common/operations/basic/*.ts` class. Adding
  an op means implementing it there and registering it in `operationsManager.ts`. A new pseudo needs a declaration
  in `common/operations/pseudo/` **and** an expander in `assembler/pseudos/`, exported via `getAllPseudos()`.
- `push`/`pop` are pseudos (`sub sp, 2; stw r, sp` and the reverse). They move `sp`, which matters for the
  stack-argument trick above.
- `LinearScan` instances keep state (`processedSsaBlocks`, `busyStackPositions`). Use a fresh instance for each
  compilation.
- Some legacy comments in the simulator and IO devices are in Portuguese.
