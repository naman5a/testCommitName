# Implementation Approach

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
