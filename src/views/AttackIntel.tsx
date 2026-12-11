import { BarList } from '../components/charts';
import { IncidentList } from '../components/IncidentCard';
import { Empty, Kpi, Panel } from '../components/ui';
import { ATTACK_TYPES, VECTORS } from '../data/taxonomy';
import { pct } from '../lib/format';
import { countBy, risingTrends } from '../lib/stats';
import { TrendList } from './Overview';
import type { ViewProps } from './types';

export function AttackIntel({ incidents, span }: ViewProps) {
  // Outages have no attacker, so actor and vulnerability figures use cyber incidents only.
  const cyber = incidents.filter((i) => i.classification !== 'outage');
  const n = incidents.length;
  const identity = incidents.filter((i) => i.identityCompromise);
  const third = incidents.filter((i) => i.thirdPartyCompromise);
  const ai = incidents.filter((i) => i.aiRelated);
  const attributed = cyber.filter((i) => i.threatActor);

  const vectors = countBy(incidents, (i) => i.initialAccessVector);
  const types = countBy(incidents, (i) => i.attackType);
  const vulns = countBy(cyber, (i) => i.exploitedVulnerability?.id);
  const vulnProduct = new Map(cyber.filter((i) => i.exploitedVulnerability).map((i) => [i.exploitedVulnerability!.id, i.exploitedVulnerability!.product]));
  const vulnUnnamed = cyber.filter((i) => i.initialAccessVector === 'vulnerability' && !i.exploitedVulnerability).length;
  const actors = countBy(cyber, (i) => i.threatActor);
  const unattributed = cyber.length - attributed.length;
  const muted = (k: string) => k === 'unknown' || k === 'not_applicable' || k === 'none';
  const sink = <T extends { key: string }>(rows: T[]) => [...rows.filter((r) => !muted(r.key)), ...rows.filter((r) => muted(r.key))];

  if (!n) return <Panel title="Attack intelligence"><Empty /></Panel>;
  return (
    <>
      <div className="kpis">
        <Kpi label="Identity compromises" value={identity.length} sub={`${pct(identity.length, n)}% of reported`} />
        <Kpi label="Third-party compromises" value={third.length} sub={`${pct(third.length, n)}% of reported`} />
        <Kpi label="AI-related incidents" value={ai.length} />
        <Kpi label="Attributed to a named actor" value={attributed.length} sub={`${unattributed} unknown / unattributed`} />
      </div>

      <Panel title="Initial access vectors" note="Unknown is shown as its own row. Vectors are never inferred.">
        <BarList rows={sink(vectors).map((v) => ({ key: v.key, label: VECTORS[v.key], value: v.count, muted: muted(v.key) }))} />
      </Panel>

      <Panel title="Attack types">
        <BarList rows={sink(types).map((v) => ({ key: v.key, label: ATTACK_TYPES[v.key], value: v.count, muted: muted(v.key) }))} />
      </Panel>

      <Panel title="Emerging threat patterns" note="Largest increases from the earlier half to the later half of the selected period.">
        <TrendList trends={risingTrends(incidents, span, { industries: false })} />
      </Panel>

      <Panel title="Exploited vulnerabilities" note="Identifiers are synthetic (DEMO-CVE) and don't refer to real CVEs.">
        {vulns.length === 0 && vulnUnnamed === 0 ? <Empty>No exploited vulnerabilities reported in this selection.</Empty> : (
          <BarList rows={[
            ...vulns.map((v) => ({ key: v.key, label: v.key, value: v.count, sub: vulnProduct.get(v.key) })),
            ...(vulnUnnamed ? [{ key: 'unknown', label: 'Unknown (vulnerability not identified)', value: vulnUnnamed, muted: true }] : []),
          ]} />
        )}
      </Panel>

      <Panel title="Threat actors" note="Actor names are fictional. Cyber incidents only.">
        {cyber.length === 0 ? <Empty>No cyber incidents in this selection.</Empty> : (
          <BarList rows={[
            ...actors.map((a) => ({ key: a.key, label: a.key, value: a.count })),
            { key: 'unknown', label: 'Unknown / unattributed', value: unattributed, muted: true },
          ]} />
        )}
      </Panel>

      <Panel title="Identity compromises" note="Incidents involving stolen credentials, account takeover or impersonation of staff.">
        {identity.length ? <BarList rows={countBy(identity, (i) => i.initialAccessVector).map((v) => ({ key: v.key, label: VECTORS[v.key], value: v.count }))} /> : <Empty>None in this selection.</Empty>}
      </Panel>

      <Panel title="AI-related incidents" note="Incidents where AI was the attack tool or the system attacked.">
        {ai.length ? <IncidentList incidents={ai} initial={4} /> : <Empty>None in this selection.</Empty>}
      </Panel>

      <Panel title="Third-party compromises">
        {third.length ? <IncidentList incidents={third} initial={4} /> : <Empty>None in this selection.</Empty>}
      </Panel>
    </>
  );
}
