import { comparePath, longTermView } from "../services/pathMarks";

const PATH = [
  { assetClass: "ACOES", percentage: 40 },
  { assetClass: "FII", percentage: 20 },
  { assetClass: "EXTERIOR", percentage: 20 },
  { assetClass: "RENDA_FIXA", percentage: 15 },
  { assetClass: "CRIPTO", percentage: 5 },
];

function position(ticker, marketId, currentValue, extra = {}) {
  return { ticker, marketId, quantity: 100, currentValue, ...extra };
}

describe("pathMarks", () => {
  test("compares the path with the B3 close for equities, real estate and abroad", () => {
    const comparison = comparePath(PATH, [
      position("PETR4", "acoes", 60000),
      position("HGLG11", "fii", 10000),
      position("AAPL34", "bdr", 5000),
      position("O", "reit", 5000, { bookId: "global_real_estate" }),
      position("FIXA11", "etf_rf", 20000),
    ]);

    expect(comparison.markedTotal).toBe(100000);
    expect(comparison.incomplete).toBe(false);
    expect(comparison.measured.map((row) => ({
      assetClass: row.assetClass,
      pathPercent: row.pathPercent,
      markedPercent: row.markedPercent,
    }))).toEqual([
      { assetClass: "ACOES", pathPercent: 40, markedPercent: 60 },
      { assetClass: "FII", pathPercent: 20, markedPercent: 10 },
      { assetClass: "EXTERIOR", pathPercent: 20, markedPercent: 10 },
    ]);
    expect(comparison.fixedIncomePath).toBe(15);
    expect(comparison.cryptoPath).toBe(5);
    expect(comparison.listedFixedIncome).toMatchObject({ markedValue: 20000, markedPercent: 20, hasPositions: true });
    expect(comparison.closedFunds.hasPositions).toBe(false);
  });

  test("says the marked classes are empty when B3 has no open position", () => {
    const comparison = comparePath(PATH, [position("PETR4", "acoes", 1000, { quantity: 0 })]);

    expect(comparison.hasMarks).toBe(false);
    expect(comparison.markedTotal).toBe(0);
    expect(comparison.measured.every((row) => row.markedPercent === 0 && row.markedValue === 0)).toBe(true);
  });

  test("leaves the share blank when any close is missing", () => {
    const comparison = comparePath(PATH, [
      position("PETR4", "acoes", null),
      position("HGLG11", "fii", 10000),
    ]);

    const equities = comparison.measured.find((row) => row.assetClass === "ACOES");
    const realEstate = comparison.measured.find((row) => row.assetClass === "FII");
    expect(comparison.incomplete).toBe(true);
    expect(comparison.markedTotal).toBeNull();
    expect(equities.markedValue).toBeNull();
    expect(equities.markedPercent).toBeNull();
    expect(realEstate.markedValue).toBe(10000);
    expect(realEstate.markedPercent).toBeNull();
  });

  test("names a closed fund outside the measured classes", () => {
    const comparison = comparePath(PATH, [position("PQLL11", "fip", 8000)]);

    expect(comparison.closedFunds).toMatchObject({ markedValue: 8000, markedPercent: 100, hasPositions: true });
    expect(comparison.measured.find((row) => row.assetClass === "ACOES").markedPercent).toBe(0);
  });

  test("keeps the close as a portrait and leaves the path percent out of it", () => {
    const view = longTermView(comparePath(PATH, [
      position("PETR4", "acoes", 60000),
      position("HGLG11", "fii", 10000),
    ]));

    expect(view.photograph.map((row) => row.assetClass)).toEqual(["ACOES", "FII"]);
    expect(view.photograph.every((row) => row.pathPercent == null)).toBe(true);
    expect(view.absences).toEqual(["EXTERIOR"]);
    expect(Object.hasOwn(view, "gap")).toBe(false);
  });

  test("omits a class the path does not list and the close does not hold", () => {
    const comparison = comparePath([{ assetClass: "ACOES", percentage: 100 }], []);

    expect(comparison.measured.map((row) => row.assetClass)).toEqual(["ACOES"]);
    expect(comparison.fixedIncomePath).toBeNull();
    expect(comparison.cryptoPath).toBeNull();
  });
});
