import { BOOKS, bookForMarket } from "./investmentBooks";

const MEASURED = [
  { assetClass: "ACOES", bookIds: ["local_equity"] },
  { assetClass: "FII", bookIds: ["local_real_estate"] },
  { assetClass: "EXTERIOR", bookIds: ["global_equity", "global_real_estate"] },
];

export function comparePath(allocations, positions) {
  const open = (positions || []).filter((position) => Number(position.quantity) !== 0);
  const books = Object.fromEntries(BOOKS.map((book) => [book.id, sumBook(open, book.id)]));
  const incomplete = Object.values(books).some((book) => book.unknown);
  const markedTotal = incomplete ? null : Object.values(books).reduce((total, book) => total + book.value, 0);

  return {
    markedTotal,
    incomplete,
    hasMarks: open.length > 0,
    referenceDate: latestDate(open),
    measured: MEASURED.map((row) => measure(row, books, allocations, markedTotal)).filter(visibleRow),
    fixedIncomePath: pathPercent(allocations, "RENDA_FIXA"),
    cryptoPath: pathPercent(allocations, "CRIPTO"),
    listedFixedIncome: asideBook(books.listed_fixed_income, markedTotal),
    closedFunds: asideBook(books.illiquid_funds, markedTotal),
  };
}

function measure(row, books, allocations, markedTotal) {
  const parts = row.bookIds.map((id) => books[id]);
  const unknown = parts.some((part) => part.unknown);
  const markedValue = unknown ? null : parts.reduce((total, part) => total + part.value, 0);
  return {
    assetClass: row.assetClass,
    pathPercent: pathPercent(allocations, row.assetClass),
    markedValue,
    markedPercent: share(markedValue, markedTotal),
    hasPositions: parts.some((part) => part.count > 0),
  };
}

function visibleRow(row) {
  return row.pathPercent != null || row.hasPositions;
}

function asideBook(book, markedTotal) {
  return {
    markedValue: book.unknown ? null : book.value,
    markedPercent: share(book.unknown ? null : book.value, markedTotal),
    hasPositions: book.count > 0,
    unknown: book.unknown,
  };
}

function sumBook(positions, bookId) {
  const rows = positions.filter((position) => (position.bookId || bookForMarket(position.marketId).id) === bookId);
  if (rows.length === 0) return { value: 0, unknown: false, count: 0 };
  if (rows.some((position) => position.currentValue == null || !Number.isFinite(Number(position.currentValue)))) {
    return { value: null, unknown: true, count: rows.length };
  }
  return {
    value: rows.reduce((total, position) => total + Number(position.currentValue), 0),
    unknown: false,
    count: rows.length,
  };
}

function pathPercent(allocations, assetClass) {
  const row = (allocations || []).find((item) => item.assetClass === assetClass);
  if (!row) return null;
  const value = Number(row.percentage);
  return Number.isFinite(value) ? value : null;
}

function share(value, total) {
  if (value == null || total == null) return null;
  if (total === 0) return 0;
  return (value / total) * 100;
}

export function longTermView(comparison) {
  const photograph = [];
  const absences = [];
  for (const row of comparison?.measured || []) {
    if (row.hasPositions && row.markedValue == null) {
      photograph.push({ assetClass: row.assetClass, kind: "unknown" });
      continue;
    }
    if (row.markedPercent != null && row.markedPercent > 0) {
      photograph.push({
        assetClass: row.assetClass,
        kind: "share",
        markedPercent: row.markedPercent,
        markedValue: row.markedValue,
      });
      continue;
    }
    if (row.markedValue > 0) {
      photograph.push({ assetClass: row.assetClass, kind: "value", markedValue: row.markedValue });
      continue;
    }
    if ((row.pathPercent || 0) > 0 && row.markedValue === 0) absences.push(row.assetClass);
  }

  return { photograph, absences };
}

function latestDate(positions) {
  const dates = positions.map((position) => String(position.referenceDate || "").slice(0, 10)).filter(Boolean).sort();
  return dates.length ? dates[dates.length - 1] : "";
}
