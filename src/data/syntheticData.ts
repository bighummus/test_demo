// SYNTHETIC DEMONSTRATION DATA.
// Every organisation, threat actor, campaign, vulnerability ID, figure and source link below
// is invented. Nothing here describes a real incident. The generator is seeded, so the
// dataset is identical on every load.

import type {
  AffectedOrganisation, AttackTypeId, BreachState, Classification, ConfirmationStatus, FactorScore,
  ImpactLevel, Incident, IncidentGroup, IndustryId, InvestigationStatus, RecoveryStatus, SourceLink, VectorId,
} from './types';

/** The "today" the demo dataset is anchored to. Date presets count back from here. */
export const DEMO_AS_AT = '2026-12-11';
const WINDOW_DAYS = 90;
const COUNT = 120;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ORGS: Record<IndustryId, string[]> = {
  government: ['Department of Civic Records', 'Harbour City Council', 'National Licensing Authority', 'Office of Regional Services', 'Northfield Shire Council', 'State Revenue Office (Demo)', 'Ministry of Community Housing', 'Courts Administration Service', 'Border Permits Agency', 'Parliamentary Services Office'],
  healthcare: ['Meridian Health', 'Rosewood Aged Care', 'Clearview Pathology', 'Summit Fertility Clinics', 'Bayside Regional Hospital', 'Harrow Medical Group', 'Evergreen Mental Health', 'Wattle Park Private Hospital', 'Linden Diagnostics', 'Sunhaven Aged Care'],
  banking_insurance: ['Calloway Bank', 'Tarrant Mutual', 'Fairhaven Insurance', 'Redgum Credit Union', 'Sterling Super Fund', 'Oakline Pet Insurance', 'Marlowe Securities', 'Pacific Trust Bank', 'Beacon Lending', 'Windsor Wealth'],
  retail: ['Brightmart Group', 'Juniper Grocers', 'Halcyon Outdoor', 'Copperleaf Homewares', 'Pinnacle Electronics', 'Larkspur Fashion', 'Greenway Liquor', 'Corner Pantry Co'],
  hospitality: ['Kestrel Hotels', 'Tidewater Resorts', 'Stonebridge Cinemas', 'Saffron Table Restaurants', 'Bluewater Casino & Resort', 'Wayfarer Lodges', 'Summit Events Group'],
  education: ['Westmere University', 'Lakeside Institute of Technology', 'Hollis College', 'Eastbrook University', 'Northern Schools Network', 'Calder Polytechnic', 'St Aldwyn Grammar', 'Open Learning Collective'],
  technology: ['Altavia Cloud', 'Brindle Payments Tech', 'Lumenbyte Hosting', 'Cascade Data Centres', 'Fernhill SaaS', 'Tessera Analytics', 'Nimbus Workspace', 'Arclight Software'],
  telecommunications: ['Northwind Telecom', 'Orbitel Networks', 'Skyreach Mobile', 'Coastline Broadband', 'Pacific Fibre Co', 'Unity Wireless', 'Relay Satellite Services'],
  energy_utilities: ['Southern Grid Networks', 'Ridgeline Water', 'Aurora Gas Distribution', 'Bluegum Energy Retail', 'Kingsford Renewables', 'Coastal Power Co', 'Ironbark Pipelines', 'Valley Water Authority'],
  transport_logistics: ['Transcoast Freight', 'Skylark Airways', 'Metro Rail Operations', 'Harbourline Ports', 'Swiftparcel Logistics', 'Overland Bus Group', 'Anchor Shipping', 'Crosscity Tollways'],
  manufacturing: ['Forgewell Steel', 'Harlan Automotive Components', 'Delta Packaging', 'Pioneer Agri Machinery', 'Castleton Pharmaceuticals', 'Brightline Foods Processing', 'Northgate Building Products'],
  other_critical: ['National Emergency Dispatch (Demo)', 'Capital Airport Corporation', 'Central Clearing House (Demo)', 'Riverbend Wastewater', 'Unified Food Distribution Hub', 'Sentinel Data Exchange', 'Metro Traffic Control Centre'],
};

// Sectors where a service outage is a disruption to an essential service.
const CRITICAL_SERVICE: IndustryId[] = ['healthcare', 'energy_utilities', 'telecommunications', 'transport_logistics', 'banking_insurance', 'government', 'other_critical'];
// Sectors that typically hold more sensitive personal data.
const SENSITIVE_DATA: IndustryId[] = ['healthcare', 'banking_insurance', 'government'];

const COUNTRY_WEIGHTS: [string, number][] = [
  ['AU', 16], ['US', 14], ['GB', 8], ['NZ', 5], ['CA', 5], ['DE', 5], ['FR', 4], ['JP', 4],
  ['SG', 4], ['IN', 4], ['BR', 3], ['NL', 3], ['KR', 3], ['ZA', 2], ['AE', 2],
];

const ACTORS = ['ONYX LOCUST', 'VELVET HARRIER', 'COBALT WREN', 'GreyLantern', 'Saltmarsh Group', 'RustMoth'];

const VULNS = [
  { id: 'DEMO-CVE-2026-0142', product: 'Edge VPN appliance (pre-auth remote code execution)' },
  { id: 'DEMO-CVE-2026-0388', product: 'Managed file transfer server (SQL injection)' },
  { id: 'DEMO-CVE-2026-0517', product: 'Web application firewall (authentication bypass)' },
  { id: 'DEMO-CVE-2025-0921', product: 'Hypervisor management console (privilege escalation)' },
  { id: 'DEMO-CVE-2026-0660', product: 'E-commerce platform plugin (arbitrary file upload)' },
];

const SUPPLIER_EVENTS = [
  { id: 'TP-01', supplier: 'Halden Managed Services', country: 'US', name: 'Halden Managed Services remote access compromise', description: 'Attackers used a managed service provider\'s remote access tooling to reach its customers.' },
  { id: 'TP-02', supplier: 'Quillstack Software', country: 'GB', name: 'Quillstack file transfer platform data theft', description: 'Data taken from a hosted file transfer platform used by many organisations.' },
  { id: 'TP-03', supplier: 'Vantis Identity', country: 'AU', name: 'Vantis Identity support system breach', description: 'Customer support system of an identity provider accessed, exposing customer session data.' },
];

const CAMPAIGNS = [
  { id: 'CMP-01', name: 'Help desk impersonation campaign', description: 'Callers impersonate staff to IT help desks to reset credentials, then steal data for extortion.' },
  { id: 'CMP-02', name: 'Edge device intrusion campaign', description: 'Long-running access to network edge devices across government and infrastructure operators.' },
  { id: 'CMP-03', name: 'Executive voice-clone payment fraud', description: 'AI-generated executive voices used on calls to authorise urgent transfers.' },
  { id: 'CMP-04', name: 'Coordinated DDoS wave', description: 'Traffic floods against public-facing services, claimed on the same channel.' },
];

export const SYNTHETIC_GROUPS: IncidentGroup[] = [
  ...CAMPAIGNS.map((c) => ({ ...c, kind: 'campaign' as const })),
  ...VULNS.map((v) => ({ id: v.id, kind: 'vulnerability' as const, name: v.id, description: v.product })),
  ...SUPPLIER_EVENTS.map((e) => ({ id: e.id, kind: 'third_party' as const, name: e.name, description: e.description })),
];

type F = FactorScore | null;

interface Scenario {
  w: number;
  recentBoost?: number; // weight multiplier in the latest 30 days, to give the demo a visible trend
  industries?: IndustryId[];
  classification: Classification;
  confirmation: ConfirmationStatus[];
  vector: VectorId;
  attackType: AttackTypeId;
  cia: [ImpactLevel, ImpactLevel, ImpactLevel];
  breach: BreachState;
  /** Base severity inputs: [operational impact, data sensitivity, downstream consequences, service disruption]. */
  sev: [F, F, F, F];
  thirdParty?: boolean;
  identity?: boolean;
  ai?: string;
  vuln?: boolean;
  campaign?: [string, number]; // [campaign id, chance]
  multiOrg?: number;           // chance of additional affected organisations
  actorChance?: number;
  downtime?: [number, number];
  people?: [number, number];
  money?: [number, number];
  summary: string;
  impact: string;
  exposure: string;
}

const ORG_OR_AUTH: ConfirmationStatus[] = ['organisation', 'organisation', 'organisation', 'authority'];

const SCENARIOS: Scenario[] = [
  { w: 7, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'vulnerability', attackType: 'ransomware', cia: ['high', 'high', 'high'], breach: 'confirmed', sev: [3, 2, 1, 3], vuln: true, actorChance: 0.6, downtime: [72, 480], people: [4000, 900000], money: [800000, 24000000],
    summary: 'Ransomware encrypted core servers after attackers exploited an unpatched internet-facing system.',
    impact: 'Core systems encrypted. Staff moved to manual processes and customer-facing services were unavailable.',
    exposure: 'Personal and operational data copied before encryption. Extortion demand received.' },
  { w: 5, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'phishing', attackType: 'ransomware', cia: ['high', 'high', 'high'], breach: 'suspected', sev: [2, null, 1, 2], actorChance: 0.4, downtime: [48, 300], people: [1000, 200000], money: [300000, 9000000],
    summary: 'Ransomware deployed after a staff member opened a phishing attachment.',
    impact: 'File shares and scheduling systems offline. Partial service through backup procedures.',
    exposure: 'Data theft claimed by the attacker but not yet verified by the organisation.' },
  { w: 10, recentBoost: 2, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'third_party', attackType: 'data_theft', cia: ['high', 'none', 'none'], breach: 'confirmed', sev: [0, 2, 2, 0], thirdParty: true, multiOrg: 0.35, actorChance: 0.3, people: [8000, 5000000],
    summary: 'Customer data taken from a third-party platform used by the organisation.',
    impact: 'No disruption to the organisation\'s own systems. Supplier access suspended during review.',
    exposure: 'Names, contact details and account references held by the supplier.' },
  { w: 7, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'credentials', attackType: 'data_theft', cia: ['high', 'low', 'none'], breach: 'confirmed', sev: [1, 2, 1, 0], identity: true, actorChance: 0.35, people: [2000, 1500000],
    summary: 'Attackers used valid credentials without multi-factor authentication to copy data from a cloud data store.',
    impact: 'Affected accounts disabled and credentials rotated. Services continued.',
    exposure: 'Names, dates of birth, contact details and identity document numbers.' },
  { w: 5, recentBoost: 2, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'social_engineering', attackType: 'data_theft', cia: ['high', 'low', 'low'], breach: 'confirmed', sev: [2, 2, 1, 1], identity: true, campaign: ['CMP-01', 0.7], actorChance: 0.5, downtime: [4, 60], people: [5000, 800000],
    summary: 'Caller impersonated an employee to the IT help desk, reset credentials and took data for extortion.',
    impact: 'Identity systems locked down. Staff sign-in disrupted while accounts were re-verified.',
    exposure: 'Internal documents and customer records. Leak threatened.' },
  { w: 6, industries: ['banking_insurance', 'government', 'technology', 'telecommunications', 'transport_logistics', 'energy_utilities', 'other_critical'], classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'external', attackType: 'ddos', cia: ['none', 'none', 'high'], breach: 'none', sev: [1, 0, 0, 2], campaign: ['CMP-04', 0.5], multiOrg: 0.3, actorChance: 0.3, downtime: [1, 14],
    summary: 'Sustained traffic flood made public websites and online services unreachable.',
    impact: 'Public website, portal and mobile app unavailable or degraded.',
    exposure: 'None. No intrusion into internal systems.' },
  { w: 5, industries: ['retail', 'hospitality', 'banking_insurance', 'technology', 'telecommunications', 'education'], classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'credentials', attackType: 'account_takeover', cia: ['high', 'low', 'none'], breach: 'confirmed', sev: [1, 1, 0, 0], identity: true, people: [500, 90000],
    summary: 'Customer accounts accessed using passwords reused from unrelated breaches.',
    impact: 'Forced password resets. Loyalty and stored-value features paused.',
    exposure: 'Profile details of the accounts accessed. Payment card data not exposed.' },
  { w: 4, classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'phishing', attackType: 'bec', cia: ['low', 'high', 'none'], breach: 'none', sev: [1, 0, 0, 0], identity: true, money: [40000, 3200000],
    summary: 'Compromised mailbox used to redirect a supplier payment to an attacker-controlled account.',
    impact: 'Payment runs paused while bank details were re-verified.',
    exposure: 'Contents of one mailbox. Wider data access not indicated.' },
  { w: 3, industries: ['retail', 'hospitality', 'transport_logistics', 'education'], classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'vulnerability', attackType: 'skimming', cia: ['high', 'high', 'low'], breach: 'confirmed', sev: [2, 2, 0, 1], vuln: true, downtime: [12, 96], people: [600, 60000],
    summary: 'Malicious script on the checkout page captured payment card details as customers entered them.',
    impact: 'Online store taken offline while the checkout was rebuilt.',
    exposure: 'Card numbers, names, addresses and emails entered at checkout during the exposure window.' },
  { w: 4, industries: ['government', 'telecommunications', 'energy_utilities', 'manufacturing', 'other_critical'], classification: 'confirmed_malicious', confirmation: ['authority', 'authority', 'organisation'], vector: 'vulnerability', attackType: 'espionage', cia: ['high', 'low', 'none'], breach: 'unknown', sev: [0, null, 2, 0], vuln: true, campaign: ['CMP-02', 0.8], actorChance: 0.85,
    summary: 'Long-running unauthorised access found on network edge devices, consistent with intelligence collection.',
    impact: 'No service disruption. Affected devices replaced and credentials reset.',
    exposure: 'Unknown. Scope of data accessed has not been established.' },
  { w: 4, classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'misconfiguration', attackType: 'data_exposure', cia: ['high', 'none', 'none'], breach: 'confirmed', sev: [0, 2, 0, 0], people: [300, 400000],
    summary: 'Internet-exposed storage was accessed and copied by an unauthorised party.',
    impact: 'None. Storage access corrected on notification.',
    exposure: 'Documents containing personal information were downloaded.' },
  { w: 3, classification: 'confirmed_malicious', confirmation: ORG_OR_AUTH, vector: 'insider', attackType: 'insider_misuse', cia: ['high', 'low', 'none'], breach: 'confirmed', sev: [0, 2, 0, 0], people: [50, 12000],
    summary: 'A staff member accessed and exported records outside their role.',
    impact: 'None. Access removed and matter referred to authorities.',
    exposure: 'Records viewed or exported by one employee.' },
  { w: 3, recentBoost: 2.5, industries: ['banking_insurance', 'retail', 'energy_utilities', 'transport_logistics', 'technology', 'manufacturing'], classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'social_engineering', attackType: 'bec', cia: ['none', 'high', 'none'], breach: 'none', sev: [1, 0, 0, 0], identity: true, campaign: ['CMP-03', 0.6], money: [150000, 6000000],
    ai: 'AI-generated voice clone of a senior executive used on a call to authorise an urgent transfer.',
    summary: 'Finance staff approved a transfer after a call using a cloned executive voice.',
    impact: 'Payment approval process suspended and re-issued with call-back verification.',
    exposure: 'None reported.' },
  { w: 3, recentBoost: 2.5, industries: ['retail', 'hospitality', 'banking_insurance', 'technology', 'government', 'healthcare'], classification: 'confirmed_malicious', confirmation: ['organisation'], vector: 'misconfiguration', attackType: 'data_exposure', cia: ['high', 'low', 'none'], breach: 'confirmed', sev: [1, 1, 0, 0], people: [100, 40000],
    ai: 'Prompt injection against a customer-facing AI assistant with excessive access to back-end records.',
    summary: 'Crafted prompts caused a customer service AI assistant to return other customers\' records.',
    impact: 'AI assistant withdrawn from service pending redesign of its data access.',
    exposure: 'Order and contact details of other customers returned in chat responses.' },
  { w: 6, classification: 'suspected_malicious', confirmation: ['actor_claim'], vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'none'], breach: 'suspected', sev: [0, null, null, 0], actorChance: 0.5,
    summary: 'A criminal forum post claims to be selling data from the organisation. The claim is unverified.',
    impact: 'No disruption reported.',
    exposure: 'Claimed by the seller, not verified by the organisation.' },
  { w: 7, classification: 'suspected_malicious', confirmation: ['organisation', 'organisation', 'unconfirmed'], vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'low'], breach: 'unknown', sev: [1, null, null, 1],
    summary: 'Unusual activity detected on IT systems. Whether access was unauthorised is under investigation.',
    impact: 'Some systems isolated as a precaution. Limited service delays.',
    exposure: 'Unknown. The organisation has not confirmed whether data was accessed.' },
  { w: 4, classification: 'suspected_malicious', confirmation: ['organisation', 'unconfirmed'], vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'high'], breach: 'unknown', sev: [2, null, null, 2], downtime: [6, 72],
    summary: 'Systems taken offline pre-emptively after a suspected intrusion. Malicious activity not confirmed.',
    impact: 'Website and internal systems offline by the organisation\'s own decision.',
    exposure: 'Unknown.' },
  { w: 4, classification: 'outage_non_malicious', confirmation: ['organisation'], vector: 'not_applicable', attackType: 'none', cia: ['none', 'none', 'high'], breach: 'none', sev: [3, 0, 2, 3], multiOrg: 0.5, downtime: [2, 30],
    summary: 'Faulty vendor software update caused widespread system failures. The vendor confirmed the cause.',
    impact: 'Front-line systems and payment terminals unavailable until the update was rolled back.',
    exposure: 'None.' },
  { w: 3, classification: 'outage_non_malicious', confirmation: ['organisation'], vector: 'not_applicable', attackType: 'none', cia: ['none', 'none', 'high'], breach: 'none', sev: [2, 0, 2, 2], multiOrg: 0.4, downtime: [1, 16],
    summary: 'Cloud provider regional failure interrupted hosted services. The provider attributed it to a power fault.',
    impact: 'Customer-facing applications unavailable for the duration of the provider outage.',
    exposure: 'None.' },
  { w: 3, classification: 'outage_non_malicious', confirmation: ['organisation'], vector: 'not_applicable', attackType: 'none', cia: ['none', 'low', 'high'], breach: 'none', sev: [2, 0, 1, 2], downtime: [1, 10],
    summary: 'Network configuration change caused an outage. The organisation attributes it to human error.',
    impact: 'Core network services unavailable. Some transactions delayed or duplicated.',
    exposure: 'None.' },
  { w: 4, classification: 'outage_undetermined', confirmation: ['organisation', 'unconfirmed'], vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'high'], breach: 'unknown', sev: [3, null, 2, 3], multiOrg: 0.25, downtime: [3, 48],
    summary: 'Widespread service outage. No cause has been stated and malicious activity has not been ruled out.',
    impact: 'Core services unavailable to customers and staff.',
    exposure: 'Unknown. No statement on data.' },
  { w: 4, classification: 'outage_undetermined', confirmation: ['organisation', 'unconfirmed', 'unconfirmed'], vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'high'], breach: 'unknown', sev: [2, null, 1, 2], downtime: [1, 20],
    summary: 'Online services and payments unavailable. The cause is under investigation.',
    impact: 'Online channels and payment processing unavailable or intermittent.',
    exposure: 'Unknown. No statement on data.' },
];

function isoDay(d: Date) { return d.toISOString().slice(0, 10); }
function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}
const clamp3 = (n: number) => Math.max(0, Math.min(3, n)) as FactorScore;

export function generateSyntheticIncidents(): Incident[] {
  const rand = mulberry32(20261211);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const between = (min: number, max: number) => min + rand() * (max - min);
  // Log-uniform so figures span orders of magnitude, then rounded to look like reported numbers.
  const logBetween = ([min, max]: [number, number]) => {
    const v = Math.exp(between(Math.log(min), Math.log(max)));
    const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1));
    return Math.round(v / mag) * mag;
  };
  const weighted = <T,>(items: T[], weight: (t: T) => number) => {
    const total = items.reduce((s, t) => s + weight(t), 0);
    let r = rand() * total;
    for (const t of items) { r -= weight(t); if (r <= 0) return t; }
    return items[items.length - 1];
  };

  const industries = Object.keys(ORGS) as IndustryId[];
  const queues = Object.fromEntries(industries.map((i) => [i, [...ORGS[i]].sort(() => rand() - 0.5)])) as Record<IndustryId, string[]>;
  const orgCountry = new Map<string, string>();
  const countryOf = (name: string) => {
    if (!orgCountry.has(name)) orgCountry.set(name, weighted(COUNTRY_WEIGHTS, (c) => c[1])[0]);
    return orgCountry.get(name)!;
  };
  const out: Incident[] = [];

  for (let n = 0; n < COUNT; n++) {
    // Slightly more incidents in recent weeks.
    const age = Math.floor(Math.pow(rand(), 1.25) * WINDOW_DAYS);
    const recent = age < 30;
    const sc = weighted(SCENARIOS, (s) => s.w * (recent && s.recentBoost ? s.recentBoost : 1));
    const ind = pick(sc.industries ?? industries);
    const queue = queues[ind];
    const primary = queue.length ? queue.shift()! : pick(ORGS[ind]);
    const id = `CP-${String(n + 1).padStart(4, '0')}`;
    const outage = sc.classification === 'outage_non_malicious' || sc.classification === 'outage_undetermined';

    // Organisations and countries
    const organisations: AffectedOrganisation[] = [{ name: primary, country: countryOf(primary), role: 'primary' }];
    if (sc.multiOrg && rand() < sc.multiOrg) {
      const others = ORGS[ind].filter((o) => o !== primary).sort(() => rand() - 0.5).slice(0, 1 + Math.floor(rand() * 2));
      for (const o of others) organisations.push({ name: o, country: countryOf(o), role: 'affected' });
    }
    const relatedGroupIds: string[] = [];
    if (sc.thirdParty) {
      const ev = pick(SUPPLIER_EVENTS);
      organisations.push({ name: ev.supplier, country: ev.country, role: 'supplier' });
      relatedGroupIds.push(ev.id);
    }
    const countries = [...new Set(organisations.filter((o) => o.role !== 'supplier').map((o) => o.country))];
    if (rand() < 0.12) { const extra = weighted(COUNTRY_WEIGHTS, (c) => c[1])[0]; if (!countries.includes(extra)) countries.push(extra); }

    // Dates
    const disclosureDate = addDays(DEMO_AS_AT, -age);
    const occurredDate = rand() < 0.18 ? null : addDays(disclosureDate, -Math.floor(outage ? rand() * 2 : rand() * rand() * 24));

    let status: InvestigationStatus;
    if (sc.classification === 'outage_non_malicious') status = age < 2 ? 'recovering' : 'resolved';
    else if (sc.classification === 'outage_undetermined') status = age < 2 ? 'recovering' : pick(['resolved', 'investigating', 'investigating']);
    else if (age < 7) status = 'investigating';
    else if (age < 21) status = pick(['investigating', 'investigating', 'contained', 'recovering']);
    else if (age < 45) status = pick(['investigating', 'contained', 'recovering', 'resolved']);
    else status = pick(['resolved', 'resolved', 'resolved', 'recovering', 'investigating']);

    let latestDevelopment: string;
    if (sc.classification === 'outage_non_malicious') latestDevelopment = status === 'resolved' ? 'Services restored. Post-incident review announced.' : 'Restoration in progress.';
    else if (sc.classification === 'outage_undetermined') latestDevelopment = status === 'recovering' ? 'Outage continuing. No cause stated.' : status === 'resolved' ? 'Services restored. The organisation closed its review without publishing a cause.' : 'Services restored. Cause still under investigation; malicious activity neither confirmed nor ruled out.';
    else if (status === 'investigating') latestDevelopment = pick(['Initial disclosure. No further public update.', 'Regulator confirmed it has been notified.', 'External forensic investigators engaged.']);
    else if (status === 'contained') latestDevelopment = pick(['Organisation states the incident is contained.', 'Affected individuals are being notified.']);
    else if (status === 'recovering') latestDevelopment = 'Phased restoration of systems under way.';
    else latestDevelopment = pick(['Investigation closed. Final notifications issued.', 'Post-incident review published.']);
    const devOffset = latestDevelopment.startsWith('Initial') ? 0 : Math.min(age, 1 + Math.floor(rand() * 20));
    const latestDevelopmentDate = addDays(disclosureDate, devOffset);
    const lastUpdated = `${latestDevelopmentDate}T${String(7 + Math.floor(rand() * 12)).padStart(2, '0')}:${pick(['00', '15', '30', '45'])}:00Z`;

    const availability = sc.cia[2];
    let recoveryStatus: RecoveryStatus;
    if (availability === 'none') recoveryStatus = 'not_required';
    else if (status === 'resolved') recoveryStatus = 'recovered';
    else if (status === 'investigating' && sc.classification === 'suspected_malicious') recoveryStatus = 'unknown';
    else if (status === 'investigating' && sc.classification === 'outage_undetermined') recoveryStatus = 'recovered';
    else recoveryStatus = 'in_progress';

    // Figures
    const disclosed = (chance: number) => rand() < chance;
    const affected = sc.people && disclosed(0.62) ? logBetween(sc.people) : null;
    const records = affected !== null && disclosed(0.55) ? Math.round(affected * between(1, 4.5) / 100) * 100 || affected : null;
    const downtime = sc.downtime && disclosed(0.8) ? Math.max(1, Math.round(between(sc.downtime[0], sc.downtime[1]))) : null;
    const money = sc.money && disclosed(sc.attackType === 'bec' ? 0.75 : 0.3) ? logBetween(sc.money) : null;
    const actor = sc.actorChance && rand() < sc.actorChance ? pick(ACTORS) : null;
    const vuln = sc.vuln && rand() < 0.7 ? pick(VULNS) : null;
    if (vuln) relatedGroupIds.push(vuln.id);
    if (sc.campaign && rand() < sc.campaign[1]) relatedGroupIds.push(sc.campaign[0]);

    // Severity factors. Rated from the scenario and sector, never from record counts.
    const [ops, data, down, disruption] = sc.sev;
    const jitter = () => (rand() < 0.25 ? -1 : 0);
    const severityFactors = {
      criticalServiceDisruption: disruption === null ? null : clamp3(CRITICAL_SERVICE.includes(ind) ? disruption : disruption - 2),
      dataSensitivity: data === null ? null : clamp3(data >= 1 && SENSITIVE_DATA.includes(ind) ? data + 1 : data),
      operationalImpact: ops === null ? null : clamp3(ops + (ops > 0 ? jitter() : 0)),
      downstreamConsequences: down === null ? null : clamp3(down + (organisations.length > 1 ? 1 : 0) + (down > 0 ? jitter() : 0)),
    };

    // Confirmation, sources and confidence are separate judgements.
    const confirmation = pick(sc.confirmation);
    const base = `https://example.com/demo/${id.toLowerCase()}`;
    const sources: SourceLink[] = [];
    if (confirmation === 'organisation' || confirmation === 'authority') sources.push({ label: 'Organisation statement (synthetic)', url: `${base}/statement`, type: 'organisation', credibility: 'official', publishedDate: disclosureDate });
    if (confirmation === 'authority') sources.push({ label: 'Regulator notice (synthetic)', url: `${base}/regulator`, type: 'regulator', credibility: 'official', publishedDate: addDays(disclosureDate, Math.min(age, 1)) });
    if (confirmation === 'actor_claim') sources.push({ label: 'Criminal forum post (synthetic)', url: `${base}/claim`, type: 'actor', credibility: 'unverified', publishedDate: disclosureDate });
    if (confirmation === 'unconfirmed' || rand() < 0.55) sources.push({ label: 'Media report (synthetic)', url: `${base}/media`, type: 'media', credibility: confirmation === 'unconfirmed' && rand() < 0.4 ? 'unverified' : 'established', publishedDate: disclosureDate });
    if (!outage && rand() < 0.2) sources.push({ label: 'Security researcher analysis (synthetic)', url: `${base}/research`, type: 'researcher', credibility: 'established', publishedDate: latestDevelopmentDate });

    const official = sources.some((s) => s.credibility === 'official');
    const intelligenceConfidence =
      confirmation === 'actor_claim' ? 'low'
      : !official ? (sources.some((s) => s.credibility === 'established') ? 'moderate' : 'low')
      : sc.classification === 'suspected_malicious' || sc.classification === 'outage_undetermined' ? 'moderate'
      : sources.length > 1 ? 'high' : pick(['high', 'moderate'] as const);

    out.push({
      id, organisations, countries, industry: ind,
      occurredDate, disclosureDate, latestDevelopmentDate, latestDevelopment, lastUpdated,
      classification: sc.classification, confirmation, intelligenceConfidence, sources,
      initialAccessVector: sc.vector,
      attackType: sc.attackType,
      summary: sc.summary,
      operationalImpact: sc.impact,
      dataExposure: sc.exposure,
      investigationStatus: status,
      dataBreach: sc.breach,
      thirdPartyCompromise: !!sc.thirdParty,
      identityCompromise: !!sc.identity,
      aiRelated: !!sc.ai,
      aiDetail: sc.ai ?? null,
      threatActor: actor,
      exploitedVulnerability: vuln,
      relatedGroupIds,
      impact: { confidentiality: sc.cia[0], integrity: sc.cia[1], availability: sc.cia[2] },
      severityFactors,
      affectedIndividuals: affected,
      recordsExposed: records,
      downtimeHours: downtime,
      financialImpactUsd: money,
      recoveryStatus,
      isSynthetic: true,
    });
  }
  return out.sort((a, b) => (a.disclosureDate < b.disclosureDate ? 1 : a.disclosureDate > b.disclosureDate ? -1 : a.id.localeCompare(b.id)));
}
