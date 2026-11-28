import {
  bookForMarket,
  currentBook,
  earningsForBook,
  positionsInBook,
  selectBook,
} from "../services/investmentBooks";

describe("investmentBooks", () => {
  const positions = [
    { ticker: "PETR4", marketId: "acoes" },
    { ticker: "BOVA11", marketId: "etf" },
    { ticker: "HGLG11", marketId: "fii" },
    { ticker: "AAPL34", marketId: "bdr" },
    { ticker: "O", marketId: "reit" },
    { ticker: "FIXA11", marketId: "etf_rf" },
    { ticker: "PQLL11", marketId: "fip" },
  ];

  test("splits the exchange into local and global equity and real estate", () => {
    expect(bookForMarket("acoes").id).toBe("local_equity");
    expect(bookForMarket("etf").id).toBe("local_equity");
    expect(bookForMarket("fii")).toMatchObject({ id: "local_real_estate", liquidity: "liquid", region: "local" });
    expect(bookForMarket("bdr")).toMatchObject({ id: "global_equity", region: "global" });
    expect(bookForMarket("reit")).toMatchObject({ id: "global_real_estate", region: "global" });
  });

  test("keeps a listed fixed-income ETF liquid and a closed fund illiquid", () => {
    expect(bookForMarket("etf_rf")).toMatchObject({ id: "listed_fixed_income", liquidity: "liquid", family: "fixed_income" });
    expect(bookForMarket("fidc").liquidity).toBe("illiquid");
    expect(bookForMarket("fiagro").id).toBe("illiquid_funds");
    expect(positionsInBook(positions, "local_equity").map((position) => position.ticker)).toEqual(["PETR4", "BOVA11"]);
    expect(positionsInBook(positions, "illiquid_funds").map((position) => position.ticker)).toEqual(["PQLL11"]);
  });

  test("keeps a dividend with the book of its ticker, and a manual entry with the book that recorded it", () => {
    selectBook("local_real_estate");
    expect(currentBook().id).toBe("local_real_estate");
    const earnings = [
      { ticker: "PETR4", total: 10 },
      { ticker: "HGLG11", total: 8 },
      { ticker: "XXXX3", total: 4, bookId: "local_equity" },
    ];
    expect(earningsForBook(earnings, positions, "local_equity").map((item) => item.ticker)).toEqual(["PETR4", "XXXX3"]);
    expect(earningsForBook(earnings, positions, "local_real_estate").map((item) => item.ticker)).toEqual(["HGLG11"]);
    selectBook("local_equity");
  });
});
