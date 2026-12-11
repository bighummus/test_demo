# CyberPulse

Mobile-first cyber incident and threat intelligence dashboard (React, TypeScript, Vite). Runs on **synthetic demonstration data**: every organisation, actor, vulnerability ID, figure and source link is invented.

## Run

```
npm install
npm run dev           # local dev server
npm run build         # production build in dist/
npm run build:single  # one self-contained dist-single/index.html
```

## Structure

- `src/data/types.ts`: the `Incident` record every view reads. `null` means unknown / not disclosed.
- `src/data/taxonomy.ts`: labels and colours for industries, classifications, vectors, statuses.
- `src/data/repository.ts`: `IncidentRepository` interface. Swap the synthetic implementation for one backed by a live database or API here; nothing else changes.
- `src/data/syntheticData.ts`: seeded generator for the demo dataset.
- `src/lib/`: global filter logic, aggregation and formatting.
- `src/components/`: filter bar, bottom nav, incident card, charts.
- `src/views/`: Overview, Timeline, Industries, Attack intelligence, Impact.

No external APIs, authentication or ingestion are implemented.
