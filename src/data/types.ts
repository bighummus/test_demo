// Canonical incident record. Every view reads this shape, so a live database
// only has to return Incident[] from the repository (see repository.ts).
// Convention: null means "unknown / not disclosed". Never infer a value.

export type IndustryId =
  | 'government' | 'retail' | 'technology' | 'energy'
  | 'education' | 'health' | 'finance' | 'transport';

export type Classification = 'confirmed' | 'suspected' | 'outage';

export type VectorId =
  | 'phishing' | 'credentials' | 'vulnerability' | 'third_party'
  | 'social_engineering' | 'misconfiguration' | 'insider' | 'external'
  | 'not_applicable' | 'unknown';

export type AttackTypeId =
  | 'ransomware' | 'data_theft' | 'ddos' | 'bec' | 'skimming'
  | 'account_takeover' | 'espionage' | 'data_exposure' | 'insider_misuse'
  | 'none' | 'unknown';

export type InvestigationStatus = 'investigating' | 'contained' | 'recovering' | 'resolved';
export type Confidence = 'confirmed' | 'likely' | 'possible';
export type ImpactLevel = 'high' | 'low' | 'none' | 'unknown';
export type BreachState = 'confirmed' | 'suspected' | 'none' | 'unknown';
export type RecoveryStatus = 'recovered' | 'in_progress' | 'not_required' | 'unknown';

export interface SourceLink { label: string; url: string }

export interface Incident {
  id: string;
  organisation: string;
  country: string;            // ISO 3166-1 alpha-2
  industry: IndustryId;
  disclosureDate: string;     // YYYY-MM-DD
  incidentDate: string | null;
  classification: Classification;
  initialAccessVector: VectorId;
  attackType: AttackTypeId;
  summary: string;
  operationalImpact: string;
  dataExposure: string;
  investigationStatus: InvestigationStatus;
  sources: SourceLink[];
  lastUpdated: string;        // ISO 8601 timestamp
  confidence: Confidence;

  dataBreach: BreachState;
  thirdPartyCompromise: boolean;
  identityCompromise: boolean;
  aiRelated: boolean;
  aiDetail: string | null;
  threatActor: string | null;
  exploitedVulnerability: { id: string; product: string } | null;

  impact: { confidentiality: ImpactLevel; integrity: ImpactLevel; availability: ImpactLevel };
  affectedIndividuals: number | null;
  recordsExposed: number | null;
  downtimeHours: number | null;
  financialImpactUsd: number | null;
  recoveryStatus: RecoveryStatus;
  isSynthetic: boolean;
}
