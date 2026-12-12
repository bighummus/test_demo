# CyberPulse

Mobile-first cyber incident and threat intelligence dashboard (React, TypeScript, Vite). Runs on **synthetic demonstration data**: every organisation, actor, vulnerability ID, figure and source link is invented.

## Run

```
npm install
npm run dev           # local dev server
npm run build         # production build in dist/
npm run build:single  # one self-contained dist-single/index.html
```

## Hosting

Vercel builds and hosts the site from this repository. `vercel.json` holds the settings: install with `npm ci`, build with `npm run build`, serve the `dist/` folder. Every push to `main` redeploys the live site; other branches get a preview link.

## Structure

- `src/data/types.ts`: the `Incident` record every view reads. `null` means unknown / not disclosed.
- `src/data/taxonomy.ts`: labels and colours for industries, classifications, vectors, statuses.
- `src/data/repository.ts`: `IncidentRepository` interface. Swap the synthetic implementation for one backed by a live database or API here; nothing else changes.
- `src/data/syntheticData.ts`: seeded generator for the demo dataset.
- `src/lib/`: global filter logic, aggregation, formatting, the severity model (`severity.ts`) and the linked-group index (`groups.tsx`).
- `src/components/`: filter bar, bottom nav, incident card, charts.
- `src/views/`: Overview, Timeline, Industries, Attack intelligence, Impact.

## Data model

`src/data/types.ts` is the contract. `null` always means unknown / not disclosed, and the UI prints "Unknown" for it.

`IncidentRepository` (in `src/data/repository.ts`) is unchanged in shape apart from one added method:

| Method | Returns |
|---|---|
| `isDemo` | `true` when records are synthetic, so the UI labels them |
| `asAt()` | the day the date presets count back from |
| `list()` | `Incident[]` |
| `listGroups()` (new) | `IncidentGroup[]`: campaigns, vulnerabilities and third-party compromises |

Changes to `Incident` from the first version:

| Area | Before | Now |
|---|---|---|
| Industry | 8 values | 12: government, healthcare, banking_insurance, retail, hospitality, education, technology, telecommunications, energy_utilities, transport_logistics, manufacturing, other_critical |
| Organisation | `organisation: string` | `organisations: { name, country, role }[]`, first entry primary. Roles: `primary`, `affected`, `supplier` |
| Country | `country: string` | `countries: string[]` (where organisations or individuals are affected). The country filter matches any |
| Classification | confirmed / suspected / outage | `confirmed_malicious`, `suspected_malicious`, `outage_non_malicious`, `outage_undetermined` |
| Confidence | one `confidence` field | three separate fields: `confirmation` (who confirmed the incident: organisation, authority, unconfirmed, actor_claim), `intelligenceConfidence` (high / moderate / low, analyst confidence in the record) and per-source `credibility` (official / established / unverified) |
| Sources | `{ label, url }` | adds `type`, `credibility`, `publishedDate` |
| Dates | `incidentDate`, `disclosureDate`, `lastUpdated` | `occurredDate` (nullable), `disclosureDate`, `latestDevelopmentDate` + `latestDevelopment` text, and `lastUpdated` (when the record was edited) |
| Links | none | `relatedGroupIds: string[]` pointing at `IncidentGroup { id, kind, name, description }`. Linking never merges records |
| Severity | ad hoc score using record counts | `severityFactors`: four independent 0 to 3 ratings (nullable) |

### Severity

`src/lib/severity.ts`. Four factors are rated independently from 0 (none) to 3 (severe): critical service disruption, sensitivity of data exposed, operational impact, downstream consequences. Score = highest factor x 2 + the other three (0 to 15). Critical is 11+, high 7+, medium 4+, low below 4. Records exposed, affected individuals, attack type and classification are not inputs. Unknown factors count as zero and mark the rating provisional.

### Analytics conventions

- Panels show their sample size (`n = `) and warn below 15 records.
- Unknown values get their own row or segment and are never estimated. Totals are sums of disclosed figures.
- Trends compare reported incidents in the earlier and later half of the selected period. They describe public reporting in the dataset, not attack prevalence.
- The date filter uses disclosure date. An incident in several countries counts once in totals.

No external APIs, authentication or ingestion are implemented.
