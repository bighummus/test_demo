import { BarList, SegmentBar } from '../components/charts';
import { Empty, Kpi, Panel } from '../components/ui';
import { IMPACT_LEVELS, RECOVERY } from '../data/taxonomy';
import type { Incident } from '../data/types';
import { fmtHours, fmtNum, fmtUsd } from '../lib/format';
import { FACTORS, FACTOR_SCORES, SEVERITY_LEVELS, severityOf } from '../lib/severity';
import { primaryOrg, sum } from '../lib/stats';
import type { ViewProps } from './types';

function top(list: Incident[], f: (i: Incident) => number | null, fmt: (n: number) => string, n = 5) {
  return list.filter((i) => f(i) !== null).sort((a, b) => f(b)! - f(a)!).slice(0, n)
    .map((i) => ({ key: i.id, label: primaryOrg(i).name, value: f(i)!, display: fmt(f(i)!) }));
}

export function Impact({ incidents }: ViewProps) {
  const n = incidents.length;
  if (!n) return <Panel title="Impact"><Empty /></Panel>;

  const people = sum(incidents, (i) => i.affectedIndividuals);
  const records = sum(incidents, (i) => i.recordsExposed);
  const money = sum(incidents, (i) => i.financialImpactUsd);
  const known = (f: (i: Incident) => number | null) => incidents.filter((i) => f(i) !== null).length;
  const disrupted = incidents.filter((i) => i.impact.availability === 'high' || i.impact.availability === 'low');
  const hours = sum(incidents, (i) => i.downtimeHours);
  const durations = incidents.map((i) => i.downtimeHours).filter((h): h is number => h !== null).sort((a, b) => a - b);
  const median = durations.length ? durations[Math.floor(durations.length / 2)] : null;
  const breach = incidents.filter((i) => i.dataBreach === 'confirmed' || i.dataBreach === 'suspected').length;
  const provisional = incidents.filter((i) => severityOf(i).provisional).length;

  const cia = (k: 'confidentiality' | 'integrity' | 'availability') =>
    IMPACT_LEVELS.map((l) => ({ key: l.id, label: l.label, color: l.color, value: incidents.filter((i) => i.impact[k] === l.id).length }));

  return (
    <>
      <div className="kpis">
        <Kpi label="Affected individuals" value={fmtNum(people)} sub={`Disclosed by ${known((i) => i.affectedIndividuals)} of ${breach} breach incidents`} />
        <Kpi label="Records exposed" value={fmtNum(records)} sub={`Disclosed by ${known((i) => i.recordsExposed)} of ${breach} breach incidents`} />
        <Kpi label="Service disruptions" value={disrupted.length} sub={`${fmtHours(hours)} disclosed downtime (${durations.length} incidents)`} />
        <Kpi label="Financial impact" value={fmtUsd(money)} sub={`Disclosed by ${known((i) => i.financialImpactUsd)} of ${n} incidents`} />
      </div>
      <p className="scope-note">Totals add up disclosed figures only. They are minimums, not estimates of true impact.</p>

      <Panel title="Severity" n={n} note={`${provisional} of ${n} ratings are provisional because one or more factors are unknown. Unknown factors count as zero, so provisional ratings can only rise.`}>
        <SegmentBar segments={SEVERITY_LEVELS.map((s) => ({ key: s.id, label: s.label, color: s.color, value: incidents.filter((i) => severityOf(i).level === s.id).length }))} />
      </Panel>

      <Panel title="Severity factors" n={n} note="Each factor is rated on its own, from none to severe. The number of records exposed is not a factor.">
        {FACTORS.map((f) => (
          <SegmentBar key={f.key} label={f.label} segments={FACTOR_SCORES.map((s) => ({ key: String(s.score), label: s.label, color: s.color, value: incidents.filter((i) => i.severityFactors[f.key] === s.score).length }))} />
        ))}
      </Panel>

      <Panel title="Confidentiality, integrity and availability" n={n} note="Impact rating per incident. Unknown means the organisation hasn't established or disclosed it.">
        <SegmentBar label="Confidentiality" segments={cia('confidentiality')} />
        <SegmentBar label="Integrity" segments={cia('integrity')} />
        <SegmentBar label="Availability" segments={cia('availability')} />
      </Panel>

      <Panel title="Affected individuals" n={known((i) => i.affectedIndividuals)} unit="incidents with a disclosed figure" note={`Largest disclosed figures. Unknown for ${breach - known((i) => i.affectedIndividuals)} of ${breach} breach incidents.`}>
        {known((i) => i.affectedIndividuals) ? <BarList rows={top(incidents, (i) => i.affectedIndividuals, fmtNum)} /> : <Empty>No figures disclosed in this selection.</Empty>}
      </Panel>

      <Panel title="Records exposed" n={known((i) => i.recordsExposed)} unit="incidents with a disclosed figure" note="A record count can exceed the number of individuals. Record counts don't drive severity.">
        {known((i) => i.recordsExposed) ? <BarList rows={top(incidents, (i) => i.recordsExposed, fmtNum)} /> : <Empty>No figures disclosed in this selection.</Empty>}
      </Panel>

      <Panel title="Service disruptions" n={durations.length} unit="incidents with a disclosed duration" note={`Longest disclosed disruptions. Median ${median !== null ? fmtHours(median) : 'unknown'}. Duration unknown for ${disrupted.filter((i) => i.downtimeHours === null).length} of ${disrupted.length} disrupted incidents.`}>
        {durations.length ? <BarList rows={top(incidents, (i) => i.downtimeHours, fmtHours)} /> : <Empty>No durations disclosed in this selection.</Empty>}
      </Panel>

      <Panel title="Financial impact" n={known((i) => i.financialImpactUsd)} unit="incidents with a disclosed figure" note={`Largest disclosed losses and costs (US$). Unknown for ${n - known((i) => i.financialImpactUsd)} of ${n} incidents.`}>
        {known((i) => i.financialImpactUsd) ? <BarList rows={top(incidents, (i) => i.financialImpactUsd, fmtUsd)} /> : <Empty>No figures disclosed in this selection.</Empty>}
      </Panel>

      <Panel title="Recovery status" n={n}>
        <SegmentBar segments={RECOVERY.map((r) => ({ key: r.id, label: r.label, color: r.color, value: incidents.filter((i) => i.recoveryStatus === r.id).length }))} />
      </Panel>
    </>
  );
}
