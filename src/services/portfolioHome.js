export const MARKET_IDS = [
  "acoes",
  "opcoes",
  "etf",
  "etf_rf",
  "fii",
  "bdr",
  "termo",
  "fip",
  "fip_ie",
  "fidc",
  "fiset",
  "fi_infra",
  "fiagro",
  "fia",
  "fim",
];

export const EMPTY_FILTER = {
  marketId: "",
  ticker: "",
  groupId: "",
  broker: "",
  positionDate: "",
  onlyOpen: false,
};

export function emptyBook() {
  return { delayedQuotes: false, groups: [], positions: [] };
}

export function activeFilterCount(filter) {
  let count = 0;
  if (filter.marketId) count += 1;
  if (filter.ticker && filter.ticker.trim()) count += 1;
  if (filter.groupId) count += 1;
  if (filter.broker) count += 1;
  if (filter.positionDate) count += 1;
  if (filter.onlyOpen) count += 1;
  return count;
}

export function applyFilters(positions, filter) {
  const ticker = (filter.ticker || "").trim().toLowerCase();
  return positions.filter((position) => {
    if (filter.marketId && position.marketId !== filter.marketId) return false;
    if (ticker && !String(position.ticker || "").toLowerCase().includes(ticker)) return false;
    if (filter.groupId && position.groupId !== filter.groupId) return false;
    if (filter.broker && position.broker !== filter.broker) return false;
    if (filter.onlyOpen && Number(position.quantity) === 0) return false;
    return true;
  });
}

export function summarize(positions) {
  const invested = knownSum(positions, "invested");
  const currentValue = knownSum(positions, "currentValue");
  const gainAmount = knownSum(positions, "gainAmount");
  const dayGainAmount = knownSum(positions, "dayGainAmount");
  const previous = dayGainAmount == null || currentValue == null ? null : currentValue - dayGainAmount;
  return {
    invested,
    currentValue,
    gainAmount,
    gainPercent: invested == null || gainAmount == null ? null : (invested ? (gainAmount / invested) * 100 : 0),
    dayGainAmount,
    dayGainPercent: previous ? (dayGainAmount / previous) * 100 : (previous == null ? null : 0),
  };
}

export function groupPositions(positions, groups, autoArrange) {
  if (autoArrange) {
    const buckets = new Map();
    positions.forEach((position) => {
      const key = position.marketId || "outros";
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(position);
    });
    return [...buckets.entries()].map(([marketId, items]) => ({
      id: marketId,
      marketId,
      name: null,
      positions: items,
      summary: summarize(items),
    }));
  }

  const known = groups.map((group) => {
    const items = positions.filter((position) => position.groupId === group.id);
    return {
      id: group.id,
      marketId: null,
      name: group.name,
      positions: items,
      summary: summarize(items),
    };
  });
  const loose = positions.filter((position) => !groups.some((group) => group.id === position.groupId));
  if (loose.length) {
    known.push({
      id: "default",
      marketId: null,
      name: null,
      positions: loose,
      summary: summarize(loose),
    });
  }
  return known;
}

export function createGroup(groups, name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return groups;
  return [...groups, { id: `group-${groups.length + 1}-${trimmed.length}`, name: trimmed }];
}

function knownSum(positions, field) {
  if (positions.some((position) => position[field] == null)) return null;
  return sum(positions, field);
}

function sum(positions, field) {
  return positions.reduce((total, position) => total + (Number(position[field]) || 0), 0);
}
