import type { Incident } from './types';
import { DEMO_AS_AT, generateSyntheticIncidents } from './syntheticData';

// The only place the UI gets incidents from. To connect a live database, add another
// implementation of IncidentRepository (for example one that calls your API) and
// export it as `incidentRepository`. Nothing else in the app needs to change.
export interface IncidentRepository {
  /** True when the records are synthetic, so the UI can label them. */
  readonly isDemo: boolean;
  /** The date presets ("last 30 days") count back from this day. */
  asAt(): string;
  list(): Promise<Incident[]>;
}

class SyntheticIncidentRepository implements IncidentRepository {
  readonly isDemo = true;
  asAt() { return DEMO_AS_AT; }
  async list() { return generateSyntheticIncidents(); }
}

export const incidentRepository: IncidentRepository = new SyntheticIncidentRepository();
