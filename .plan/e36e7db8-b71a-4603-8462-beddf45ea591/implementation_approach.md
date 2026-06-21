# Implementation Approach

**Remove REPL mode — keep subcommand-only CLI.**

The existing `src/index.ts` includes both a subcommand mode AND an interactive REPL mode (readline-based menu loop). The locked architectural decision specifies "subcommand-based" and "argument-based rather than interactive menu." The REPL violates that decision.

**Changes to `src/index.ts`:**
1. Remove the `startRepl()` function entirely
2. Remove the `node:readline` import
3. Remove the `MENU` constant
4. Update the entry point: when `args.length === 0`, show help text (Commander default) and/or list valid commands, then exit — instead of launching the REPL
5. The `handleSubcommand()` function remains with a refined error message (see Validation decision)

**Changes to `tests/cli.test.ts`:**
1. Remove the `runRepl()` helper function
2. Remove all REPL-mode test cases (the "CLI — REPL interactive mode" describe block)
3. Keep all subcommand-mode tests (successful ops, error cases, help/version)

**Calculus for AC interpretation:**
The story's acceptance criteria references an "operation-selection prompt" — in subcommand mode this is the shell prompt itself. Invalid input = typing an unknown command (e.g., `calc foo 5 3`). The error message lists valid commands and the user is immediately back at the shell prompt to try again.

**No changes to `src/calculator.ts`** — domain logic is unaffected.
