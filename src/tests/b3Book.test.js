import { allocationTotals, earningFromB3, positionFromB3 } from "../services/b3Book";

describe("b3Book", () => {
  test("maps a B3 close without inventing cost or day gain", () => {
    const position = positionFromB3({
      ticker: "PETR4",
      marketId: "acoes",
      broker: "XP",
      quantity: 100,
      closingPrice: 38.5,
      marketValue: 3850,
      referenceDate: "2026-11-27",
    });
    expect(position.currentValue).toBe(3850);
    expect(position.price).toBe(38.5);
    expect(position.invested).toBeNull();
    expect(position.gainAmount).toBeNull();
    expect(position.dayGainAmount).toBeNull();
  });

  test("maps a dividend credit and groups market value", () => {
    const earning = earningFromB3({
      id: "1",
      ticker: "PETR4",
      type: "dividend",
      payday: "2026-03-15",
      quantity: 100,
      valuePerShare: 1.5,
      total: 150,
      broker: "XP",
    });
    expect(earning).toMatchObject({ source: "B3", total: 150, payday: "2026-03-15" });
    expect(allocationTotals([
      positionFromB3({ ticker: "PETR4", marketId: "acoes", marketValue: 1000 }),
      positionFromB3({ ticker: "VALE3", marketId: "acoes", marketValue: 500 }),
      positionFromB3({ ticker: "HGLG11", marketId: "fii", marketValue: 800 }),
    ], "marketId")).toEqual([
      { id: "acoes", total: 1500 },
      { id: "fii", total: 800 },
    ]);
  });
});
