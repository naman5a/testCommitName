#!/usr/bin/env node
import { createRequire } from "node:module";
import { Command } from "commander";
import pc from "picocolors";
import * as readline from "node:readline";
import { add, subtract, multiply, divide } from "./calculator.js";

const require = createRequire(import.meta.url);
const pkg = require("../package.json") as { version: string };

// ── Commander setup (for help text, version, and `help <cmd>`) ──────
const program = new Command();

program
  .name("calc")
  .description("A simple CLI calculator for basic arithmetic.")
  .version(pkg.version);

program.command("add <a> <b>").description("Add two numbers");
program.command("subtract <a> <b>").description("Subtract two numbers");
program.command("multiply <a> <b>").description("Multiply two numbers");
program.command("divide <a> <b>").description("Divide two numbers");

/** Valid subcommand names */
const COMMANDS = new Set(["add", "subtract", "multiply", "divide"]);

/** Map of command name → [operator symbol, domain function] */
const OPS: Record<string, [string, (a: number, b: number) => number]> = {
  add: ["+", add],
  subtract: ["-", subtract],
  multiply: ["×", multiply],
  divide: ["÷", divide],
};

// ── Shared helper: parse input, call domain logic, return result ────
function compute(
  cmd: string,
  rawA: string,
  rawB: string,
): [string, string] | ["", never] {
  const numA = Number(rawA);
  const numB = Number(rawB);

  if (!isFinite(numA)) {
    throw new Error(`Invalid number: "${rawA}" is not a valid number.`);
  }
  if (!isFinite(numB)) {
    throw new Error(`Invalid number: "${rawB}" is not a valid number.`);
  }

  const [symbol, fn] = OPS[cmd];
  const result = fn(numA, numB);
  return [`${rawA} ${symbol} ${rawB} = ${result}`, undefined as never];
}

// ── Interactive REPL mode ──────────────────────────────────────────

const MENU = `
  ${pc.cyan("=== Calculator ===")}
  1. Add
  2. Subtract
  3. Multiply
  4. Divide
  5. Exit
`;

function startRepl(): void {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  console.log(pc.cyan("=== Calculator ==="));
  console.log("1. Add");
  console.log("2. Subtract");
  console.log("3. Multiply");
  console.log("4. Divide");
  console.log("5. Exit");
  console.log("");

  function askChoice(): void {
    rl.question("Choose an operation (1-5): ", (choice) => {
      const trimmed = choice.trim();

      if (trimmed === "5" || trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
        console.log(pc.cyan("Goodbye!"));
        rl.close();
        process.exit(0);
      }

      const cmdMap: Record<string, string> = {
        "1": "add",
        "2": "subtract",
        "3": "multiply",
        "4": "divide",
      };

      const cmd = cmdMap[trimmed];
      if (!cmd) {
        console.log(pc.yellow(`Invalid choice "${trimmed}". Please enter a number from 1 to 5.`));
        console.log("");
        askChoice();
        return;
      }

      // Ask for the two numbers
      rl.question("Enter first number: ", (firstRaw) => {
        rl.question("Enter second number: ", (secondRaw) => {
          try {
            const [output] = compute(cmd, firstRaw.trim(), secondRaw.trim());
            console.log(pc.green(output));
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.log(pc.red(`Error: ${message}`));
          }
          console.log("");
          askChoice();
        });
      });
    });
  }

  askChoice();
}

// ── Subcommand dispatch ────────────────────────────────────────────

function handleSubcommand(args: string[]): void {
  // --help / -h anywhere → show full help
  if (args.includes("--help") || args.includes("-h")) {
    program.outputHelp();
    process.exit(0);
  }

  // --version / -V → show version
  if (args.includes("--version") || args.includes("-V")) {
    console.log(pkg.version);
    process.exit(0);
  }

  const [command, rawA, rawB] = args;

  if (command === "help") {
    if (rawA && COMMANDS.has(rawA)) {
      console.log(
        `Usage: calc ${rawA} <a> <b>\n\n${program.commands.find((c) => c.name() === rawA)?.description() ?? ""}\n`,
      );
    } else {
      program.outputHelp();
    }
    process.exit(0);
  }

  if (!command || !COMMANDS.has(command)) {
    if (command && !COMMANDS.has(command)) {
      process.stderr.write(pc.red(`Error: unknown command '${command}'\n`));
      process.stderr.write(pc.red("See 'calc --help' for available commands.\n"));
      process.exit(1);
    }
    // Shouldn't get here (no args case handled by main), but safety net:
    program.outputHelp();
    process.exit(0);
  }

  if (rawA === undefined || rawB === undefined) {
    process.stderr.write(
      pc.red(
        `Error: Missing required argument ${rawA === undefined ? "<a>" : "<b>"}.\n`,
      ),
    );
    process.exit(1);
  }

  try {
    const [output] = compute(command, rawA, rawB);
    console.log(pc.green(output));
    process.exit(0);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(pc.red(`Error: ${message}\n`));
    process.exit(1);
  }
}

// ── Entry point ────────────────────────────────────────────────────

const args = process.argv.slice(2);

if (args.length === 0) {
  startRepl();
} else {
  handleSubcommand(args);
}
