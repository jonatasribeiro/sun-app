export function money(value, language) {
  return new Intl.NumberFormat(language, { style: "currency", currency: "BRL" }).format(Number(value) || 0);
}

export function percent(value, language) {
  const formatted = new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
  return `${formatted} %`;
}

export const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
