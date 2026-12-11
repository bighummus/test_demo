// Canonical incident record. Every view reads this shape, so a live database
// only has to return Incident[] and IncidentGroup[] from the repository (see repository.ts).
// Convention: null means "unknown / not disclosed". Never infer a value.

export type IndustryId =
  | 'government' | 'healthcare' | 'banking_insurance' | 'retail' | 'hospitality' | 'education'
  | 'technology' | 'telecommunications' | 'energy_utilities' | 'transport_logistics'
  | 'manufacturing' | 'other_critical';

/** What kind of event this is. Separate from who confirmed it and how confident we are. */
export type Classification =
  | 'confirmed_malicious'    // malicious activity confirmed
  | 'suspected_malicious'    // malicious activity suspected or claimed, not confirmed
  | 'outage_non_malicious'   // outage with a stated non-malicious cause
  | 'outage_undetermined';   // outage with no established cause; malicious activity not ruled out

/** Who has confirmed that the incident happened. */
export type ConfirmationStatus = 'organisation' | 'authority' | 'unconfirmed' | 'actor_claim';

/** Analyst confidence in the record as a whole (classification and details). */
export type IntelligenceConfidence = 'high' | 'moderate' | 'low';

export type SourceType = 'organisation' | 'regulator' | 'media' | 'researcher' | 'actor';
/** Credibility of one source, rated independently of the incident's confidence. */
export type SourceCredibility = 'official' | 'established' | 'unverified';

export interface SourceLink {
  label: string;
  url: string;
  type: SourceType;
  credibility: SourceCredibility;
  publishedDate: string; // YYYY-MM-DD
}

export interface AffectedOrganisation {
  name: string;
  country: string; // ISO 3166-1 alpha-2
  /** primary: the reporting organisation. affected: also impacted. supplier: the third party compromised. */
  role: 'primary' | 'affected' | 'supplier';
}

export type VectorId =
  | 'phishing' | 'credentials' | 'vulnerability' | 'third_party'
  | 'social_engineering' | 'misconfiguration' | 'insider' | 'external'
  | 'not_applicable' | 'unknown';

export type AttackTypeId =
  | 'ransomware' | 'data_theft' | 'ddos' | 'bec' | 'skimming'
  | 'account_takeover' | 'espionage' | 'data_exposure' | 'insider_misuse'
  | 'none' | 'unknown';

export type InvestigationStatus = 'investigating' | 'contained' | 'recovering' | 'resolved';
export type ImpactLevel = 'high' | 'low' | 'none' | 'unknown';
export type BreachState = 'confirmed' | 'suspected' | 'none' | 'unknown';
export type RecoveryStatus = 'recovered' | 'in_progress' | 'not_required' | 'unknown';

/** 0 none, 1 limited, 2 significant, 3 severe. null = not yet established. */
export type FactorScore = 0 | 1 | 2 | 3;
export interface SeverityFactors {
  criticalServiceDisruption: FactorScore | null;
  dataSensitivity: FactorScore | null;       // sensitivity of the data, not the number of records
  operationalImpact: FactorScore | null;
  downstreamConsequences: FactorScore | null;
}

/**
 * A campaign, vulnerability or third-party compromise that several incidents share.
 * Linking never merges records: each incident keeps its own organisations, dates and impact.
 */
export type GroupKind = 'campaign' | 'vulnerability' | 'third_party';
export interface IncidentGroup {
  id: string;
  kind: GroupKind;
  name: string;
  description: string;
}

export interface Incident {
  id: string;
  /** First entry is the primary organisation. */
  organisations: AffectedOrganisation[];
  /** Countries where organisations or individuals are affected. */
  countries: string[];
  industry: IndustryId;

  occurredDate: string | null;      // when the incident happened, if known
  disclosureDate: string;           // first public disclosure
  latestDevelopmentDate: string;    // most recent public development
  latestDevelopment: string;
  lastUpdated: string;              // ISO 8601 timestamp of this record's last edit

  classification: Classification;
  confirmation: ConfirmationStatus;
  intelligenceConfidence: IntelligenceConfidence;
  sources: SourceLink[];

  initialAccessVector: VectorId;
  attackType: AttackTypeId;
  summary: string;
  operationalImpact: string;
  dataExposure: string;
  investigationStatus: InvestigationStatus;

  dataBreach: BreachState;
  thirdPartyCompromise: boolean;
  identityCompromise: boolean;
  aiRelated: boolean;
  aiDetail: string | null;
  threatActor: string | null;
  exploitedVulnerability: { id: string; product: string } | null;
  /** IDs of IncidentGroup records this incident is linked to. */
  relatedGroupIds: string[];

  impact: { confidentiality: ImpactLevel; integrity: ImpactLevel; availability: ImpactLevel };
  severityFactors: SeverityFactors;
  affectedIndividuals: number | null;
  recordsExposed: number | null;
  downtimeHours: number | null;
  financialImpactUsd: number | null;
  recoveryStatus: RecoveryStatus;
  isSynthetic: boolean;
}
