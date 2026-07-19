import { describe, expect, it } from "vitest";
import { formatMoney, money, toMinor } from "./index";

describe("money", () => {
  it("rejects non-integer minor units", () => {
    expect(() => money(500.5, "USD")).toThrow();
  });

  it("converts major to minor units without FP drift", () => {
    expect(toMinor(5, "USD")).toBe(500);
    expect(toMinor(37000, "USD")).toBe(3700000);
    expect(toMinor(0.1 + 0.2, "USD")).toBe(30); // 0.30, not 0.30000000000004
    // LBP has no minor unit in practice — whole pounds are the minor unit.
    expect(toMinor(25000000, "LBP")).toBe(25000000);
  });

  it("formats USD with symbol and thousands separators", () => {
    expect(formatMoney(money(3700000, "USD"))).toBe("$37,000");
    expect(formatMoney(money(500, "USD"))).toBe("$5");
    expect(formatMoney(money(1299900, "USD"))).toBe("$12,999");
  });

  it("formats LBP as whole units", () => {
    expect(formatMoney(money(25000000, "LBP"))).toBe("L£25,000,000");
  });
});
