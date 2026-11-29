export const EARNING_TYPES = ["dividend", "jcp", "income", "bonus", "amortization"];

export const CHART_MODES = ["money", "roic", "twrr"];

export const ALLOCATION_GROUPS = ["market", "portfolio", "sector", "broker", "fiiSegment"];

export const GROWTH_SERIES = ["invested", "current", "twrr", "roic", "cdi", "ibov"];

export const ACCUMULATED_SERIES = ["return", "trades", "futures", "earnings", "open"];

export function parseDecimal(value) {
  const text = String(value ?? "").trim();
  if (!text) return NaN;
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : NaN;
}

export function earningAmount(quantity, valuePerShare) {
  const shares = parseDecimal(quantity);
  const unit = parseDecimal(valuePerShare);
  if (!Number.isFinite(shares) || !Number.isFinite(unit)) return 0;
  return Math.round(shares * unit * 100) / 100;
}

export function createEarning(draft, sequence = 0) {
  const ticker = String(draft?.ticker || "").trim().toUpperCase();
  const type = EARNING_TYPES.includes(draft?.type) ? draft.type : "";
  const payday = String(draft?.payday || "").trim();
  const quantity = parseDecimal(draft?.quantity);
  const valuePerShare = parseDecimal(draft?.valuePerShare);
  if (!ticker || !type || !/^\d{4}-\d{2}-\d{2}$/.test(payday)) return null;
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  if (!Number.isFinite(valuePerShare) || valuePerShare < 0) return null;
  return {
    id: `earning-${sequence + 1}-${ticker.length}`,
    ticker,
    type,
    payday,
    quantity,
    valuePerShare,
    total: earningAmount(quantity, valuePerShare),
    broker: String(draft?.broker || "").trim(),
    bookId: draft?.bookId || "",
  };
}

export function filterEarnings(earnings, filter = {}) {
  const ticker = String(filter.ticker || "").trim().toLowerCase();
  return earnings.filter((item) => {
    if (ticker && !item.ticker.toLowerCase().includes(ticker)) return false;
    if (filter.type && item.type !== filter.type) return false;
    if (filter.broker && item.broker !== filter.broker) return false;
    if (filter.minDate && item.payday < filter.minDate) return false;
    if (filter.maxDate && item.payday > filter.maxDate) return false;
    if (filter.year && !String(item.payday).startsWith(`${filter.year}-`)) return false;
    return true;
  });
}

export function summarizeEarnings(earnings, invested = 0) {
  const total = roundMoney(earnings.reduce((sum, item) => sum + (Number(item.total) || 0), 0));
  const months = new Set(
    earnings
      .map((item) => String(item.payday || "").slice(0, 7))
      .filter((month) => /^\d{4}-\d{2}$/.test(month)),
  );
  const capital = Number(invested) || 0;
  return {
    total,
    count: earnings.length,
    monthlyAverage: months.size ? roundMoney(total / months.size) : 0,
    invested: capital,
    dividendYield: capital ? (total / capital) * 100 : 0,
  };
}

export function earningsByMonth(earnings) {
  const buckets = new Map();
  earnings.forEach((item) => {
    const month = String(item.payday || "").slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) return;
    buckets.set(month, roundMoney((buckets.get(month) || 0) + (Number(item.total) || 0)));
  });
  return [...buckets.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([month, total]) => ({ month, total }));
}

export function earningsByYear(earnings) {
  const buckets = new Map();
  earnings.forEach((item) => {
    const year = String(item.payday || "").slice(0, 4);
    if (!/^\d{4}$/.test(year)) return;
    buckets.set(year, roundMoney((buckets.get(year) || 0) + (Number(item.total) || 0)));
  });
  return [...buckets.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([year, total]) => ({ year, total }));
}

export function topGenerators(earnings) {
  const buckets = new Map();
  earnings.forEach((item) => {
    buckets.set(item.ticker, roundMoney((buckets.get(item.ticker) || 0) + (Number(item.total) || 0)));
  });
  return [...buckets.entries()]
    .map(([ticker, total]) => ({ ticker, total }))
    .sort((left, right) => right.total - left.total || left.ticker.localeCompare(right.ticker));
}

export function earningsGrid(earnings, year) {
  const rows = new Map();
  earnings.forEach((item) => {
    const [itemYear, month] = String(item.payday || "").split("-");
    if (String(itemYear) !== String(year)) return;
    const index = Number(month) - 1;
    if (index < 0 || index > 11) return;
    if (!rows.has(item.ticker)) {
      rows.set(item.ticker, { ticker: item.ticker, months: Array(12).fill(0), total: 0 });
    }
    const row = rows.get(item.ticker);
    row.months[index] = roundMoney(row.months[index] + (Number(item.total) || 0));
    row.total = roundMoney(row.total + (Number(item.total) || 0));
  });
  const list = [...rows.values()].sort((left, right) => left.ticker.localeCompare(right.ticker));
  const footer = Array(12).fill(0);
  list.forEach((row) => {
    row.months.forEach((value, index) => {
      footer[index] = roundMoney(footer[index] + value);
    });
  });
  return {
    rows: list,
    footer,
    total: roundMoney(footer.reduce((sum, value) => sum + value, 0)),
  };
}

function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}
