const GOAL_KEYS = [
  "financial_independence",
  "retirement",
  "real_estate",
  "vehicle",
  "travel",
  "education",
  "secret",
];

export const GOAL_PRESENTATION = {
  financial_independence: { emoji: "🌳", color: "#096138" },
  retirement: { emoji: "🌅", color: "#2D7A4F" },
  real_estate: { emoji: "🏡", color: "#754b00" },
  vehicle: { emoji: "🚗", color: "#9B5E00" },
  travel: { emoji: "✈️", color: "#306ee8" },
  education: { emoji: "📚", color: "#22577a" },
  secret: { emoji: "🤫", color: "#414942" },
};

const INCOME_GOALS = new Set(["financial_independence", "retirement"]);

export function isKnownGoal(title) {
  return GOAL_KEYS.includes(title);
}

export function isIncomeGoal(goalKey) {
  return INCOME_GOALS.has(goalKey);
}

export function presentationFor(title) {
  return GOAL_PRESENTATION[title] ?? { emoji: "🎯", color: "#096138" };
}

export function horizonMonths(timelineValue, timelineUnit) {
  const value = Number(timelineValue);
  if (!Number.isFinite(value) || value <= 0) return null;
  if (timelineUnit === "months") return value;
  if (timelineUnit === "years") return value * 12;
  return null;
}

/** Short: up to 2 years. Mid: up to 7 years. Long: beyond that. */
export function objectiveTypeForMonths(months) {
  if (months <= 24) return "SHORT_TERM";
  if (months <= 84) return "MID_TERM";
  return "LONG_TERM";
}

export function formatIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addMonthsIso(isoDate, monthsToAdd) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const monthIndex = month - 1 + monthsToAdd;
  const firstOfTarget = new Date(year, monthIndex, 1);
  const lastDay = new Date(firstOfTarget.getFullYear(), firstOfTarget.getMonth() + 1, 0).getDate();
  const clamped = new Date(
    firstOfTarget.getFullYear(),
    firstOfTarget.getMonth(),
    Math.min(day, lastDay),
  );
  return formatIsoDate(clamped);
}

export function buildCreateObjective({
  goalKey,
  timelineValue,
  timelineUnit,
  targetAmount,
  today = new Date(),
}) {
  const months = horizonMonths(timelineValue, timelineUnit);
  const amount = Number(targetAmount);
  if (!isKnownGoal(goalKey) || months == null || !(amount > 0)) return null;

  const wholeMonths = Math.max(1, Math.round(months));
  return {
    title: goalKey,
    type: objectiveTypeForMonths(wholeMonths),
    targetAmount: amount,
    targetDate: addMonthsIso(formatIsoDate(today), wholeMonths),
  };
}

export function objectiveId(objective) {
  if (!objective) return null;
  return objective.id ?? objective._id ?? null;
}

export function buildStrategyLink(objective, strategyId) {
  const id = strategyId ?? null;
  if (!objective?.title || !objective.type || objective.targetAmount == null || !objective.targetDate || !id) {
    return null;
  }

  return {
    title: objective.title,
    type: objective.type,
    targetAmount: objective.targetAmount,
    targetDate: String(objective.targetDate).slice(0, 10),
    status: objective.status || "ACTIVE",
    strategyId: id,
  };
}

export function mergeStrategies(mine, published) {
  const seen = new Set();
  const merged = [];
  for (const strategy of [...asList(mine), ...asList(published)]) {
    const id = objectiveId(strategy);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    merged.push(strategy);
  }
  return merged;
}

function asList(value) {
  return Array.isArray(value) ? value : [];
}
