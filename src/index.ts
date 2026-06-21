#!/usr/bin/env node
import { Command } from "commander";
import pc from "picocolors";
import { add, subtract, multiply, divide } from "./calculator.js";

const program = new Command();

program
  .name("calc")
  .description("A simple CLI calculator for basic arithmetic.")
  .version("0.1.0");

/**
 * Create a reusable action handler for an arithmetic subcommand.
 */
function createAction(
  symbol: string,
  fn: (a: number, b: number) => number,
) {
  return (rawA: string, rawB: string) => {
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
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      process.stderr.write(pc.red(`Error: ${message}\n`));
      process.exit(1);
    }
  };
}

program
  .command("add <a> <b>")
  .description("Add two numbers")
  .allowUnknownOption()
  .action(createAction("+", add));

program
  .command("subtract <a> <b>")
  .description("Subtract two numbers")
  .allowUnknownOption()
  .action(createAction("-", subtract));

program
  .command("multiply <a> <b>")
  .description("Multiply two numbers")
  .allowUnknownOption()
  .action(createAction("×", multiply));

program
  .command("divide <a> <b>")
  .description("Divide two numbers")
  .allowUnknownOption()
  .action(createAction("÷", divide));

// Show help and exit 0 when no arguments are supplied (standard CLI behaviour).
if (process.argv.slice(2).length === 0) {
  program.outputHelp();
  process.exit(0);
}

program.parse();
