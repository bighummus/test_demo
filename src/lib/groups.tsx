import { createContext, useContext } from 'react';
import type { Incident, IncidentGroup } from '../data/types';

export interface GroupIndex {
  byId: Map<string, IncidentGroup>;
  /** All incidents (ignoring filters) linked to each group. */
  members: Map<string, Incident[]>;
}

export function buildGroupIndex(groups: IncidentGroup[], incidents: Incident[]): GroupIndex {
  const members = new Map<string, Incident[]>();
  for (const i of incidents) for (const g of i.relatedGroupIds) members.set(g, [...(members.get(g) ?? []), i]);
  return { byId: new Map(groups.map((g) => [g.id, g])), members };
}

export const GroupContext = createContext<GroupIndex>({ byId: new Map(), members: new Map() });
export const useGroups = () => useContext(GroupContext);
