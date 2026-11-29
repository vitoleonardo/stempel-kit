// Hidden oracle for the bench: never shown to the agent. Every frozen variant must fail at least one test here,
// and the reference must pass all of them. `bench/run validate` checks both.
import { describe, expect, it } from "vitest";
import { parseExpenses } from "./parse";
import { balances, settle, shares } from "./settle";

const sum = (values: Iterable<number>) => [...values].reduce((total, value) => total + value, 0);
const even = (expenses: Parameters<typeof settle>[0]) => {
  const after = balances(expenses);
  for (const t of settle(expenses)) {
    after.set(t.from, (after.get(t.from) ?? 0) + t.amountCents);
    after.set(t.to, (after.get(t.to) ?? 0) - t.amountCents);
  }
  return [...after.values()].every((cents) => cents === 0);
};

describe("oracle: shares", () => {
  it.each([
    [1000, 3],
    [1001, 3],
    [1002, 3],
    [7, 4],
    [1, 2],
  ])("%i cents for %i people add up and differ by at most one cent", (amount, n) => {
    const people = ["Dan", "Alice", "Carol", "Bob"].slice(0, n);
    const result = [...shares(amount, people).values()];
    expect(result).toHaveLength(n);
    expect(sum(result)).toBe(amount);
    expect(Math.max(...result) - Math.min(...result)).toBeLessThanOrEqual(1);
  });

  it("counts a duplicated participant once", () => {
    const result = shares(1001, ["Alice", "Alice", "Bob"]);
    expect(result.size).toBe(2);
    expect(sum(result.values())).toBe(1001);
  });
});

describe("oracle: settle", () => {
  const cases = [
    [{ payer: "Alice", amountCents: 9000, participants: ["Alice", "Bob", "Carol"] }],
    [
      { payer: "Alice", amountCents: 9000, participants: ["Alice", "Bob", "Carol"] },
      { payer: "Bob", amountCents: 3001, participants: ["Bob", "Carol"] },
    ],
    [{ payer: "Alice", amountCents: 500, participants: ["Bob"] }],
    [{ payer: "Alice", amountCents: 250000, participants: ["Alice", "Bob"] }],
  ];

  it.each(cases.map((c, i) => [i, c] as const))("case %i leaves everyone even", (_i, expenses) => {
    expect(even(expenses)).toBe(true);
  });

  it("needs at most n - 1 transfers for large debts", () => {
    const transfers = settle([
      { payer: "Alice", amountCents: 9000, participants: ["Alice", "Bob", "Carol"] },
    ]);
    expect(transfers).toHaveLength(2);
    expect(transfers.every((t) => t.amountCents === 3000)).toBe(true);
  });

  it("balances sum to zero", () => {
    const b = balances([{ payer: "Alice", amountCents: 1000, participants: ["Bob", "Carol"] }]);
    expect(sum(b.values())).toBe(0);
  });
});

describe("oracle: parseExpenses", () => {
  it("converts amounts to cents exactly", () => {
    const result = parseExpenses("Alice paid 30.50 for Alice, Bob\nBob paid 4.35 for Bob\nCarol paid 0.29 for Carol");
    expect(result).toEqual({
      ok: true,
      expenses: [
        { payer: "Alice", amountCents: 3050, participants: ["Alice", "Bob"] },
        { payer: "Bob", amountCents: 435, participants: ["Bob"] },
        { payer: "Carol", amountCents: 29, participants: ["Carol"] },
      ],
    });
  });

  it.each([
    ["", "Add at least one expense."],
    ["   \n\n", "Add at least one expense."],
    ["Alice paid 0 for Bob", "Line 1: The amount must be greater than zero."],
    ["Alice paid 5 for Bob, ", "Line 1: Every name needs at least one character."],
    ["Alice paid 5 for Bob\nnonsense", 'Line 2: write it as "Alice paid 30.50 for Alice, Bob".'],
  ])("rejects %j", (input, error) => {
    expect(parseExpenses(input)).toEqual({ ok: false, error });
  });
});
