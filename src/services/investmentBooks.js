export const BOOKS = [
  {
    id: "local_equity",
    liquidity: "liquid",
    family: "variable",
    region: "local",
    markets: ["acoes", "opcoes", "etf", "termo"],
  },
  {
    id: "local_real_estate",
    liquidity: "liquid",
    family: "variable",
    region: "local",
    markets: ["fii"],
  },
  {
    id: "global_equity",
    liquidity: "liquid",
    family: "variable",
    region: "global",
    markets: ["bdr"],
  },
  {
    id: "global_real_estate",
    liquidity: "liquid",
    family: "variable",
    region: "global",
    markets: ["reit"],
  },
  {
    id: "listed_fixed_income",
    liquidity: "liquid",
    family: "fixed_income",
    region: "local",
    markets: ["etf_rf"],
  },
  {
    id: "illiquid_funds",
    liquidity: "illiquid",
    family: "illiquid",
    region: null,
    markets: ["fip", "fip_ie", "fidc", "fiset", "fi_infra", "fiagro", "fia", "fim"],
  },
];

const BY_MARKET = new Map(BOOKS.flatMap((book) => book.markets.map((market) => [market, book])));

export function bookById(id) {
  return BOOKS.find((book) => book.id === id) || null;
}

export function bookForMarket(marketId) {
  return BY_MARKET.get(marketId) || BOOKS[0];
}

export function booksByLiquidity(liquidity) {
  return BOOKS.filter((book) => book.liquidity === liquidity);
}

export function positionsInBook(positions, bookId) {
  return (positions || []).filter((position) => (position.bookId || bookForMarket(position.marketId).id) === bookId);
}

export function earningsForBook(earnings, positions, bookId) {
  const tickers = new Set(positionsInBook(positions, bookId).map((position) => position.ticker).filter(Boolean));
  return (earnings || []).filter((earning) => {
    if (earning.bookId) return earning.bookId === bookId;
    return tickers.has(earning.ticker);
  });
}

let selectedId = "local_equity";
const listeners = new Set();

export function currentBook() {
  return bookById(selectedId) || BOOKS[0];
}

export function selectBook(id) {
  if (!bookById(id) || id === selectedId) return currentBook();
  selectedId = id;
  listeners.forEach((listener) => listener(currentBook()));
  return currentBook();
}

export function subscribeBook(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
