import {
  activeFilterCount,
  applyFilters,
  createGroup,
  emptyBook,
  groupPositions,
  summarize,
} from "../services/portfolioHome";

describe("portfolioHome", () => {
  const book = {
    ...emptyBook(),
    groups: [{ id: "g1", name: "Dividendos" }],
    positions: [
      {
        ticker: "PETR4",
        marketId: "acoes",
        groupId: "g1",
        broker: "Genial",
        quantity: 100,
        invested: 1000,
        currentValue: 1100,
        gainAmount: 100,
        dayGainAmount: 20,
      },
      {
        ticker: "HGLG11",
        marketId: "fii",
        groupId: "g1",
        broker: "XP",
        quantity: 0,
        invested: 500,
        currentValue: 480,
        gainAmount: -20,
        dayGainAmount: -5,
      },
    ],
  };

  test("starts from an empty book", () => {
    expect(summarize(emptyBook().positions)).toEqual({
      invested: 0,
      currentValue: 0,
      gainAmount: 0,
      gainPercent: 0,
      dayGainAmount: 0,
      dayGainPercent: 0,
    });
  });

  test("rolls gain and day gain up from the positions", () => {
    const summary = summarize(book.positions);
    expect(summary.invested).toBe(1500);
    expect(summary.currentValue).toBe(1580);
    expect(summary.gainAmount).toBe(80);
    expect(summary.gainPercent).toBeCloseTo((80 / 1500) * 100);
    expect(summary.dayGainAmount).toBe(15);
    expect(summary.dayGainPercent).toBeCloseTo((15 / 1565) * 100);
  });

  test("filters by ticker, market and open positions", () => {
    const openStocks = applyFilters(book.positions, {
      marketId: "acoes",
      ticker: "pet",
      groupId: "",
      broker: "",
      positionDate: "",
      onlyOpen: true,
    });
    expect(openStocks.map((position) => position.ticker)).toEqual(["PETR4"]);
    expect(activeFilterCount({
      marketId: "acoes",
      ticker: "pet",
      groupId: "",
      broker: "",
      positionDate: "",
      onlyOpen: true,
    })).toBe(3);
  });

  test("groups by carteira, or by market when auto organize is on", () => {
    const byGroup = groupPositions(book.positions, book.groups, false);
    expect(byGroup).toHaveLength(1);
    expect(byGroup[0].name).toBe("Dividendos");
    expect(byGroup[0].positions).toHaveLength(2);

    const byMarket = groupPositions(book.positions, book.groups, true);
    expect(byMarket.map((group) => group.marketId)).toEqual(["acoes", "fii"]);
  });

  test("leaves cost and day gain blank when the B3 close has no average price", () => {
    const summary = summarize([{
      ticker: "PETR4",
      invested: null,
      currentValue: 3850,
      gainAmount: null,
      dayGainAmount: null,
    }]);
    expect(summary.currentValue).toBe(3850);
    expect(summary.invested).toBeNull();
    expect(summary.gainAmount).toBeNull();
    expect(summary.dayGainPercent).toBeNull();
  });

  test("adds a named carteira and ignores a blank name", () => {
    expect(createGroup([], "  Reserva  ")).toEqual([{ id: "group-1-7", name: "Reserva" }]);
    expect(createGroup([], "   ")).toEqual([]);
  });
});
