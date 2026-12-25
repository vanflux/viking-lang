# AGENTS.md (@vanflux/viking-core)

TypeScript toolchain for the **Viking** educational CPU: assembler, disassembler, simulator, and a work-in-progress
compiler for a small C-like language. `packages/web` consumes it in the browser, so it must not depend on Node-only
APIs. Paths and commands here are relative to `packages/core`.

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` at the repository root |
| All tests (mocha + ts-node, ~1s) | `npm t` |
| Tests in watch mode | `npm run test:watch` |
| Run one test file | `npx mocha -r mocha-suppress-logs -r ts-node/register tests/integration/compiler/programs.test.ts` |
| Type-check only | `npx tsc --noEmit` |
| Build library to `dist/` | `npm run build` (plain `tsc`) |
| Scratch playground | `npm start` (runs `src/entry.ts` with ts-node-dev; it compiles, assembles and simulates a hard-coded program) |
| Regenerate the ANTLR parser | `npm run gen-parser` (needs Java; run it after editing `viking.g4`) |
| Coverage | `npm run coverage` |
| Format | `npm run format` at the repository root (Prettier: 140 cols, 2 spaces, single quotes, `arrowParens: avoid`) |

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
    operations/operationsManager.ts  registry, lookup by name/opcode
  assembler/            3-pass assembler (parse+pseudo expansion+symbols → resolve symbols → encode)
    routines.ts         mulsi3, divsi3, modsi3 and udivmodsi4, used by mul, div and rem
    pseudos/*           pseudo → basic instruction expansion (push, pop, ldi, mov, …)
  disassembler/
  simulator/            Simulation (event emitter), Memory, RegisterBank, memory-mapped IO devices
    io/devices/         ConsoleDevice (readc/readi/writec/writei), CanvasDevice (setX/setY, drawPixel, lines, clear,
                        setColor: gray 0-255 used by draw events, resize: to the current x by y)
  compiler/             WIP compiler (see below); src/compiler/README.md walks through an example
tests/
  integration/assembler/   asm fixtures compared against the official Viking assembler's hex output
  integration/operations/  small asm programs with fixed expected register values
  integration/simulator/   run loop and stepping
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

0. **Preprocess** (`preprocessor.ts`): every line starting with `#` is a directive. Only `#include <name>` exists;
   `name` is a key of `LIBRARIES` (`stdlib` → `stdlib/prelude.ts`). Directive lines become empty lines, and each
   included library is prepended once, so syntax error lines are shifted back by `headerLines`. Unknown libraries
   and directives throw `CompilerSyntaxError`.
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
   - Memory: `LOAD`/`STORE` (`SSALoadInstruction`/`SSAStoreInstruction`, operands are always variables),
     `FRAMEADDR` (address of a stack array), and `SSASymbolValue` (`&label`, only ever the input of a move).
     Memory is not SSA-versioned; program order keeps it correct.
   - Types are strings: `int`, `char`, `int*`, `char**`... SSA tracks them only to size memory accesses (`typeOf` in
     `ssa.ts`, from the declarations in `SSABlockGenerationContext.types`, `SSA.globals` and `SSA.functionTypes`). A
     `char` element is 1 byte (`LOAD.B`/`STORE.B` → `ldb`/`stb`); everything else is a 2-byte word. Scalars of any type
     live in a full word.
   - Arrays and pointers hold an address. `x[i]` is the element at `x + i * size`, where `size` comes from the type of
     `x`: 1 for `char*`, 2 otherwise, including a plain `int` holding an address. `*p` is `p[0]`. `p + n` and `p - n`
     are scaled the same way, and `p - q` counts elements.
   - Multi-dimensional arrays are one row-major block. The AST only records syntax: an array declaration keeps its
     `dims` and total `size`, nested initializers are placed at row-major positions (`initExpressions` may have holes),
     and `m[i][j]` stays two nested `ASTArrayAccessExpression`s. SSA keeps each array's sizes
     (`SSABlockGenerationContext.dims` for locals, `SSAGlobal.dims` for globals; a scalar declaration or parameter with
     the same name removes the entry). Each `[index]` is computed on its own: `rowSizes` in `ssa.ts` gives the sizes
     left in one element of `x`, and `x[i]` is at `x + i * elementSize * product(rowSizes(x))`. When that element is
     still a row, the access returns its address (no load) and has the type of `x`. So for `int m[4][5]`, `m[i]` is
     `m + i * 10` and `m[i][j]` loads at `m[i] + j * 2`.
   - The SSA lowering is a direct translation with no optimizations: every index emits `index * size` and an add, even
     for literals, 0 or a size of 1 (`a[0]` is `_T = 0`, `_T * 2`, `a0 + …`), and `p - q` always divides by the element
     size. Constant folding and cheaper forms (shifts, adds) belong to the optimizer (step 4).
   - `a == b` becomes `(a - b) <u 1`, `a != b` becomes `0 <u (a - b)`, and `&&`/`||` become `&`/`|` of `0 <u x` on
     both sides: there are no new blocks inside expressions, so **both sides of `&&` and `||` always run** (no
     short-circuit).
   - The AST desugars `++a` into `a = a + 1`, `a++` into `(a = a + 1) - 1`, `a += b` into `a = a + b` (same for `-`, `*`,
     `/`), `true`/`false` into 1/0 and `*p` into `p[0]`.
   - Globals (`SSA.globals`) are collected before any function, so use before declaration works. Locals and
     params shadow them. Every read is `&__g_name` + `LOAD`, every write is a `STORE`; a global array evaluates
     to its address. The builtins (`BUILTINS` in `ssa.ts`) evaluate to the address of a label: `heapstart` →
     `&$end`, `consolewritei` → `&console_writei`, `consolewritec` → `&console_writec`, and one per canvas port
     (`canvassetx` → `&canvas_setX`, … `canvassetcolor`, `canvasresize`).
   - A string literal is an `SSALiteralStringValue` of type `char*`, always materialized into a move (like
     `SSASymbolValue`). The AST already unescapes it: `\n`, `\t`, `\r` and `\0`; any other `\x` becomes `x`. SSA does
     not know where it lives.
   - `SSA.toString()` output is snapshot-tested (`tests/integration/compiler/ssa-ir/*.test.ts`), so any
     change to block or variable naming breaks those tests.
4. **Optimizer** (`optimizer/`): `optimize(ssa)` runs every pass in `OPTIMIZATIONS` again and again until none of
   them changes anything. A pass is a class extending `Optimization` (`optimization.ts`) with one method, `run(ssa): boolean` (true when it
   changed something), one file each:
   - `constant-folding.ts`: a binary or unary operation on number literals becomes a move of the result, computed
     like the hardware does (16-bit wrap, signed `<`/`>`, `/` truncates; division by 0 is never folded).
   - `algebraic-simplification.ts`: `x + 0`, `0 + x`, `x - 0`, `x * 1`, `1 * x` and `x / 1` become a move of `x`, and
     `x * 0` a move of 0.
   - `power-of-two-multiplication.ts`: `x * 2^k` (literal on either side, k ≥ 1) becomes k chained adds (`t = x + x`,
     `t' = t + t`…), with new temporaries from `block.getTmp(true)`. `mul` calls the `mulsi3` routine, so this is much
     faster.
   - `offset-reassociation.ts`: `y = x + a` (or `x - a`, `a + x`) followed by `z = y + b` (or `- b`) becomes
     `z = x + (a + b)`, so `a++` (`(a = a + 1) - 1`) leaves `a + 0`, which the identities remove.
   - `common-subexpression-elimination.ts`: inside one block, a binary or unary operation, a move of a `&symbol` or a
     `FRAMEADDR` that repeats an earlier one with the same operation and operands (same variable object, same literal
     or symbol) becomes a move of the earlier result. Operands are not reordered, so `a + b` and `b + a` stay apart.
     `LOAD` is never reused: memory or an IO port may have changed.
   - `copy-propagation.ts`: after `x = y` or `x = 5`, reads of `x` read `y` or `5` instead. Branch params only take `y`.
   - `code-after-return-elimination.ts`: a `return` does not end its block, so everything after the first `RET` of a
     block is removed (`if (a) { return 7; r = 1; }`). The branch after it usually goes too, which can leave its target
     with fewer predecessors.
   - `dead-code-elimination.ts`: removes instructions whose `dest` is never read and that have no side effects.
   - `known-branch-elimination.ts`: a `BR.NZ` whose condition is moved from a number literal (`_T = 1`), or whose two
     sides are the same block with the same params, becomes a `BR.GO` to the side always taken. The other side is then
     removed by the unreachable pass if nothing else reaches it.
   - `empty-block-skipping.ts`: a block whose only instruction is `BR.GO` to another block is skipped: branches to it
     go straight to its target, with their params mapped through its args. A block jumping to another such block waits
     for the next round, so a cycle of empty blocks is left alone.
   - `block-merging.ts`: when a block ends with `BR.GO B`, B is the target of no other branch, is not a function entry
     and ends with a branch or `RET`, B's instructions are appended (after one move per arg, `arg = param`) and B is
     left empty for the unreachable pass. The SSA lowering never makes such a pair: they appear when
     `known-branch-elimination.ts` turns a `BR.NZ` into a `BR.GO`, as in `if (1)`. Merged blocks can show two temporaries with the same name: they are different objects.
   - `unused-block-argument-elimination.ts`: an arg that no instruction of its block reads (branch params count) is
     removed, together with the matching param of every branch to that block. Function entries keep their args.
   - `unreachable-block-elimination.ts`: keeps only the blocks reached from `main_0` through branches and calls, from
     `allBlocks` and `blocksPerFunction` (a function left with no blocks is deleted from the map). So functions that are
     never called, stdlib ones included, are not emitted, and calling an undefined function only throws when the call
     is reachable.

   Passes only use the generic instruction API: `dest` (the variable written, if any), `uses()` (the variables read),
   `replaceUse(old, value)` (false when that operand can't take `value`) and `hasSideEffects` (branches, `RET`, `CALL`,
   `LOAD` because of IO ports, and `STORE`). Literals may only go where codegen accepts them: binary, unary, move, `RET` and
   call arguments. A `BR.NZ` condition, branch params and `LOAD`/`STORE` operands only take variables. A branch may pass
   the same variable to several args (`BR.GO f_1(i0, x0, x0)`); the allocator handles it. Every variable object has
   one definition, and a block only reads variables of another block through its args. `genSSA` in the tests does not
   optimize; `CodeGen.generate` does.
5. **Register allocation** (`register-allocator/linear-scan.ts`): this is a simplified per-block linear scan. It
   writes the result straight onto `SSAVariable.register` (`'r1'`–`'r4'`) or `SSAVariable.stackPos` (a byte offset,
   multiple of 2). Branch targets inherit the allocations of the incoming params from the first predecessor
   processed. Only the first occurrence of a param passes its location down (`inherit`), so an arg fed by a variable
   already passed to an earlier arg (`BR.GO f_1(x0, x0)`) gets a fresh one. Inherited args are assigned before fresh
   ones, so `alloc()` never takes a register that a later arg inherits. A variable that is never used after its definition gets no allocation, and codegen skips
   instructions whose destination has none.
6. **Code generation** (`code-gen/codegen.ts`, `CodeGen implements ICodeGen`): walks the SSA and emits assembly text.

### Code-gen conventions (must stay consistent with each other)

- Allocatable registers: `r1`–`r4` (`registerCount = 4`). `r0` is scratch for immediates and address math.
  `lr` is a second scratch (it is saved by the prologue): cycle temp in parallel moves, memory-to-memory move
  temp, and spilled branch conditions. **Never keep a value in `r0` across a pseudo that takes a symbol or a large
  literal** (`bez reg, label`, `ldw reg, sym`, …): those expand through `at` = `r0`.
- Spilled operands are loaded by `withRegs`, which borrows a free `r1`–`r4` with `push`/`pop` around the
  instruction.
- **Return value** goes in `r1`. Functions return through a `<fn>_ret` label.
- **Frame:** the prologue is `push lr; push sr; mov sr, sp; sub sp, <stackSize>; sub sr, 2`. A stack-allocated
  variable at `stackPos p` lives at address `sr - p`. The epilogue restores `sp`, `sr` and `lr`, then does
  `bnz r7, lr`. `stackSize = spillSize + 2 * arrayWords`. Stack arrays sit below the spill slots (so they never
  overlap the stack-argument slots), and element 0 is the lowest address.
- **Calls:** the caller saves `r1`–`r4` (skipping the destination register, all four if the result is unused),
  places arguments, sets
  `ldi lr, <post_call_label>`, jumps, then moves `r1` into the destination. Arguments allocated to registers are
  passed in those registers. Arguments allocated to the stack are written *below* the caller's `sp`, at
  `sp - (p + 6)`, which is exactly where the callee's `sr - p` will point after its prologue (6 = pushed
  `lr` + pushed `sr` + the `sub sr, 2`).
- **Argument passing** (block args and call args) goes through one `parallelMove` over `Location`s: `reg`,
  `frame` (`sr - p`) and `out` (outgoing stack arg, `sp - (p + 6)`). It orders moves so no source is overwritten,
  breaks cycles through `lr`, and loads constants last.
- **Data section:** after all functions, codegen emits one data line per global (`__g_<name> w0 w1 …`; a `char` array
  is packed 2 bytes per word, high byte first) and one per string literal, numbered by codegen as it meets them
  (`__s_<n> …`: the bytes and their ending 0, packed the same way). The heap starts at `$end`, which the assembler
  defines after everything it assembled, including the routines it appended.
- `*` and `/` are emitted as the `mul`/`div` pseudos, which overwrite `sr`, so codegen wraps them in `push sr`/`pop sr`.
  The assembler appends the `mulsi3`/`divsi3`/`udivmodsi4` routines they call.
- Program entry: the code starts with a jump to `main_0`. `main`'s epilogue only runs `hcf`: **the value returned from
  `main` is not printed or kept anywhere**, and `main` may end without a return. Programs show results with the stdlib
  (`printf("%d", x)`), and tests observe what they print.
- `CodeGen.generate` `console.log`s the SSA before and after optimizing and after allocation for debugging. Tests suppress the output
  through `mocha-suppress-logs`.

### Language support status

Compiled end-to-end today:
- types `int`, `char` and pointers (`int*`, `char*`, `char**`...). A `char` takes 1 byte in arrays, strings and behind a
  `char*`; everything else is a 2-byte word. Types are never checked: any value can go anywhere
- number literals in decimal, `0x1F`, `0o17` and `0b101` (the same forms as the assembler), character literals `'a'`
  (with `\n`, `\t`, `\r`, `\0`, `\'`, `\\`...), which are just their character code, and `true`/`false` (1 and 0)
- functions with any number of params (register- or stack-passed), recursion. A call may pass fewer arguments than
  the function has params: the missing trailing ones are 0. More arguments throw `Wrong args count`.
- `if`/`else`, `while`, `return`; any int works as a condition (`while (p) …`)
- operators, with C precedence: `* /`, `+ -`, `< >` (signed), `== !=`, `&&`, `||` (comparisons and logic give 1 or
  0, and both sides of `&&`/`||` always run), unary `-` and `*`, `++`/`--` before or after, `= += -= *= /=`
- local arrays: `int a[10];`, `char s[4] = ['h', 'i', 0];`, `int a[] = [1, 2, 3];`. Elements without an initializer are
  **not** zeroed.
- multi-dimensional arrays, local or global: `int m[5][5];`, `int m[][2] = [[1, 2], [3, 4]];`, `char names[3][8];`.
  `m[i][j]` reads and writes an element, `m[i]` is a pointer to row `i`. Only the first size can be left out. There is
  no `int m[][5]` parameter: pass `m[0]` (an `int*`) and index it by hand
- indexing `x[i]`, `*p`, assignment through them, and pointer arithmetic; negative indexes work (`p[-1]`)
- globals: `int g = 5;`, `int t[4] = [1, -2];`, `char s[4] = ['a'];` (zero-filled). Initializers must be constants.
- strings: `"..."` is a `char*` to its bytes and an ending 0, so `s[i]` reads one character
- stdlib (`#include <stdlib>`, source in `src/compiler/stdlib/prelude.ts`, written in viking-lang):
  - `malloc(nWords)` returns a pointer, or 0 when the heap (capped below `0x8000`) is exhausted
  - `free(p)` (`free(0)` is a no-op)
  - first-fit free list with splitting and no coalescing. `p[-1]` holds the block size in words
  - `print(s)` and `println(s)` write a string (`println` adds `\n`)
  - `printf(format, a, b, c, d)`: `%d` writes the next argument as a number, `%c` as a character, `%s` as a string,
    `%%` writes `%`
  - strings: `strlen(s)`, `strcmp(a, b)` (0 when equal, the difference of the first different characters otherwise),
    `strcpy(dest, src)` and `strcat(dest, src)` (return `dest`), `strchr(s, c)` (address or 0), `strdup(s)` (`malloc` copy
    or 0)
  - canvas: `setresolution(w, h)` (1 to 256, starts at 16 x 16), `setcolor(gray)` (0 black to 255 white),
    `setpixel(x, y)`, `clearcanvas()`
  - reserved names when included: `malloc`, `free`, `print`, `println`, `printf`, `strlen`, `strcmp`, `strcpy`, `strcat`,
    `strchr`, `strdup`, `setresolution`, `setcolor`, `setpixel`, `clearcanvas`, `heapfree`, `heaptop`
- console output: `consolewritei[0] = n` and `consolewritec[0] = c` write to the console ports

Not implemented yet (these throw):
- array literals outside initializers, `&x`, `%`, `<=`/`>=`, `!`, `break`/`continue`
- non-constant global initializers (so no global `char* s = "...";`)
- `printn` in `src/compiler/README.md` does not exist. Use `printf("%d", n)`.

Identifiers cannot contain `_` (lexer `ID` rule). The compiler relies on that: temporaries (`_T`) and labels
(`__g_*`, `__s_*`) can never clash with user names.

## Testing workflow

- Add compiler programs as fixtures in `tests/fixtures/c-programs/cProgramN.ts` (a function returning the source
  string). Register them in `tests/integration/compiler/programs.test.ts` with the expected
  `{ numbers: [<printed numbers>], chars: [<printed chars>] }`. The fixtures include the stdlib and end `main` with
  `printf("%d", result)`. `compileAndRun` runs the real assembler and simulator, so this
  is the main end-to-end check for codegen changes.
- To debug a program, put it in `src/entry.ts` and run `npm start`. The playground prints the SSA, the allocated
  SSA, the generated asm and the simulation output.
- The assembler tests compare against hex produced by the official Viking assembler. Treat those expected strings as
  ground truth; don't update them to match new output.
- All tests should pass (189 today), and `npx tsc --noEmit` should be clean, before you finish a change. Programs that use
  `malloc`/`free` must start with `#include <stdlib>`.

## Operations

The reference is the *Viking CPU - Manual de referência v0.5*. Every operation in it is implemented.

- Only `add`, `adc`, `sub`, `sbc`, `lsr`, `asr` and `ror` produce a carry; every other instruction clears it.
  `sub`/`sbc` use it as a borrow. A pseudo operation that loads an address between `add` and `adc` loses the carry.
- Immediates are sign-extended except in `and`, `or` and `ldc`. The assembler loads one that doesn't fit into `at`.
- Relative branches count from the next instruction: `bez r1, 4` skips two instructions.
- Most pseudo operations are a table of assembly lines in `assembler/pseudos/synthesized.ts`; their names are listed in
  `operationsManager.ts`. Return addresses (`jal`, `jalr`, `mul`...) use the symbol `$return`, resolved by the assembler
  to the address after the expansion's `bnz`.
- `beq`, `blt`... overwrite their first operand (`bgt`, `ble`, `bgtu`, `bleu` the second) and `at`. The multiple
  shifts zero the count. `mul`, `div` and `rem` overwrite `at` and `sr`.
- The routines in `routines.ts` are appended to the end of the program when it references them without defining them,
  so nothing may use the memory after the program's last line as free space. The assembler then defines the symbol `$end`
  (shown in every symbol table) as the address after everything, routines included; the compiler's heap starts there.
- `modsi3` and `udivmodsi4` differ from the manual, whose listings return the quotient for non-zero remainders and the
  wrong sign for negative divisors. The remainder takes the sign of the dividend.
- The manual draws `bez`/`bnz` type R with `Op2 = 11`, but the official assembler emits `00`, and so do we.

## Gotchas

- **Never optimize in the SSA lowering.** `ssa.ts` must translate each operation directly, the same way every time. A
  past mistake: the address math had `if`s that folded constant indexes (`a[0][1]` became `a0 + 2`), skipped the add for
  index 0, skipped the multiply for `char`, wrote `* 2` as `x + x`, and only divided `p - q` for word pointers. Each
  looked small, but together they made the lowering hard to follow and the SSA output different for the same operation.
  They were removed: an index is always `index * size` plus an add. Any optimization (constant folding, shifts instead
  of `mul`, removing repeated work) goes in a pass in `optimizer/`.
- `Compiler.compile` throws `CompilerSyntaxError` (`issues: { line, column, message }[]`) on any lexer or parser error.
  Lines are relative to the user program, not to the prepended libraries.
- `Simulation.run()` yields to the event loop about every 16 ms even with a step interval of 0. Keep it that way: without
  it an infinite loop freezes the browser tab and can never be stopped.
- Instruction encoding and simulator behaviour live together in each `common/operations/basic/*.ts` class. Adding
  an op means implementing it there and registering it in `operationsManager.ts`. A new pseudo needs its
  name in the `pseudoOps` list of that same file **and** its expansion in `assembler/pseudos/synthesized.ts`.
- `push`/`pop` are pseudos (`sub sp, 2; stw r, sp` and the reverse). They move `sp`, which matters for the
  stack-argument trick above.
- `LinearScan` instances keep state (`processedSsaBlocks`, `busyStackPositions`). Use a fresh instance for each
  compilation.
- Some legacy comments in the simulator and IO devices are in Portuguese.
