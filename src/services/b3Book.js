import { bookForMarket } from "./investmentBooks";

export function positionFromB3(row) {
  const marketId = row.marketId || "acoes";
  return {
    ticker: row.ticker,
    marketId,
    bookId: row.bookId || bookForMarket(marketId).id,
    groupId: "",
    broker: row.broker || "",
    quantity: Number(row.quantity) || 0,
    invested: null,
    currentValue: row.marketValue == null ? null : Number(row.marketValue),
    gainAmount: null,
    dayGainAmount: null,
    price: row.closingPrice == null ? null : Number(row.closingPrice),
    changePercent: null,
    averagePrice: null,
    referenceDate: row.referenceDate || "",
  };
}

export function earningFromB3(row) {
  const quantity = Number(row.quantity) || 0;
  const total = Number(row.total) || 0;
  return {
    id: row.id || `${row.ticker}-${row.payday}-${row.type}`,
    ticker: row.ticker,
    type: row.type,
    payday: String(row.payday || "").slice(0, 10),
    quantity,
    valuePerShare: row.valuePerShare == null ? (quantity ? total / quantity : 0) : Number(row.valuePerShare),
    total,
    broker: row.broker || "",
    source: "B3",
  };
}

export function allocationTotals(positions, field) {
  const buckets = new Map();
  positions.forEach((position) => {
    const key = position[field] || "outros";
    const value = Number(position.currentValue);
    if (!Number.isFinite(value)) return;
    buckets.set(key, (buckets.get(key) || 0) + value);
  });
  return [...buckets.entries()]
    .map(([id, total]) => ({ id, total }))
    .sort((left, right) => right.total - left.total || left.id.localeCompare(right.id));
}

export function errorCode(error) {
  return error?.response?.data?.code || error?.data?.code || "";
}
