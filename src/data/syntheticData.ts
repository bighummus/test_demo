// SYNTHETIC DEMONSTRATION DATA.
// Every organisation, threat actor, vulnerability ID, figure and source link below is
// invented. Nothing here describes a real incident. The generator is seeded, so the
// dataset is identical on every load.

import type {
  AttackTypeId, BreachState, Classification, ImpactLevel, Incident, IndustryId,
  InvestigationStatus, RecoveryStatus, VectorId,
} from './types';

/** The "today" the demo dataset is anchored to. Date presets count back from here. */
export const DEMO_AS_AT = '2026-12-11';
const WINDOW_DAYS = 90;
const COUNT = 96;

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
  retail: ['Brightmart Group', 'Kestrel Hotels', 'Juniper Grocers', 'Halcyon Outdoor', 'Copperleaf Homewares', 'Tidewater Resorts', 'Pinnacle Electronics', 'Larkspur Fashion', 'Greenway Liquor', 'Stonebridge Cinemas'],
  technology: ['Altavia Cloud', 'Northwind Telecom', 'Quillstack Software', 'Brindle Payments Tech', 'Orbitel Networks', 'Lumenbyte Hosting', 'Cascade Data Centres', 'Fernhill SaaS', 'Vantis Identity', 'Halden Managed Services'],
  energy: ['Southern Grid Networks', 'Ridgeline Water', 'Aurora Gas Distribution', 'Bluegum Energy Retail', 'Kingsford Renewables', 'Coastal Power Co', 'Ironbark Pipelines', 'Valley Water Authority'],
  education: ['Westmere University', 'Lakeside Institute of Technology', 'Hollis College', 'Eastbrook University', 'Northern Schools Network', 'Calder Polytechnic', 'St Aldwyn Grammar', 'Open Learning Collective'],
  health: ['Meridian Health', 'Rosewood Aged Care', 'Clearview Pathology', 'Summit Fertility Clinics', 'Bayside Regional Hospital', 'Harrow Medical Group', 'Evergreen Mental Health', 'Wattle Park Private Hospital', 'Linden Diagnostics', 'Sunhaven Aged Care'],
  finance: ['Calloway Bank', 'Tarrant Mutual', 'Fairhaven Insurance', 'Redgum Credit Union', 'Sterling Super Fund', 'Oakline Pet Insurance', 'Marlowe Securities', 'Pacific Trust Bank', 'Beacon Lending', 'Windsor Wealth'],
  transport: ['Transcoast Freight', 'Skylark Airways', 'Metro Rail Operations', 'Harbourline Ports', 'Swiftparcel Logistics', 'Overland Bus Group', 'Anchor Shipping', 'Crosscity Tollways'],
};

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

interface Scenario {
  w: number;
  recentBoost?: number; // weight multiplier in the latest 30 days, to give the demo a visible trend
  industries?: IndustryId[];
  classification: Classification;
  vector: VectorId;
  attackType: AttackTypeId;
  cia: [ImpactLevel, ImpactLevel, ImpactLevel];
  breach: BreachState;
  thirdParty?: boolean;
  identity?: boolean;
  ai?: string;
  vuln?: boolean;
  actorChance?: number;
  downtime?: [number, number];
  people?: [number, number];
  money?: [number, number];
  summary: string;
  impact: string;
  exposure: string;
}

const SCENARIOS: Scenario[] = [
  { w: 8, classification: 'confirmed', vector: 'vulnerability', attackType: 'ransomware', cia: ['high', 'high', 'high'], breach: 'confirmed', vuln: true, actorChance: 0.6, downtime: [72, 480], people: [4000, 900000], money: [800000, 24000000],
    summary: 'Ransomware encrypted core servers after attackers exploited an unpatched internet-facing system.',
    impact: 'Core systems encrypted. Staff moved to manual processes and customer-facing services were unavailable.',
    exposure: 'Personal and operational data copied before encryption. Extortion demand received.' },
  { w: 6, classification: 'confirmed', vector: 'phishing', attackType: 'ransomware', cia: ['high', 'high', 'high'], breach: 'suspected', actorChance: 0.4, downtime: [48, 300], people: [1000, 200000], money: [300000, 9000000],
    summary: 'Ransomware deployed after a staff member opened a phishing attachment.',
    impact: 'File shares and scheduling systems offline. Partial service through backup procedures.',
    exposure: 'Data theft claimed by the attacker but not yet verified by the organisation.' },
  { w: 9, recentBoost: 2.2, classification: 'confirmed', vector: 'third_party', attackType: 'data_theft', cia: ['high', 'none', 'none'], breach: 'confirmed', thirdParty: true, actorChance: 0.3, people: [8000, 5000000],
    summary: 'Customer data taken from a third-party platform used by the organisation.',
    impact: 'No disruption to the organisation\'s own systems. Supplier access suspended during review.',
    exposure: 'Names, contact details and account references held by the supplier.' },
  { w: 7, classification: 'confirmed', vector: 'credentials', attackType: 'data_theft', cia: ['high', 'low', 'none'], breach: 'confirmed', identity: true, actorChance: 0.35, people: [2000, 1500000],
    summary: 'Attackers used valid credentials without multi-factor authentication to copy data from a cloud data store.',
    impact: 'Affected accounts disabled and credentials rotated. Services continued.',
    exposure: 'Names, dates of birth, contact details and identity document numbers.' },
  { w: 5, recentBoost: 2, classification: 'confirmed', vector: 'social_engineering', attackType: 'data_theft', cia: ['high', 'low', 'low'], breach: 'confirmed', identity: true, actorChance: 0.5, downtime: [4, 60], people: [5000, 800000],
    summary: 'Caller impersonated an employee to the IT help desk, reset credentials and took data for extortion.',
    impact: 'Identity systems locked down. Staff sign-in disrupted while accounts were re-verified.',
    exposure: 'Internal documents and customer records. Leak threatened.' },
  { w: 6, industries: ['finance', 'government', 'technology', 'transport', 'energy'], classification: 'confirmed', vector: 'external', attackType: 'ddos', cia: ['none', 'none', 'high'], breach: 'none', actorChance: 0.3, downtime: [1, 14],
    summary: 'Sustained traffic flood made public websites and online services unreachable.',
    impact: 'Public website, portal and mobile app unavailable or degraded.',
    exposure: 'None. No intrusion into internal systems.' },
  { w: 5, industries: ['retail', 'finance', 'technology', 'transport', 'education'], classification: 'confirmed', vector: 'credentials', attackType: 'account_takeover', cia: ['high', 'low', 'none'], breach: 'confirmed', identity: true, people: [500, 90000],
    summary: 'Customer accounts accessed using passwords reused from unrelated breaches.',
    impact: 'Forced password resets. Loyalty and stored-value features paused.',
    exposure: 'Profile details of the accounts accessed. Payment card data not exposed.' },
  { w: 4, classification: 'confirmed', vector: 'phishing', attackType: 'bec', cia: ['low', 'high', 'none'], breach: 'none', identity: true, money: [40000, 3200000],
    summary: 'Compromised mailbox used to redirect a supplier payment to an attacker-controlled account.',
    impact: 'Payment runs paused while bank details were re-verified.',
    exposure: 'Contents of one mailbox. Wider data access not indicated.' },
  { w: 3, industries: ['retail', 'transport', 'education'], classification: 'confirmed', vector: 'vulnerability', attackType: 'skimming', cia: ['high', 'high', 'low'], breach: 'confirmed', vuln: true, downtime: [12, 96], people: [600, 60000],
    summary: 'Malicious script on the checkout page captured payment card details as customers entered them.',
    impact: 'Online store taken offline while the checkout was rebuilt.',
    exposure: 'Card numbers, names, addresses and emails entered at checkout during the exposure window.' },
  { w: 4, industries: ['government', 'technology', 'energy'], classification: 'confirmed', vector: 'vulnerability', attackType: 'espionage', cia: ['high', 'low', 'none'], breach: 'unknown', vuln: true, actorChance: 0.85,
    summary: 'Long-running unauthorised access found on network edge devices, consistent with intelligence collection.',
    impact: 'No service disruption. Affected devices replaced and credentials reset.',
    exposure: 'Unknown. Scope of data accessed has not been established.' },
  { w: 4, classification: 'confirmed', vector: 'misconfiguration', attackType: 'data_exposure', cia: ['high', 'none', 'none'], breach: 'confirmed', people: [300, 400000],
    summary: 'Storage bucket left publicly readable exposed internal files. No evidence of malicious intent.',
    impact: 'None. Storage access corrected on notification.',
    exposure: 'Documents containing personal information were publicly accessible.' },
  { w: 3, classification: 'confirmed', vector: 'insider', attackType: 'insider_misuse', cia: ['high', 'low', 'none'], breach: 'confirmed', people: [50, 12000],
    summary: 'A staff member accessed and exported records outside their role.',
    impact: 'None. Access removed and matter referred to authorities.',
    exposure: 'Records viewed or exported by one employee.' },
  { w: 3, recentBoost: 2.5, industries: ['finance', 'retail', 'energy', 'transport', 'technology'], classification: 'confirmed', vector: 'social_engineering', attackType: 'bec', cia: ['none', 'high', 'none'], breach: 'none', identity: true, money: [150000, 6000000],
    ai: 'AI-generated voice clone of a senior executive used on a call to authorise an urgent transfer.',
    summary: 'Finance staff approved a transfer after a call using a cloned executive voice.',
    impact: 'Payment approval process suspended and re-issued with call-back verification.',
    exposure: 'None reported.' },
  { w: 3, recentBoost: 2.5, industries: ['retail', 'finance', 'technology', 'government', 'health'], classification: 'confirmed', vector: 'misconfiguration', attackType: 'data_exposure', cia: ['high', 'low', 'none'], breach: 'confirmed', people: [100, 40000],
    ai: 'Prompt injection against a customer-facing AI assistant with excessive access to back-end records.',
    summary: 'Crafted prompts caused a customer service AI assistant to return other customers\' records.',
    impact: 'AI assistant withdrawn from service pending redesign of its data access.',
    exposure: 'Order and contact details of other customers returned in chat responses.' },
  { w: 6, classification: 'suspected', vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'none'], breach: 'suspected', actorChance: 0.5,
    summary: 'A criminal forum post claims to be selling data from the organisation. The claim is unverified.',
    impact: 'No disruption reported.',
    exposure: 'Claimed by the seller, not verified by the organisation.' },
  { w: 7, classification: 'suspected', vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'low'], breach: 'unknown',
    summary: 'Unauthorised access to IT systems detected. Cause and scope are under investigation.',
    impact: 'Some systems isolated as a precaution. Limited service delays.',
    exposure: 'Unknown. The organisation has not confirmed whether data was accessed.' },
  { w: 4, classification: 'suspected', vector: 'unknown', attackType: 'unknown', cia: ['unknown', 'unknown', 'high'], breach: 'unknown', downtime: [6, 72],
    summary: 'Systems taken offline pre-emptively after unusual activity. Malicious activity not confirmed.',
    impact: 'Website and internal systems offline by the organisation\'s own decision.',
    exposure: 'Unknown.' },
  { w: 5, classification: 'outage', vector: 'not_applicable', attackType: 'none', cia: ['none', 'none', 'high'], breach: 'none', downtime: [2, 30],
    summary: 'Faulty vendor software update caused widespread system failures. No malicious activity identified.',
    impact: 'Front-line systems and payment terminals unavailable until the update was rolled back.',
    exposure: 'None.' },
  { w: 4, classification: 'outage', vector: 'not_applicable', attackType: 'none', cia: ['none', 'none', 'high'], breach: 'none', downtime: [1, 16],
    summary: 'Cloud provider regional failure interrupted hosted services. No malicious activity identified.',
    impact: 'Customer-facing applications unavailable for the duration of the provider outage.',
    exposure: 'None.' },
  { w: 4, classification: 'outage', vector: 'not_applicable', attackType: 'none', cia: ['none', 'low', 'high'], breach: 'none', downtime: [1, 10],
    summary: 'Network configuration change caused an outage. The organisation attributes it to human error.',
    impact: 'Core network services unavailable. Some transactions delayed or duplicated.',
    exposure: 'None.' },
];

function isoDay(d: Date) { return d.toISOString().slice(0, 10); }
function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}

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
  const out: Incident[] = [];

  for (let n = 0; n < COUNT; n++) {
    // Slightly more incidents in recent weeks.
    const age = Math.floor(Math.pow(rand(), 1.25) * WINDOW_DAYS);
    const recent = age < 30;
    const sc = weighted(SCENARIOS, (s) => s.w * (recent && s.recentBoost ? s.recentBoost : 1));
    const ind = pick(sc.industries ?? industries);
    const queue = queues[ind];
    const organisation = queue.length ? queue.shift()! : pick(ORGS[ind]);
    if (!orgCountry.has(organisation)) orgCountry.set(organisation, weighted(COUNTRY_WEIGHTS, (c) => c[1])[0]);

    const disclosureDate = addDays(DEMO_AS_AT, -age);
    const incidentDate = rand() < 0.18 ? null : addDays(disclosureDate, -Math.floor(sc.classification === 'outage' ? rand() * 2 : rand() * rand() * 24));

    let status: InvestigationStatus;
    if (sc.classification === 'outage') status = age < 2 ? 'recovering' : 'resolved';
    else if (age < 7) status = 'investigating';
    else if (age < 21) status = pick(['investigating', 'investigating', 'contained', 'recovering']);
    else if (age < 45) status = pick(['investigating', 'contained', 'recovering', 'resolved']);
    else status = pick(['resolved', 'resolved', 'resolved', 'recovering', 'investigating']);

    const availability = sc.cia[2];
    let recoveryStatus: RecoveryStatus;
    if (availability === 'none') recoveryStatus = 'not_required';
    else if (status === 'resolved') recoveryStatus = 'recovered';
    else if (status === 'investigating' && sc.classification === 'suspected') recoveryStatus = 'unknown';
    else recoveryStatus = 'in_progress';

    const disclosed = (chance: number) => rand() < chance;
    const affected = sc.people && disclosed(0.62) ? logBetween(sc.people) : null;
    const records = affected !== null && disclosed(0.55) ? Math.round(affected * between(1, 4.5) / 100) * 100 || affected : null;
    const downtime = sc.downtime && disclosed(0.8) ? Math.max(1, Math.round(between(sc.downtime[0], sc.downtime[1]))) : null;
    const money = sc.money && disclosed(sc.attackType === 'bec' ? 0.75 : 0.3) ? logBetween(sc.money) : null;
    const actor = sc.actorChance && rand() < sc.actorChance ? pick(ACTORS) : null;
    const vuln = sc.vuln && rand() < 0.7 ? pick(VULNS) : null;

    const updatedOffset = Math.min(age, Math.floor(rand() * 6));
    const lastUpdated = `${addDays(disclosureDate, updatedOffset)}T${String(7 + Math.floor(rand() * 12)).padStart(2, '0')}:${pick(['00', '15', '30', '45'])}:00Z`;

    const id = `CP-${String(n + 1).padStart(4, '0')}`;
    const sources = [
      { label: 'Organisation statement (synthetic)', url: `https://example.com/demo/${id.toLowerCase()}/statement` },
      ...(rand() < 0.6 ? [{ label: 'Media report (synthetic)', url: `https://example.com/demo/${id.toLowerCase()}/media` }] : []),
      ...(sc.classification !== 'outage' && rand() < 0.3 ? [{ label: 'Regulator notice (synthetic)', url: `https://example.com/demo/${id.toLowerCase()}/regulator` }] : []),
    ];

    out.push({
      id, organisation, country: orgCountry.get(organisation)!, industry: ind,
      disclosureDate, incidentDate,
      classification: sc.classification,
      initialAccessVector: sc.vector,
      attackType: sc.attackType,
      summary: sc.summary,
      operationalImpact: sc.impact,
      dataExposure: sc.exposure,
      investigationStatus: status,
      sources, lastUpdated,
      confidence: sc.classification === 'suspected' ? pick(['possible', 'possible', 'likely']) : pick(['confirmed', 'confirmed', 'likely']),
      dataBreach: sc.breach,
      thirdPartyCompromise: !!sc.thirdParty,
      identityCompromise: !!sc.identity,
      aiRelated: !!sc.ai,
      aiDetail: sc.ai ?? null,
      threatActor: actor,
      exploitedVulnerability: vuln,
      impact: { confidentiality: sc.cia[0], integrity: sc.cia[1], availability: sc.cia[2] },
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
