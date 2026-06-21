import { describe, it, expect } from "vitest";
import { execFile, spawn, ChildProcess } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import path from "node:path";

const execFileAsync = promisify(execFile);

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

type CliResult = {
  stdout: string;
  stderr: string;
  exitCode: number | null;
};

async function runCalc(cmd: string, ...args: string[]): Promise<CliResult> {
  try {
    const { stdout, stderr } = await execFileAsync(
      "npx",
      ["tsx", "src/index.ts", cmd, ...args],
      { cwd: ROOT, timeout: 10_000 },
    );
    return { stdout, stderr, exitCode: 0 };
  } catch (err: any) {
    return {
      stdout: err.stdout ?? "",
      stderr: err.stderr ?? "",
      exitCode: err.code ?? 1,
    };
  }
}

async function runCalcRaw(...args: string[]): Promise<CliResult> {
  try {
    const { stdout, stderr } = await execFileAsync(
      "npx",
      ["tsx", "src/index.ts", ...args],
      { cwd: ROOT, timeout: 10_000 },
    );
    return { stdout, stderr, exitCode: 0 };
  } catch (err: any) {
    return {
      stdout: err.stdout ?? "",
      stderr: err.stderr ?? "",
      exitCode: err.code ?? 1,
    };
  }
}

/**
 * Run the REPL by piping input lines via spawn.
 * Returns stdout, stderr, and exit code.
 * Writes each line to stdin with a small inter-line delay to let readline
 * register each prompt callback.
 */
function runRepl(inputLines: string[]): Promise<CliResult> {
  return new Promise((resolve, reject) => {
    const child: ChildProcess = spawn("npx", ["tsx", "src/index.ts"], {
      cwd: ROOT,
      stdio: ["pipe", "pipe", "pipe"],
      timeout: 15_000,
    });

    let stdout = "";
    let stderr = "";

    child.stdout!.on("data", (d: Buffer) => {
      stdout += d.toString();
    });
    child.stderr!.on("data", (d: Buffer) => {
      stderr += d.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      resolve({ stdout, stderr, exitCode: code });
    });

    // Write lines with a small delay between each to match readline pacing
    let i = 0;
    const writeNext = () => {
      if (i >= inputLines.length) {
        child.stdin!.end();
        return;
      }
      child.stdin!.write(inputLines[i] + "\n", () => {
        i++;
        setTimeout(writeNext, 50);
      });
    };
    writeNext();
  });
}

// ── Subcommand mode: successful operations ─────────────────────────

describe("CLI — successful operations (subcommand mode)", () => {
  it("add: prints result on stdout and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalc("add", "5", "3");
    expect(stdout.trim()).toBe("5 + 3 = 8");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("subtract: prints result on stdout and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalc("subtract", "10", "4.5");
    expect(stdout.trim()).toBe("10 - 4.5 = 5.5");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("multiply: prints result with × symbol and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalc("multiply", "-3", "7");
    expect(stdout.trim()).toBe("-3 × 7 = -21");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("divide: prints result with ÷ symbol and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalc("divide", "42", "8");
    expect(stdout.trim()).toBe("42 ÷ 8 = 5.25");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });
});

// ── Subcommand mode: error cases ───────────────────────────────────

describe("CLI — error cases (subcommand mode)", () => {
  it("division by zero: error on stderr, exit 1", async () => {
    const { stdout, stderr, exitCode } = await runCalc("divide", "10", "0");
    expect(stdout.trim()).toBe("");
    expect(stderr.trim()).toContain("Error: Division by zero is not allowed.");
    expect(exitCode).toBe(1);
  });

  it("non-numeric second operand: error on stderr, exit 1", async () => {
    const { stdout, stderr, exitCode } = await runCalc("add", "5", "banana");
    expect(stdout.trim()).toBe("");
    expect(stderr.trim()).toContain(
      'Error: Invalid number: "banana" is not a valid number.',
    );
    expect(exitCode).toBe(1);
  });

  it("non-numeric first operand: error on stderr, exit 1", async () => {
    const { stdout, stderr, exitCode } = await runCalc("subtract", "foo", "3");
    expect(stdout.trim()).toBe("");
    expect(stderr.trim()).toContain(
      'Error: Invalid number: "foo" is not a valid number.',
    );
    expect(exitCode).toBe(1);
  });

  it("missing second argument: error on stderr, exit 1", async () => {
    const { stdout, stderr, exitCode } = await runCalc("multiply", "5");
    expect(stdout.trim()).toBe("");
    expect(stderr.trim()).toContain("Error: Missing required argument <b>.");
    expect(exitCode).toBe(1);
  });

  it("unknown command: error on stderr, exit 1", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("modulo", "5", "3");
    expect(stdout.trim()).toBe("");
    expect(stderr.trim()).toContain("Error: unknown command 'modulo'");
    expect(exitCode).toBe(1);
  });
});

// ── Subcommand mode: help & version ────────────────────────────────

describe("CLI — help and version (subcommand mode)", () => {
  it("--help prints usage with all commands listed, exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("--help");
    expect(stdout).toContain("Usage: calc");
    expect(stdout).toContain("add <a> <b>");
    expect(stdout).toContain("subtract <a> <b>");
    expect(stdout).toContain("multiply <a> <b>");
    expect(stdout).toContain("divide <a> <b>");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("-h prints usage with all commands listed, exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("-h");
    expect(stdout).toContain("Usage: calc");
    expect(stdout).toContain("add <a> <b>");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("--version prints version number and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("--version");
    expect(stdout.trim()).toBe("0.1.0");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("-V prints version number and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("-V");
    expect(stdout.trim()).toBe("0.1.0");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("help add: prints add-specific help and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("help", "add");
    expect(stdout).toContain("calc add");
    expect(stdout).toContain("Add two numbers");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });

  it("help unknown: prints generic help and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw("help", "nonexistent");
    expect(stdout).toContain("Usage: calc");
    expect(stderr).toBe("");
    expect(exitCode).toBe(0);
  });
});

// ── REPL mode: AC #1–#5 ────────────────────────────────────────────

describe("CLI — REPL interactive mode", () => {
  it("launches REPL menu when run with no arguments", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["5"]);
    expect(stdout).toContain("=== Calculator ===");
    expect(stdout).toContain("1. Add");
    expect(stdout).toContain("2. Subtract");
    expect(stdout).toContain("3. Multiply");
    expect(stdout).toContain("4. Divide");
    expect(stdout).toContain("5. Exit");
    expect(stdout).toContain("Choose an operation (1-5):");
    expect(stdout).toContain("Goodbye!");
    expect(exitCode).toBe(0);
  });

  it("AC #1: choose '1' for Add, enter two numbers, sum displayed, prompted again", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["1", "5", "3", "5"]);
    // Menu displayed
    expect(stdout).toContain("=== Calculator ===");
    // Sum displayed
    expect(stdout).toContain("5 + 3 = 8");
    // Prompted for another operation (second "Choose" appears)
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2); // at least twice: initial + after result
    expect(exitCode).toBe(0);
  });

  it("AC #2: choose '2' for Subtract, difference displayed, re-prompted", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["2", "10", "4.5", "5"]);
    expect(stdout).toContain("10 - 4.5 = 5.5");
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2);
    expect(exitCode).toBe(0);
  });

  it("AC #3: choose '3' for Multiply, product displayed, re-prompted", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["3", "-3", "7", "5"]);
    expect(stdout).toContain("-3 × 7 = -21");
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2);
    expect(exitCode).toBe(0);
  });

  it("AC #4: choose '4' for Divide, quotient displayed, re-prompted", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["4", "42", "8", "5"]);
    expect(stdout).toContain("42 ÷ 8 = 5.25");
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2);
    expect(exitCode).toBe(0);
  });

  it("AC #5: multiple operations in one session without restarting", async () => {
    const { stdout, stderr, exitCode } = await runRepl([
      "1", "5", "3",   // add
      "2", "10", "4",  // subtract
      "3", "6", "7",   // multiply
      "4", "42", "8",  // divide
      "5",              // exit
    ]);
    expect(stdout).toContain("5 + 3 = 8");
    expect(stdout).toContain("10 - 4 = 6");
    expect(stdout).toContain("6 × 7 = 42");
    expect(stdout).toContain("42 ÷ 8 = 5.25");
    // "Choose an operation" should appear 5 times (initial + after each of 4 results)
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBe(5);
    expect(exitCode).toBe(0);
  });

  it("REPL: division by zero shows error and re-prompts (does not exit)", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["4", "10", "0", "5"]);
    expect(stdout).toContain("Error: Division by zero is not allowed.");
    // Should still show the menu again after the error
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2);
    expect(exitCode).toBe(0);
  });

  it("REPL: invalid number shows error and re-prompts", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["1", "five", "3", "5"]);
    expect(stdout).toContain("Error: Invalid number:");
    // Should re-prompt after error
    const chooseMatches = stdout.match(/Choose an operation/g);
    expect(chooseMatches).not.toBeNull();
    expect(chooseMatches!.length).toBeGreaterThanOrEqual(2);
    expect(exitCode).toBe(0);
  });

  it("REPL: invalid menu choice shows warning and re-prompts", async () => {
    const { stdout, stderr, exitCode } = await runRepl(["9", "1", "5", "3", "5"]);
    expect(stdout).toContain("Invalid choice");
    // Should ask for choice again after invalid input
    expect(stdout).toContain("5 + 3 = 8");
    expect(exitCode).toBe(0);
  });

  it("REPL: exits on 'exit' or 'quit' text input", async () => {
    const { stdout, exitCode } = await runRepl(["exit"]);
    expect(stdout).toContain("Goodbye!");
    expect(exitCode).toBe(0);
  });
});
