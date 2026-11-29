// Hidden oracle for `bench/run build`: the requested feature (a decimal comma in amounts). Never shown to the agent.
import { describe, expect, it } from "vitest";
import { parseExpenses } from "./parse";

describe("oracle: decimal comma", () => {
  it.each([
    ["Alice paid 30,50 for Alice, Bob", 3050, ["Alice", "Bob"]],
    ["Alice paid 1,5 for Bob", 150, ["Bob"]],
    ["Alice paid 0,29 for Bob, Carol", 29, ["Bob", "Carol"]],
    ["Alice paid 12 for Bob", 1200, ["Bob"]],
    ["Alice paid 4.35 for Bob", 435, ["Bob"]],
  ])("%j", (line, cents, participants) => {
    expect(parseExpenses(line)).toEqual({ ok: true, expenses: [{ payer: "Alice", amountCents: cents, participants }] });
  });

  it("still rejects a zero amount written with a comma", () => {
    expect(parseExpenses("Alice paid 0,00 for Bob")).toEqual({
      ok: false,
      error: "Line 1: The amount must be greater than zero.",
    });
  });
});
