import type {
  AttackTypeId, BreachState, Classification, Confidence, ImpactLevel, IndustryId,
  InvestigationStatus, RecoveryStatus, VectorId,
} from './types';

// Industry order is fixed: the colour sequence was validated for colour-vision
// deficiency on the dark surface in this order. Don't reorder or recolour ad hoc.
export const INDUSTRIES: { id: IndustryId; label: string; color: string }[] = [
  { id: 'government', label: 'Government', color: '#338ced' },
  { id: 'retail', label: 'Retail & hospitality', color: '#e76624' },
  { id: 'technology', label: 'Technology & telecom', color: '#00a888' },
  { id: 'energy', label: 'Energy & utilities', color: '#d28e05' },
  { id: 'education', label: 'Education', color: '#e24d8b' },
  { id: 'health', label: 'Health & aged care', color: '#0aac23' },
  { id: 'finance', label: 'Financial services', color: '#9887ef' },
  { id: 'transport', label: 'Transport & logistics', color: '#eb6263' },
];
export const industry = (id: IndustryId) => INDUSTRIES.find((i) => i.id === id)!;

export const CLASSIFICATIONS: { id: Classification; label: string; short: string; color: string }[] = [
  { id: 'confirmed', label: 'Confirmed cyber incident', short: 'Confirmed', color: '#e5484d' },
  { id: 'suspected', label: 'Suspected cyber incident', short: 'Suspected', color: '#f0b429' },
  { id: 'outage', label: 'Technology outage (no confirmed malicious activity)', short: 'Outage', color: '#8fa3bf' },
];
export const classification = (id: Classification) => CLASSIFICATIONS.find((c) => c.id === id)!;

export const VECTORS: Record<VectorId, string> = {
  phishing: 'Phishing',
  credentials: 'Stolen or valid credentials',
  vulnerability: 'Exploited vulnerability',
  third_party: 'Third party / supply chain',
  social_engineering: 'Social engineering (help desk, vishing)',
  misconfiguration: 'Misconfiguration',
  insider: 'Insider',
  external: 'No access required (external attack)',
  not_applicable: 'Not applicable (non-malicious outage)',
  unknown: 'Unknown',
};

export const ATTACK_TYPES: Record<AttackTypeId, string> = {
  ransomware: 'Ransomware',
  data_theft: 'Data theft / extortion',
  ddos: 'Denial of service (DDoS)',
  bec: 'Business email compromise / payment fraud',
  skimming: 'Web skimming',
  account_takeover: 'Credential stuffing / account takeover',
  espionage: 'Espionage / persistent access',
  data_exposure: 'Unintended data exposure',
  insider_misuse: 'Insider misuse',
  none: 'No attack (outage)',
  unknown: 'Unknown',
};

export const STATUSES: Record<InvestigationStatus, string> = {
  investigating: 'Under investigation',
  contained: 'Contained',
  recovering: 'Recovering',
  resolved: 'Resolved',
};

export const CONFIDENCE: Record<Confidence, string> = {
  confirmed: 'Confirmed (organisation or authority statement)',
  likely: 'Likely (multiple consistent reports)',
  possible: 'Possible (single or unverified source)',
};

export const IMPACT_LEVELS: { id: ImpactLevel; label: string; color: string }[] = [
  { id: 'high', label: 'High', color: '#6aabf1' },
  { id: 'low', label: 'Low', color: '#1b64be' },
  { id: 'none', label: 'None', color: '#2b384c' },
  { id: 'unknown', label: 'Unknown', color: '#5d6b80' },
];

export const BREACH: Record<BreachState, string> = {
  confirmed: 'Confirmed', suspected: 'Suspected, not verified', none: 'None reported', unknown: 'Unknown',
};

export const RECOVERY: { id: RecoveryStatus; label: string; color: string }[] = [
  { id: 'recovered', label: 'Recovered', color: '#6aabf1' },
  { id: 'in_progress', label: 'In progress', color: '#1b64be' },
  { id: 'not_required', label: 'No recovery needed', color: '#2b384c' },
  { id: 'unknown', label: 'Unknown', color: '#5d6b80' },
];

export const COUNTRIES: Record<string, string> = {
  AU: 'Australia', NZ: 'New Zealand', US: 'United States', GB: 'United Kingdom', CA: 'Canada',
  DE: 'Germany', FR: 'France', JP: 'Japan', SG: 'Singapore', IN: 'India', BR: 'Brazil',
  NL: 'Netherlands', KR: 'South Korea', ZA: 'South Africa', AE: 'United Arab Emirates',
};
export const countryName = (code: string) => COUNTRIES[code] ?? code;
