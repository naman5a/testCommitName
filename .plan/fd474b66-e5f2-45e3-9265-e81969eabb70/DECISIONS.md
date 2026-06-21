# Locked Decisions for Story fd474b66-e5f2-45e3-9265-e81969eabb70

## Implementation Approach
## Implementation Approach

### Architecture: Subcommand-only CLI with clean domain/IO separation

**Subcommand mapping (Commander.js):**
- `calc add <a> <b>` → addition
- `calc subtract <a> <b>` → subtraction
- `calc multiply <a> <b>` → multiplication
- `calc divide <a> <b>` → division
- `calc --help` → auto-generated help text
- `calc --version` → package version

### Module structure

```
project/
├── package.json              # name: "calc", bin: { calc: "./dist/index.js" }
├── tsconfig.json             # strict mode, ESM, target ES2022
├── vitest.config.ts          # zero-config ESM vitest
├── src/
│   ├── index.ts              # Entry point — Commander.js program + action handlers
│   └── calculator.ts         # Pure domain logic: add, subtract, multiply, divide
└── tests/
    ├── calculator.test.ts    # Unit tests for all 4 arithmetic functions
    └── cli.test.ts           # Integration tests via child_process.exec / program import
```

### Key technical decisions

1. **Domain logic (calculator.ts):** Four exported pure functions: `add(a: number, b: number): number`, `subtract(a, b)`, `multiply(a, b)`, `divide(a, b)`. Division checks `b === 0` and throws an `Error` with a clear message. No I/O dependencies — testable in isolation.

2. **CLI layer (index.ts):** Commander.js program with `.command()` for each operation. Each action handler:
   - Parses string args to `Number()` and validates `isFinite()`
   - Calls the domain function
   - Formats result with picocolors (green) and prints to stdout
   - Exits 0 on success
   - Catches errors → prints red error message to stderr, exits 1

3. **Exit codes:** 0 = success, 1 = any error (invalid input, division by zero, missing args, unknown command). Commander.js handles unknown commands automatically.

4. **Build/dev:** `tsx src/index.ts` for development. `tsc` for type checking. No bundler needed — the CLI uses tsx or compiled JS directly.

5. **npm link:** Package exposes `bin.calc` → `dist/index.js`. `npm link` makes `calc` available globally for local testing.

6. **AC #5 (repeat calculations):** Satisfied by shell history — each `calc` invocation is a new process. Use `↑` to recall and edit previous commands. No persistent process needed.

7. **package.json scripts:**
   - `"test": "vitest run"` — run all tests
   - `"test:watch": "vitest"` — watch mode
   - `"typecheck": "tsc --noEmit"` — TypeScript validation
   - `"dev": "tsx src/index.ts"` — run directly
Artifacts: `artifacts/terminal_output_mockup___successful_operations__errors__help_text__and_repeat_fl.html`

## Validation
## Validation Strategy

### Input Validation Rules

All validation happens at the CLI layer (index.ts) before calling domain functions. Domain functions receive clean `number` inputs.

| Error Case | Detection | Behavior |
|---|---|---|
| **Division by zero** | `divide()` checks `b === 0` and throws `Error` | Red error to stderr: `"Error: Division by zero is not allowed."` → exit 1 |
| **Non-numeric input** | `isFinite(Number(arg))` check after parsing | Red error to stderr: `"Error: Invalid number: \"banana\" is not a valid number."` → exit 1 |
| **Missing arguments** | Handled by Commander.js `.requiredOption()` or argument count check | Commander prints usage hint automatically → exit 1 |
| **Unknown command** | Handled by Commander.js automatically | Commander prints error + suggests `--help` → exit 1 |
| **No command** | Commander.js shows help when no subcommand given | Prints help text → exit 0 (standard CLI behavior) |

### Error message format

- All errors printed to **stderr** via `process.stderr.write()` or `console.error()`
- Prefixed with `"Error: "` for consistency
- Colored **red** using picocolors (`pc.red(message)`)
- Domain function errors (division by zero) bubble up through a try/catch in the action handler
- Parser errors (NaN, missing args) caught before calling domain functions

### Success output format

- Printed to **stdout** via `console.log()`
- Colored **green** using picocolors (`pc.green(result)`)
- Format: `"<a> <operator-symbol> <b> = <result>"` — e.g., `"5 + 3 = 8"`
- Operator symbols: `+` `-` `×` `÷`
- Floating-point results displayed as-is (e.g., `5.25`), no precision truncation

### Exit code mapping

| Code | Meaning | Trigger |
|---|---|---|
| `0` | Success | Valid calculation completed and printed |
| `1` | Error | Any error: division by zero, NaN input, missing args, unknown command |

### Edge cases covered

- **Negative numbers**: Passed correctly via CLI arg parsing (e.g., `calc add -3 7`)
- **Zero**: Valid operand for add/subtract/multiply; throws only for divide
- **Floating-point**: `Number()` handles decimal strings (e.g., `"3.14"`, `"0.1"`)
- **Very large numbers**: JavaScript `Number` handles up to `Number.MAX_VALUE`; `Infinity` is not treated as an error (consistent with IEEE 754)
- **NaN from domain**: Not possible since domain receives validated numbers; caught at boundary if it occurs
