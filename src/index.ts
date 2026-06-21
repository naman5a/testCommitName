#!/usr/bin/env node
import { Command } from "commander";
import pc from "picocolors";
import { add, subtract, multiply, divide } from "./calculator.js";

const program = new Command();

program
  .name("calc")
  .description("A simple CLI calculator for basic arithmetic.")
  .version("0.1.0")
  .helpOption("-h, --help", "display help for command");

// Register commands purely for help text generation.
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

// ── Manual argv dispatch (Commander.js doesn't handle negative-number args) ──
const args = process.argv.slice(2);

// --help / -h anywhere → show full help
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  program.outputHelp();
  process.exit(0);
}

// --version / -V → show version
if (args.includes("--version") || args.includes("-V")) {
  console.log("0.1.0");
  process.exit(0);
}

const [command, rawA, rawB] = args;

// Commander.js auto-generates a "help [command]" subcommand.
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

const [symbol, fn] = OPS[command];

try {
  const numA = Number(rawA);
  const numB = Number(rawB);

  if (!isFinite(numA)) {
    throw new Error(`Invalid number: "${rawA}" is not a valid number.`);
  }
  if (!isFinite(numB)) {
    throw new Error(`Invalid number: "${rawB}" is not a valid number.`);
  }

  const result = fn(numA, numB);
  console.log(pc.green(`${rawA} ${symbol} ${rawB} = ${result}`));
  process.exit(0);
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(pc.red(`Error: ${message}\n`));
  process.exit(1);
}
