# Validation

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
