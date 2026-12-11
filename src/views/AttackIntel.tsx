import { useState } from 'react';
import { BarList } from '../components/charts';
import { IncidentList } from '../components/IncidentCard';
import { Empty, Kpi, Panel } from '../components/ui';
import { ATTACK_TYPES, GROUP_KINDS, VECTORS, isMalicious } from '../data/taxonomy';
import { useGroups } from '../lib/groups';
import { countBy, risingTrends } from '../lib/stats';
import { TREND_NOTE, TrendList } from './Overview';
import type { ViewProps } from './types';

export function AttackIntel({ incidents, span }: ViewProps) {
  const groups = useGroups();
  const [pickedGroup, setPickedGroup] = useState<string | null>(null);

  // Attack analysis uses malicious incidents (confirmed and suspected). Outages are counted
  // separately so a non-malicious outage never appears as an "attack".
  const cyber = incidents.filter((i) => isMalicious(i.classification));
  const outages = incidents.length - cyber.length;
  const undetermined = incidents.filter((i) => i.classification === 'outage_undetermined').length;
  const n = cyber.length;
  const identity = cyber.filter((i) => i.identityCompromise);
  const third = cyber.filter((i) => i.thirdPartyCompromise);
  const ai = cyber.filter((i) => i.aiRelated);
  const attributed = cyber.filter((i) => i.threatActor);

  const vectors = countBy(cyber, (i) => i.initialAccessVector);
  const types = countBy(cyber, (i) => i.attackType);
  const vulnIncidents = cyber.filter((i) => i.initialAccessVector === 'vulnerability');
  const vulns = countBy(vulnIncidents, (i) => i.exploitedVulnerability?.id);
  const vulnProduct = new Map(cyber.filter((i) => i.exploitedVulnerability).map((i) => [i.exploitedVulnerability!.id, i.exploitedVulnerability!.product]));
  const vulnUnnamed = vulnIncidents.filter((i) => !i.exploitedVulnerability).length;
  const actors = countBy(cyber, (i) => i.threatActor);
  const unattributed = n - attributed.length;
  const sink = <T extends { key: string }>(rows: T[]) => [...rows.filter((r) => r.key !== 'unknown'), ...rows.filter((r) => r.key === 'unknown')];

  // Linked groups, counted within the current filters.
  const linkRows = [...groups.byId.values()]
    .map((g) => ({ g, items: incidents.filter((i) => i.relatedGroupIds.includes(g.id)) }))
    .filter((r) => r.items.length > 0)
    .sort((a, b) => b.items.length - a.items.length);
  const activeGroup = linkRows.find((r) => r.g.id === pickedGroup) ?? null;

  if (!incidents.length) return <Panel title="Attack intelligence"><Empty /></Panel>;
  return (
    <>
      <p className="scope-note">Based on {n} malicious incidents (confirmed and suspected). {outages} {outages === 1 ? 'outage is' : 'outages are'} excluded, including {undetermined} of undetermined cause.</p>
      <div className="kpis">
        <Kpi label="Identity compromises" value={identity.length} sub={`of ${n} malicious incidents`} />
        <Kpi label="Third-party compromises" value={third.length} sub={`of ${n} malicious incidents`} />
        <Kpi label="AI-related incidents" value={ai.length} sub={`of ${n} malicious incidents`} />
        <Kpi label="Named threat actor" value={attributed.length} sub={`${unattributed} unknown / unattributed`} />
      </div>

      {n === 0 ? <Panel title="No malicious incidents"><Empty>No confirmed or suspected malicious incidents in this selection.</Empty></Panel> : (
        <>
          <Panel title="Initial access vectors" n={n} unit="malicious incidents" note="As publicly reported. Unknown is its own row and vectors are never inferred.">
            <BarList rows={sink(vectors).map((v) => ({ key: v.key, label: VECTORS[v.key], value: v.count, muted: v.key === 'unknown' }))} />
          </Panel>

          <Panel title="Attack types" n={n} unit="malicious incidents">
            <BarList rows={sink(types).map((v) => ({ key: v.key, label: ATTACK_TYPES[v.key], value: v.count, muted: v.key === 'unknown' }))} />
          </Panel>

          <Panel title="Emerging threat patterns" n={n} unit="malicious incidents" note={TREND_NOTE}>
            <TrendList trends={risingTrends(cyber, span, { industries: false })} />
          </Panel>

          <Panel title="Exploited vulnerabilities" n={vulnIncidents.length} unit="incidents with an exploited vulnerability" note="Identifiers are synthetic (DEMO-CVE) and don't refer to real CVEs.">
            {vulnIncidents.length === 0 ? <Empty>No exploited vulnerabilities reported in this selection.</Empty> : (
              <BarList rows={[
                ...vulns.map((v) => ({ key: v.key, label: v.key, value: v.count, sub: vulnProduct.get(v.key) })),
                ...(vulnUnnamed ? [{ key: 'unknown', label: 'Unknown (vulnerability not identified)', value: vulnUnnamed, muted: true }] : []),
              ]} />
            )}
          </Panel>

          <Panel title="Threat actors" n={n} unit="malicious incidents" note="Actor names are fictional. Attribution is as publicly claimed or reported and is often wrong or absent.">
            <BarList rows={[
              ...actors.map((a) => ({ key: a.key, label: a.key, value: a.count })),
              { key: 'unknown', label: 'Unknown / unattributed', value: unattributed, muted: true },
            ]} />
          </Panel>

          <Panel title="Identity compromises" n={identity.length} unit="incidents" note="Incidents involving stolen credentials, account takeover or impersonation of staff, by access vector.">
            {identity.length ? <BarList rows={countBy(identity, (i) => i.initialAccessVector).map((v) => ({ key: v.key, label: VECTORS[v.key], value: v.count }))} /> : <Empty>None in this selection.</Empty>}
          </Panel>

          <Panel title="AI-related incidents" n={ai.length} unit="incidents" note="Incidents where AI was the attack tool or the system attacked.">
            {ai.length ? <IncidentList incidents={ai} initial={3} /> : <Empty>None in this selection.</Empty>}
          </Panel>
        </>
      )}

      <Panel title="Linked incidents" note="Incidents sharing a campaign, vulnerability or third-party compromise. Links are based on public reporting. Each incident stays a separate record with its own dates, organisations and impact. Tap a row to list its incidents.">
        {linkRows.length === 0 ? <Empty>No linked incidents in this selection.</Empty> : (
          <>
            <BarList
              selected={activeGroup?.g.id ?? null}
              onSelect={(k) => setPickedGroup(k === pickedGroup ? null : k)}
              rows={linkRows.map(({ g, items }) => ({ key: g.id, label: g.name, value: items.length, display: `${items.length} ${items.length === 1 ? 'incident' : 'incidents'}`, sub: `${GROUP_KINDS[g.kind]}. ${g.description}` }))}
            />
            {activeGroup && (
              <div className="linked">
                <h3>{activeGroup.g.name}: {activeGroup.items.length} separate {activeGroup.items.length === 1 ? 'incident' : 'incidents'}</h3>
                <IncidentList key={activeGroup.g.id} incidents={activeGroup.items} initial={4} />
              </div>
            )}
          </>
        )}
      </Panel>
    </>
  );
}
