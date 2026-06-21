# Validation

**Invalid command error message — explicit valid commands list.**

Currently, the subcommand mode prints:
```
Error: unknown command 'modulo'
See 'calc --help' for available commands.
```

**New error message format:**
```
Error: unknown command 'modulo'. Valid commands: add, subtract, multiply, divide.
```

**Implementation detail:** In `handleSubcommand()`, when `command && !COMMANDS.has(command)`, replace the two-line stderr output with a single line that dynamically lists all entries in `COMMANDS`.

**All other validation remains unchanged** from the P0 story's locked decisions:

| Error Case | Behavior |
|---|---|
| Unknown command | `Error: unknown command 'X'. Valid commands: add, subtract, multiply, divide.` → stderr, exit 1 |
| Division by zero | `Error: Division by zero is not allowed.` → stderr, exit 1 |
| Non-numeric input | `Error: Invalid number: "X" is not a valid number.` → stderr, exit 1 |
| Missing arguments | `Error: Missing required argument <a> or <b>.` → stderr, exit 1 |

**Exit codes:** 0 for success, 1 for all errors. **Colors:** errors in red (`pc.red()`), results in green (`pc.green()`), both via picocolors.
