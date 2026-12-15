export const initials = (name: string) => name.slice(0, 2).toLocaleUpperCase('cs');

export const formatNumber = (value: number) => value.toLocaleString('cs-CZ');

export const formatDate = (iso: string) => new Date(iso).toLocaleString('cs-CZ');

/** 4942365 → „4,9 mil.“, 52300 → „52 tis.“ */
export function formatCompact(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} mil.`;
  if (value >= 10_000) return `${Math.round(value / 1000).toLocaleString('cs-CZ')} tis.`;
  return value.toLocaleString('cs-CZ');
}

export const formatRating = (value: number) => value.toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPercent = (value: number, digits = 0) =>
  `${value.toLocaleString('cs-CZ', { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;

/** Rok vydání, záporné roky jako „př. n. l.“ */
export const formatYear = (year: number | undefined) =>
  year === undefined ? 'neznámý rok' : year < 0 ? `${-year} př. n. l.` : String(year);

/** Česká čísla: 1 kniha, 2–4 knihy, 5 knih */
export function plural(count: number, one: string, few: string, many: string) {
  if (count === 1) return one;
  if (count >= 2 && count <= 4) return few;
  return many;
}
