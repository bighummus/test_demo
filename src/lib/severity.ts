import type { Incident, SeverityFactors } from '../data/types';
import { HATCH } from '../data/taxonomy';

// Severity model.
// Four factors are rated independently, each 0 (none) to 3 (severe):
//   critical service disruption, sensitivity of data exposed, operational impact,
//   downstream consequences.
// Score = (highest factor x 2) + the other three factors, range 0 to 15.
// The number of records exposed, the attack type and the classification are deliberately
// not inputs: a small exposure of health data or a short outage of an essential service
// can outrank a large incident with low-sensitivity data.
// Unknown factors count as zero and mark the rating as provisional.

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low';

export const SEVERITY_LEVELS: { id: SeverityLevel; label: string; color: string; min: number }[] = [
  { id: 'critical', label: 'Critical', color: '#dc3c3d', min: 11 },
  { id: 'high', label: 'High', color: '#f18a59', min: 7 },
  { id: 'medium', label: 'Medium', color: '#fbb315', min: 4 },
  { id: 'low', label: 'Low', color: '#8794a8', min: 0 },
];

export const FACTORS: { key: keyof SeverityFactors; label: string }[] = [
  { key: 'criticalServiceDisruption', label: 'Critical service disruption' },
  { key: 'dataSensitivity', label: 'Sensitivity of data exposed' },
  { key: 'operationalImpact', label: 'Operational impact' },
  { key: 'downstreamConsequences', label: 'Downstream consequences' },
];

export const FACTOR_SCORES: { score: 0 | 1 | 2 | 3 | null; label: string; color: string }[] = [
  { score: 3, label: 'Severe', color: '#b6d5f8' },
  { score: 2, label: 'Significant', color: '#519ced' },
  { score: 1, label: 'Limited', color: '#1b64be' },
  { score: 0, label: 'None', color: '#2b384c' },
  { score: null, label: 'Unknown', color: HATCH },
];
export const factorLabel = (s: number | null) => FACTOR_SCORES.find((f) => f.score === s)!.label;

export interface Severity { score: number; level: SeverityLevel; unknownFactors: number; provisional: boolean }

export function severityOf(i: Incident): Severity {
  const values = FACTORS.map((f) => i.severityFactors[f.key]);
  const known = values.filter((v): v is 0 | 1 | 2 | 3 => v !== null);
  const max = Math.max(0, ...known);
  const score = max + known.reduce((a: number, b) => a + b, 0);
  const level = SEVERITY_LEVELS.find((l) => score >= l.min)!.id;
  const unknownFactors = values.length - known.length;
  return { score, level, unknownFactors, provisional: unknownFactors > 0 };
}

export const severityLevel = (id: SeverityLevel) => SEVERITY_LEVELS.find((l) => l.id === id)!;

/** Most severe first, then most recent development. */
export function bySeverity(a: Incident, b: Incident) {
  return severityOf(b).score - severityOf(a).score || (a.latestDevelopmentDate < b.latestDevelopmentDate ? 1 : -1);
}
