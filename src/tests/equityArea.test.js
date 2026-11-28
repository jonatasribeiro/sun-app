import {
  createEarning,
  earningAmount,
  earningsByMonth,
  earningsGrid,
  filterEarnings,
  parseDecimal,
  summarizeEarnings,
  topGenerators,
} from "../services/equityArea";

describe("equityArea", () => {
  const petr = createEarning({
    ticker: "petr4",
    type: "dividend",
    payday: "2026-03-15",
    quantity: "100",
    valuePerShare: "1,50",
    broker: "Genial",
  }, 0);

  const hglg = createEarning({
    ticker: "HGLG11",
    type: "income",
    payday: "2026-03-20",
    quantity: "10",
    valuePerShare: "0.80",
  }, 1);

  const nextYear = createEarning({
    ticker: "PETR4",
    type: "jcp",
    payday: "2027-01-10",
    quantity: "100",
    valuePerShare: "0,40",
  }, 2);

  test("parses Brazilian decimals and rejects a blank earning", () => {
    expect(parseDecimal("1.234,56")).toBe(1234.56);
    expect(parseDecimal("10.5")).toBe(10.5);
    expect(createEarning({ ticker: "PETR4", type: "dividend" })).toBeNull();
    expect(earningAmount("100", "1,50")).toBe(150);
  });

  test("stores the payment total from quantity and amount per share", () => {
    expect(petr).toMatchObject({
      id: "earning-1-5",
      ticker: "PETR4",
      type: "dividend",
      total: 150,
      broker: "Genial",
    });
    expect(hglg.total).toBe(8);
  });

  test("summarizes registered dividends without inventing a yield", () => {
    const summary = summarizeEarnings([petr, hglg, nextYear], 0);
    expect(summary.total).toBe(198);
    expect(summary.monthlyAverage).toBe(99);
    expect(summary.dividendYield).toBe(0);
    expect(summarizeEarnings([petr], 1000).dividendYield).toBe(15);
  });

  test("builds the yearly grid and the monthly history", () => {
    const grid = earningsGrid(filterEarnings([petr, hglg, nextYear], { year: 2026 }), 2026);
    expect(grid.rows.map((row) => row.ticker)).toEqual(["HGLG11", "PETR4"]);
    expect(grid.rows[1].months[2]).toBe(150);
    expect(grid.footer[2]).toBe(158);
    expect(grid.total).toBe(158);
    expect(earningsByMonth([petr, hglg])).toEqual([{ month: "2026-03", total: 158 }]);
    expect(topGenerators([petr, nextYear, hglg])[0]).toEqual({ ticker: "PETR4", total: 190 });
  });
});
