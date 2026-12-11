import type { Incident } from '../data/types';
import { ATTACK_TYPES, VECTORS, industry } from '../data/taxonomy';
import { addDays, daysBetween } from './format';

export interface Count<K extends string = string> { key: K; count: number }

export function countBy<K extends string>(list: Incident[], key: (i: Incident) => K | null | undefined): Count<K>[] {
  const m = new Map<K, number>();
  for (const i of list) { const k = key(i); if (k != null) m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m.entries()].map(([k, count]) => ({ key: k, count })).sort((a, b) => b.count - a.count);
}

export const sum = (list: Incident[], f: (i: Incident) => number | null) =>
  list.reduce((s, i) => s + (f(i) ?? 0), 0);

export function dateSpan(list: Incident[], range: { from: string | null; to: string | null }, asAt: string) {
  const dates = list.map((i) => i.disclosureDate).sort();
  const from = range.from ?? dates[0] ?? asAt;
  const to = range.to ?? dates[dates.length - 1] ?? asAt;
  return from <= to ? { from, to } : { from: to, to: from };
}

export interface Bucket { start: string; end: string; items: Incident[] }

/** Daily buckets up to 31 days, otherwise 7-day buckets aligned to the end of the window. */
export function bucketise(list: Incident[], span: { from: string; to: string }): { unit: 'day' | 'week'; buckets: Bucket[] } {
  const days = daysBetween(span.from, span.to) + 1;
  const size = days <= 31 ? 1 : 7;
  const n = Math.ceil(days / size);
  const buckets: Bucket[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const end = addDays(span.to, -k * size);
    const start = addDays(end, -(size - 1));
    buckets.push({ start: start < span.from ? span.from : start, end, items: [] });
  }
  for (const i of list) {
    const b = buckets.find((x) => i.disclosureDate >= x.start && i.disclosureDate <= x.end);
    if (b) b.items.push(i);
  }
  return { unit: size === 1 ? 'day' : 'week', buckets };
}

/** Split the window in two and return [earlier, later] halves. */
export function halves(list: Incident[], span: { from: string; to: string }): [Incident[], Incident[]] {
  const mid = addDays(span.from, Math.floor(daysBetween(span.from, span.to) / 2));
  return [list.filter((i) => i.disclosureDate <= mid), list.filter((i) => i.disclosureDate > mid)];
}

export interface Trend { label: string; group: string; earlier: number; later: number }

/** Categories with the largest increase from the earlier to the later half of the window. */
export function risingTrends(list: Incident[], span: { from: string; to: string }, opts: { industries: boolean }): Trend[] {
  const [early, late] = halves(list, span);
  const dims: { group: string; key: (i: Incident) => string | null; label: (k: string) => string }[] = [
    { group: 'Access vector', key: (i) => (i.initialAccessVector === 'unknown' || i.initialAccessVector === 'not_applicable' ? null : i.initialAccessVector), label: (k) => VECTORS[k as keyof typeof VECTORS] },
    { group: 'Attack type', key: (i) => (i.attackType === 'unknown' || i.attackType === 'none' ? null : i.attackType), label: (k) => ATTACK_TYPES[k as keyof typeof ATTACK_TYPES] },
    { group: 'Pattern', key: (i) => (i.thirdPartyCompromise ? 'Third-party compromise' : null), label: (k) => k },
    { group: 'Pattern', key: (i) => (i.identityCompromise ? 'Identity compromise' : null), label: (k) => k },
    { group: 'Pattern', key: (i) => (i.aiRelated ? 'AI-related incidents' : null), label: (k) => k },
  ];
  if (opts.industries) dims.push({ group: 'Industry', key: (i) => i.industry, label: (k) => industry(k as never).label });
  const out: Trend[] = [];
  for (const d of dims) {
    const e = new Map(countBy(early, d.key).map((c) => [c.key, c.count]));
    for (const c of countBy(late, d.key)) {
      const earlier = e.get(c.key) ?? 0;
      if (c.count >= 2 && c.count > earlier) out.push({ label: d.label(c.key), group: d.group, earlier, later: c.count });
    }
  }
  const seen = new Set<string>();
  return out
    .sort((a, b) => (b.later - b.earlier) - (a.later - a.earlier) || b.later - a.later)
    .filter((t) => !seen.has(t.label) && seen.add(t.label))
    .slice(0, 5);
}

/** Ranking used for "significant incidents". Higher is more significant. */
export function significance(i: Incident) {
  const lvl = { high: 2, low: 1, none: 0, unknown: 0 };
  return (i.classification === 'confirmed' ? 3 : i.classification === 'suspected' ? 1 : 2) +
    lvl[i.impact.confidentiality] + lvl[i.impact.integrity] + lvl[i.impact.availability] +
    Math.log10((i.affectedIndividuals ?? 0) + 1) +
    Math.log10((i.downtimeHours ?? 0) + 1) +
    Math.log10((i.financialImpactUsd ?? 0) + 1) / 3;
}
