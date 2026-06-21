/**
 * Pure domain logic for basic arithmetic operations.
 * All functions are pure: no I/O, no side effects, no process.exit.
 * Division by zero throws an Error.
 */

export function add(a: number, b: number): number {
  return a + b;
}

export function subtract(a: number, b: number): number {
  return a - b;
}

export function multiply(a: number, b: number): number {
  return a * b;
}

export function divide(a: number, b: number): number {
  if (b === 0) {
    throw new Error("Division by zero is not allowed.");
  }
  return a / b;
}
