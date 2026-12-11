import { CLASSIFICATIONS, VECTORS, industry } from '../data/taxonomy';
import { StackedColumns } from '../components/charts';
import { IncidentList } from '../components/IncidentCard';
import { Empty, Kpi, Panel } from '../components/ui';
import { fmtDate, fmtNum, pct } from '../lib/format';
import { bucketise, countBy, risingTrends, significance, sum } from '../lib/stats';
import type { ViewProps } from './types';

export function TrendList({ trends }: { trends: ReturnType<typeof risingTrends> }) {
  if (!trends.length) return <Empty>No category increased between the earlier and later half of this period.</Empty>;
  return (
    <ul className="trends">
      {trends.map((t) => (
        <li key={t.label}>
          <span className="trend-up" aria-hidden="true">▲</span>
          <span className="trend-main"><b>{t.label}</b><small>{t.group}</small></span>
          <span className="trend-nums">{t.earlier} → {t.later}<small>+{t.later - t.earlier}</small></span>
        </li>
      ))}
    </ul>
  );
}

export function Overview({ incidents, span }: ViewProps) {
  const n = incidents.length;
  const by = (c: string) => incidents.filter((i) => i.classification === c).length;
  const confirmed = by('confirmed'), suspected = by('suspected'), outages = by('outage');
  const countries = new Set(incidents.map((i) => i.country)).size;
  const breaches = incidents.filter((i) => i.dataBreach === 'confirmed').length;
  const breachSuspected = incidents.filter((i) => i.dataBreach === 'suspected').length;
  const third = incidents.filter((i) => i.thirdPartyCompromise).length;

  const { unit, buckets } = bucketise(incidents, span);
  const columns = buckets.map((b) => ({
    key: b.start,
    label: fmtDate(b.start, false),
    title: unit === 'week' ? `Week of ${fmtDate(b.start, false)}:` : `${fmtDate(b.start, false)}:`,
    values: CLASSIFICATIONS.map((c) => b.items.filter((i) => i.classification === c.id).length),
  }));

  const trends = risingTrends(incidents, span, { industries: true });
  const significant = [...incidents].sort((a, b) => significance(b) - significance(a)).slice(0, 5);

  const malicious = incidents.filter((i) => i.classification === 'confirmed');
  const topVector = countBy(malicious, (i) => (i.initialAccessVector === 'unknown' ? null : i.initialAccessVector))[0];
  const unknownVector = incidents.filter((i) => i.initialAccessVector === 'unknown').length;
  const topIndustry = countBy(incidents, (i) => i.industry)[0];
  const people = sum(incidents, (i) => i.affectedIndividuals);
  const undisclosed = incidents.filter((i) => i.dataBreach === 'confirmed' && i.affectedIndividuals === null).length;

  return (
    <>
      <div className="kpis">
        <Kpi label="Reported incidents" value={n} sub={`${suspected} suspected`} />
        <Kpi label="Confirmed cyberattacks" value={confirmed} sub={`${pct(confirmed, n)}% of reported`} />
        <Kpi label="Technology outages" value={outages} sub="No confirmed malicious activity" />
        <Kpi label="Affected countries" value={countries} />
        <Kpi label="Data breaches" value={breaches} sub={`Confirmed · ${breachSuspected} more suspected`} />
        <Kpi label="Third-party compromises" value={third} sub={`${pct(third, n)}% of reported`} />
      </div>

      {n === 0 ? <Panel title="No results"><Empty /></Panel> : (
        <>
          <Panel title="Intelligence summary" note="Generated from the filtered synthetic records. Counts only, no inference.">
            <ul className="summary">
              <li>{n} incidents disclosed across {countries} {countries === 1 ? 'country' : 'countries'} between {fmtDate(span.from)} and {fmtDate(span.to)}: {confirmed} confirmed, {suspected} suspected and {outages} technology {outages === 1 ? 'outage' : 'outages'}.</li>
              {topVector && <li>{VECTORS[topVector.key]} is the most common initial access vector among confirmed incidents ({topVector.count} of {confirmed}). The vector is unknown for {unknownVector} {unknownVector === 1 ? 'incident' : 'incidents'}.</li>}
              {topIndustry && <li>{industry(topIndustry.key).label} has the most incidents ({topIndustry.count}, {pct(topIndustry.count, n)}%).</li>}
              <li>A third-party compromise is involved in {third} {third === 1 ? 'incident' : 'incidents'} ({pct(third, n)}%).</li>
              <li>Disclosed figures total {fmtNum(people)} affected individuals. {undisclosed} confirmed {undisclosed === 1 ? 'breach has' : 'breaches have'} no disclosed figure, so the true total is unknown.</li>
            </ul>
          </Panel>

          <Panel title="Incident frequency" note={`Incidents by disclosure date, per ${unit}.`}>
            <StackedColumns columns={columns} series={CLASSIFICATIONS.map((c) => ({ label: c.short, color: c.color }))} />
          </Panel>

          <Panel title="Emerging trends" note="Largest increases from the earlier half to the later half of the selected period.">
            <TrendList trends={trends} />
          </Panel>

          <Panel title="Significant incidents" note="Ranked by classification, impact and disclosed scale.">
            <IncidentList incidents={significant} initial={5} />
          </Panel>
        </>
      )}
    </>
  );
}
