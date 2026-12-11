const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtDate(iso: string, withYear = true) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ' ' + y : ''}`;
}
export function fmtDateTime(iso: string) {
  return `${fmtDate(iso)}, ${iso.slice(11, 16)} UTC`;
}
export function fmtNum(n: number) {
  if (n >= 1e9) return trim(n / 1e9) + 'B';
  if (n >= 1e6) return trim(n / 1e6) + 'M';
  if (n >= 1e4) return trim(n / 1e3) + 'k';
  return n.toLocaleString('en-AU');
}
export const fmtUsd = (n: number) => 'US$' + fmtNum(n);
export function fmtHours(h: number) {
  return h >= 48 ? `${trim(h / 24)} days` : `${h} h`;
}
function trim(n: number) { return (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10).toString(); }

export function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}
export const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);
