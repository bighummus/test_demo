import type {
  AttackTypeId, BreachState, Classification, ConfirmationStatus, GroupKind, ImpactLevel, IndustryId,
  IntelligenceConfidence, InvestigationStatus, RecoveryStatus, SourceCredibility, SourceType, VectorId,
} from './types';

/** Striped fill used wherever a chart segment means "unknown" or "undetermined". */
export const HATCH = 'repeating-linear-gradient(45deg, #7f8da3 0 3px, #2b384c 3px 6px)';

// 12 colours can't all be told apart reliably (especially with colour-vision deficiency),
// so an industry colour is always shown next to the industry's name, never on its own.
export const INDUSTRIES: { id: IndustryId; label: string; color: string }[] = [
  { id: 'government', label: 'Government', color: '#338ced' },
  { id: 'healthcare', label: 'Healthcare', color: '#0aac23' },
  { id: 'banking_insurance', label: 'Banking & insurance', color: '#9887ef' },
  { id: 'retail', label: 'Retail', color: '#e76624' },
  { id: 'hospitality', label: 'Hospitality', color: '#b9825a' },
  { id: 'education', label: 'Education', color: '#e24d8b' },
  { id: 'technology', label: 'Technology', color: '#00a888' },
  { id: 'telecommunications', label: 'Telecommunications', color: '#2fa9cc' },
  { id: 'energy_utilities', label: 'Energy & utilities', color: '#d28e05' },
  { id: 'transport_logistics', label: 'Transport & logistics', color: '#eb6263' },
  { id: 'manufacturing', label: 'Manufacturing', color: '#8a9a2b' },
  { id: 'other_critical', label: 'Other critical infrastructure', color: '#8794a8' },
];
export const industry = (id: IndustryId) => INDUSTRIES.find((i) => i.id === id)!;

export const CLASSIFICATIONS: { id: Classification; label: string; short: string; color: string }[] = [
  { id: 'confirmed_malicious', label: 'Confirmed malicious incident', short: 'Confirmed malicious', color: '#e5484d' },
  { id: 'suspected_malicious', label: 'Suspected malicious incident', short: 'Suspected malicious', color: '#f0b429' },
  { id: 'outage_non_malicious', label: 'Technology outage, non-malicious cause', short: 'Non-malicious outage', color: '#8fa3bf' },
  { id: 'outage_undetermined', label: 'Outage, cause undetermined', short: 'Undetermined outage', color: HATCH },
];
export const classification = (id: Classification) => CLASSIFICATIONS.find((c) => c.id === id)!;
export const isOutage = (c: Classification) => c === 'outage_non_malicious' || c === 'outage_undetermined';
export const isMalicious = (c: Classification) => c === 'confirmed_malicious' || c === 'suspected_malicious';

export const CONFIRMATION: Record<ConfirmationStatus, string> = {
  organisation: 'Confirmed by the organisation',
  authority: 'Confirmed by a government authority or regulator',
  unconfirmed: 'Reported, not confirmed by the organisation',
  actor_claim: 'Claimed by a threat actor only',
};

export const INTEL_CONFIDENCE: Record<IntelligenceConfidence, string> = {
  high: 'High', moderate: 'Moderate', low: 'Low',
};

export const SOURCE_TYPES: Record<SourceType, string> = {
  organisation: 'Organisation', regulator: 'Regulator', media: 'Media', researcher: 'Security researcher', actor: 'Threat actor',
};
export const SOURCE_CREDIBILITY: Record<SourceCredibility, string> = {
  official: 'Official', established: 'Established', unverified: 'Unverified',
};

export const GROUP_KINDS: Record<GroupKind, string> = {
  campaign: 'Campaign', vulnerability: 'Vulnerability', third_party: 'Third-party compromise',
};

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
  none: 'No attack (non-malicious outage)',
  unknown: 'Unknown',
};

export const STATUSES: Record<InvestigationStatus, string> = {
  investigating: 'Under investigation',
  contained: 'Contained',
  recovering: 'Recovering',
  resolved: 'Resolved',
};

export const IMPACT_LEVELS: { id: ImpactLevel; label: string; color: string }[] = [
  { id: 'high', label: 'High', color: '#84b9f3' },
  { id: 'low', label: 'Low', color: '#2370cd' },
  { id: 'none', label: 'None', color: '#2b384c' },
  { id: 'unknown', label: 'Unknown', color: HATCH },
];

export const BREACH: Record<BreachState, string> = {
  confirmed: 'Confirmed', suspected: 'Suspected, not verified', none: 'None reported', unknown: 'Unknown',
};

export const RECOVERY: { id: RecoveryStatus; label: string; color: string }[] = [
  { id: 'recovered', label: 'Recovered', color: '#84b9f3' },
  { id: 'in_progress', label: 'In progress', color: '#2370cd' },
  { id: 'not_required', label: 'No recovery needed', color: '#2b384c' },
  { id: 'unknown', label: 'Unknown', color: HATCH },
];

export const COUNTRIES: Record<string, string> = {
  AU: 'Australia', NZ: 'New Zealand', US: 'United States', GB: 'United Kingdom', CA: 'Canada',
  DE: 'Germany', FR: 'France', JP: 'Japan', SG: 'Singapore', IN: 'India', BR: 'Brazil',
  NL: 'Netherlands', KR: 'South Korea', ZA: 'South Africa', AE: 'United Arab Emirates',
};
export const countryName = (code: string) => COUNTRIES[code] ?? code;
