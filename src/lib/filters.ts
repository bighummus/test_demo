import type { Classification, Incident, IndustryId, InvestigationStatus, VectorId } from '../data/types';
import { addDays } from './format';

export type DatePreset = '7d' | '30d' | '90d' | 'all' | 'custom';

export interface Filters {
  countries: string[];
  industries: IndustryId[];
  classifications: Classification[];
  vectors: VectorId[];
  statuses: InvestigationStatus[];
  datePreset: DatePreset;
  from: string; // used when datePreset === 'custom'
  to: string;
}

export const DEFAULT_FILTERS: Filters = {
  countries: [], industries: [], classifications: [], vectors: [], statuses: [],
  datePreset: '90d', from: '', to: '',
};

/** Inclusive disclosure-date window, or nulls for an open end. */
export function resolveRange(f: Filters, asAt: string): { from: string | null; to: string | null } {
  switch (f.datePreset) {
    case '7d': return { from: addDays(asAt, -6), to: asAt };
    case '30d': return { from: addDays(asAt, -29), to: asAt };
    case '90d': return { from: addDays(asAt, -89), to: asAt };
    case 'custom': return { from: f.from || null, to: f.to || null };
    default: return { from: null, to: null };
  }
}

const has = <T,>(list: T[], v: T) => list.length === 0 || list.includes(v);

export function applyFilters(incidents: Incident[], f: Filters, asAt: string): Incident[] {
  const { from, to } = resolveRange(f, asAt);
  return incidents.filter((i) =>
    (f.countries.length === 0 || i.countries.some((c) => f.countries.includes(c))) &&
    has(f.industries, i.industry) &&
    has(f.classifications, i.classification) &&
    has(f.vectors, i.initialAccessVector) &&
    has(f.statuses, i.investigationStatus) &&
    (!from || i.disclosureDate >= from) &&
    (!to || i.disclosureDate <= to));
}

export function activeFilterCount(f: Filters) {
  return f.countries.length + f.industries.length + f.classifications.length + f.vectors.length +
    f.statuses.length + (f.datePreset !== DEFAULT_FILTERS.datePreset ? 1 : 0);
}
