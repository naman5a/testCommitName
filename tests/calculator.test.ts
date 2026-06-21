import { describe, it, expect } from "vitest";
import { add, subtract, multiply, divide } from "../src/calculator.js";

// ── add ────────────────────────────────────────────────────────────

describe("add", () => {
  it("returns the sum of two positive integers", () => {
    expect(add(5, 3)).toBe(8);
  });

  it("returns the sum of two negative integers", () => {
    expect(add(-5, -3)).toBe(-8);
  });

  it("returns the sum when one operand is negative", () => {
    expect(add(-3, 7)).toBe(4);
    expect(add(3, -7)).toBe(-4);
  });

  it("returns the sum of two floating-point numbers", () => {
    expect(add(3.14, 2.86)).toBe(6);
  });

  it("returns the sum when one operand is zero", () => {
    expect(add(0, 5)).toBe(5);
    expect(add(5, 0)).toBe(5);
  });

  it("returns zero when both operands are zero", () => {
    expect(add(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(add(1e15, 2e15)).toBe(3e15);
  });
});

// ── subtract ───────────────────────────────────────────────────────

describe("subtract", () => {
  it("returns the difference of two positive integers", () => {
    expect(subtract(10, 4)).toBe(6);
  });

  it("returns the difference of two negative integers", () => {
    expect(subtract(-10, -4)).toBe(-6);
  });

  it("returns the difference when one operand is negative", () => {
    expect(subtract(10, -4)).toBe(14);
    expect(subtract(-10, 4)).toBe(-14);
  });

  it("returns the difference of two floating-point numbers", () => {
    expect(subtract(10, 4.5)).toBe(5.5);
  });

  it("returns the difference when one operand is zero", () => {
    expect(subtract(5, 0)).toBe(5);
    expect(subtract(0, 5)).toBe(-5);
  });

  it("returns zero when both operands are zero", () => {
    expect(subtract(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(subtract(1e15, 3e14)).toBe(7e14);
  });
});

// ── multiply ───────────────────────────────────────────────────────

describe("multiply", () => {
  it("returns the product of two positive integers", () => {
    expect(multiply(6, 7)).toBe(42);
  });

  it("returns the product of two negative integers", () => {
    expect(multiply(-6, -7)).toBe(42);
  });

  it("returns a negative product when one operand is negative", () => {
    expect(multiply(-3, 7)).toBe(-21);
    expect(multiply(3, -7)).toBe(-21);
  });

  it("returns the product of two floating-point numbers", () => {
    expect(multiply(2.5, 4)).toBe(10);
  });

  it("returns zero when one operand is zero", () => {
    expect(multiply(0, 99)).toBe(0);
    expect(multiply(99, 0)).toBe(0);
  });

  it("returns zero when both operands are zero", () => {
    expect(multiply(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(multiply(1e10, 2e10)).toBe(2e20);
  });
});

// ── divide ─────────────────────────────────────────────────────────

describe("divide", () => {
  it("returns the quotient of two positive integers", () => {
    expect(divide(42, 8)).toBe(5.25);
  });

  it("returns the quotient of two negative integers", () => {
    expect(divide(-42, -8)).toBe(5.25);
  });

  it("returns a negative quotient when one operand is negative", () => {
    expect(divide(-42, 8)).toBe(-5.25);
    expect(divide(42, -8)).toBe(-5.25);
  });

  it("returns the quotient of floating-point numbers", () => {
    expect(divide(3.5, 2)).toBe(1.75);
  });

  it("returns zero when the numerator is zero", () => {
    expect(divide(0, 5)).toBe(0);
  });

  it("throws when dividing by zero", () => {
    expect(() => divide(10, 0)).toThrow("Division by zero is not allowed.");
  });

  it("handles very large numbers", () => {
    expect(divide(1e20, 2e10)).toBe(5e9);
  });
});
