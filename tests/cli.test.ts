import { describe, it, expect } from "vitest";
import { execFile } from "node:child_process";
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

// ── Successful operations ──────────────────────────────────────────

describe("CLI — successful operations", () => {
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

// ── Error cases ────────────────────────────────────────────────────

describe("CLI — error cases", () => {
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

// ── Help & version ─────────────────────────────────────────────────

describe("CLI — help and version", () => {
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

  it("no arguments: prints help and exits 0", async () => {
    const { stdout, stderr, exitCode } = await runCalcRaw();
    expect(stdout).toContain("Usage: calc");
    expect(stdout).toContain("add <a> <b>");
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
