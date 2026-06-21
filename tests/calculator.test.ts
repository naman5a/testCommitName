import { describe, it, expect } from "vitest";
import { add, subtract, multiply, divide } from "../src/calculator";

describe("add", () => {
  it("adds two positive integers", () => {
    expect(add(5, 3)).toBe(8);
    expect(add(1, 1)).toBe(2);
    expect(add(0, 100)).toBe(100);
  });

  it("adds two negative numbers", () => {
    expect(add(-5, -3)).toBe(-8);
    expect(add(-1, -1)).toBe(-2);
  });

  it("adds positive and negative numbers", () => {
    expect(add(10, -3)).toBe(7);
    expect(add(-10, 3)).toBe(-7);
  });

  it("adds floating-point numbers", () => {
    expect(add(2.5, 3.5)).toBe(6);
    expect(add(0.1, 0.2)).toBeCloseTo(0.3, 10);
    expect(add(1.234, 5.678)).toBeCloseTo(6.912, 10);
  });

  it("adding zero returns the other number", () => {
    expect(add(0, 5)).toBe(5);
    expect(add(5, 0)).toBe(5);
    expect(add(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(add(1e308, 1e308)).toBe(Infinity);
    expect(add(Number.MAX_SAFE_INTEGER, 1)).toBe(9007199254740992);
  });
});

describe("subtract", () => {
  it("subtracts two positive integers", () => {
    expect(subtract(10, 4)).toBe(6);
    expect(subtract(5, 10)).toBe(-5);
    expect(subtract(100, 0)).toBe(100);
  });

  it("subtracts two negative numbers", () => {
    expect(subtract(-5, -3)).toBe(-2);
    expect(subtract(-10, -20)).toBe(10);
  });

  it("subtracts positive and negative numbers", () => {
    expect(subtract(10, -3)).toBe(13);
    expect(subtract(-5, 3)).toBe(-8);
  });

  it("subtracts floating-point numbers", () => {
    expect(subtract(5.5, 2.2)).toBeCloseTo(3.3, 10);
    expect(subtract(0.3, 0.1)).toBeCloseTo(0.2, 10);
    expect(subtract(1.567, 0.123)).toBeCloseTo(1.444, 10);
  });

  it("subtracting zero returns the same number", () => {
    expect(subtract(5, 0)).toBe(5);
    expect(subtract(0, 5)).toBe(-5);
    expect(subtract(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(subtract(-1e308, 1e308)).toBe(-Infinity);
    expect(subtract(Number.MIN_SAFE_INTEGER, 1)).toBe(-9007199254740992);
  });
});

describe("multiply", () => {
  it("multiplies two positive integers", () => {
    expect(multiply(6, 7)).toBe(42);
    expect(multiply(1, 100)).toBe(100);
    expect(multiply(0, 100)).toBe(0);
  });

  it("multiplies two negative numbers (product is positive)", () => {
    expect(multiply(-3, -7)).toBe(21);
    expect(multiply(-1, -1)).toBe(1);
  });

  it("multiplies positive and negative numbers (product is negative)", () => {
    expect(multiply(10, -3)).toBe(-30);
    expect(multiply(-5, 3)).toBe(-15);
  });

  it("multiplies floating-point numbers", () => {
    expect(multiply(2.5, 4)).toBe(10);
    expect(multiply(0.1, 0.2)).toBeCloseTo(0.02, 10);
    expect(multiply(1.5, 3.5)).toBeCloseTo(5.25, 10);
  });

  it("multiplying by zero returns zero", () => {
    expect(multiply(42, 0)).toBe(0);
    expect(multiply(0, 42)).toBe(0);
    expect(multiply(0, 0)).toBe(0);
  });

  it("handles very large numbers", () => {
    expect(multiply(1e200, 1e200)).toBe(Infinity);
    expect(multiply(Number.MAX_SAFE_INTEGER, 2)).toBe(18014398509481982);
  });
});

describe("divide", () => {
  it("divides two positive integers", () => {
    expect(divide(42, 8)).toBe(5.25);
    expect(divide(10, 2)).toBe(5);
    expect(divide(1, 4)).toBe(0.25);
  });

  it("divides two negative numbers (quotient is positive)", () => {
    expect(divide(-42, -8)).toBe(5.25);
    expect(divide(-10, -2)).toBe(5);
  });

  it("divides positive by negative (quotient is negative)", () => {
    expect(divide(10, -2)).toBe(-5);
    expect(divide(-42, 8)).toBe(-5.25);
  });

  it("divides floating-point numbers", () => {
    expect(divide(5.5, 2)).toBe(2.75);
    expect(divide(0.3, 0.1)).toBeCloseTo(3, 10);
    expect(divide(1.5, 0.5)).toBe(3);
  });

  it("zero dividend returns zero", () => {
    expect(divide(0, 5)).toBe(0);
    expect(divide(0, -5)).toBe(-0); // IEEE 754: -0
  });

  it("throws on division by zero", () => {
    expect(() => divide(10, 0)).toThrow("Division by zero is not allowed.");
    expect(() => divide(-5, 0)).toThrow("Division by zero is not allowed.");
    expect(() => divide(0, 0)).toThrow("Division by zero is not allowed.");
  });

  it("handles very large numbers", () => {
    expect(divide(1e200, 1e100)).toBe(1e100);
    expect(divide(Number.MAX_SAFE_INTEGER, 1)).toBe(Number.MAX_SAFE_INTEGER);
  });
});
