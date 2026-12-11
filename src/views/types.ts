import type { Incident } from '../data/types';

/** Every dashboard receives the same globally filtered set and the resolved date window. */
export interface ViewProps {
  incidents: Incident[];
  span: { from: string; to: string };
}
