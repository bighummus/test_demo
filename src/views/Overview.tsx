import { CLASSIFICATIONS, VECTORS, industry, isMalicious, isOutage } from '../data/taxonomy';
import { BarList, StackedColumns } from '../components/charts';
import { IncidentList } from '../components/IncidentCard';
import { Empty, Kpi, Panel } from '../components/ui';
import { fmtDate, fmtNum, pct } from '../lib/format';
import { FACTORS, bySeverity } from '../lib/severity';
import { SMALL_SAMPLE, bucketise, countBy, risingTrends, sum, uniqueCountries } from '../lib/stats';
import type { Incident } from '../data/types';
import type { ViewProps } from './types';

export const TREND_NOTE = 'Change in publicly reported incidents between the earlier and later half of the selected period. This reflects disclosure and media coverage in this dataset, not how often attacks actually occur.';

export function TrendList({ trends }: { trends: ReturnType<typeof risingTrends> }) {
  if (!trends.length) return <Empty>No category had more reported incidents in the later half of this period.</Empty>;
  return (
    <ul className="trends">
      {trends.map((t) => (
        <li key={t.label}>
          <span className="trend-up" aria-hidden="true">▲</span>
          <span className="trend-main"><b>{t.label}</b><small>{t.group}</small></span>
          <span className="trend-nums">{t.earlier} → {t.later}<small>reported</small></span>
        </li>
      ))}
    </ul>
  );
}

/** Share of records where each field is known. Each row has its own denominator. */
export function completenessRows(list: Incident[]) {
  const malicious = list.filter((i) => isMalicious(i.classification));
  const breaches = list.filter((i) => i.dataBreach === 'confirmed');
  const outages = list.filter((i) => isOutage(i.classification));
  const rows: [string, number, number][] = [
    ['Occurrence date known', list.filter((i) => i.occurredDate).length, list.length],
    ['Access vector known (malicious incidents)', malicious.filter((i) => i.initialAccessVector !== 'unknown').length, malicious.length],
    ['Threat actor named (malicious incidents)', malicious.filter((i) => i.threatActor).length, malicious.length],
    ['Affected individuals disclosed (confirmed breaches)', breaches.filter((i) => i.affectedIndividuals !== null).length, breaches.length],
    ['Outage cause established (outages)', outages.filter((i) => i.classification === 'outage_non_malicious').length, outages.length],
    ['All four severity factors rated', list.filter((i) => FACTORS.every((f) => i.severityFactors[f.key] !== null)).length, list.length],
    ['Confirmed by the organisation or an authority', list.filter((i) => i.confirmation === 'organisation' || i.confirmation === 'authority').length, list.length],
  ];
  return rows.filter((r) => r[2] > 0).map(([label, k, d]) => ({ key: label, label, value: (k / d) * 100, display: `${k} of ${d}` }));
}

export function Overview({ incidents, span }: ViewProps) {
  const n = incidents.length;
  const by = (c: string) => incidents.filter((i) => i.classification === c).length;
  const confirmed = by('confirmed_malicious'), suspected = by('suspected_malicious');
  const nonMal = by('outage_non_malicious'), undetermined = by('outage_undetermined');
  const outages = nonMal + undetermined;
  const countries = uniqueCountries(incidents).size;
  const multiCountry = incidents.filter((i) => i.countries.length > 1).length;
  const breaches = incidents.filter((i) => i.dataBreach === 'confirmed').length;
  const breachSuspected = incidents.filter((i) => i.dataBreach === 'suspected').length;
  const third = incidents.filter((i) => i.thirdPartyCompromise).length;
  const share = (k: number) => (n >= SMALL_SAMPLE ? ` (${pct(k, n)}%)` : '');

  const { unit, buckets } = bucketise(incidents, span);
  const columns = buckets.map((b) => ({
    key: b.start,
    label: fmtDate(b.start, false),
    title: unit === 'week' ? `Week of ${fmtDate(b.start, false)}:` : `${fmtDate(b.start, false)}:`,
    values: CLASSIFICATIONS.map((c) => b.items.filter((i) => i.classification === c.id).length),
  }));

  const trends = risingTrends(incidents, span, { industries: true });
  const significant = [...incidents].sort(bySeverity).slice(0, 5);

  const malicious = incidents.filter((i) => i.classification === 'confirmed_malicious');
  const topVector = countBy(malicious, (i) => (i.initialAccessVector === 'unknown' ? null : i.initialAccessVector))[0];
  const unknownVector = incidents.filter((i) => isMalicious(i.classification) && i.initialAccessVector === 'unknown').length;
  const topIndustry = countBy(incidents, (i) => i.industry)[0];
  const people = sum(incidents, (i) => i.affectedIndividuals);
  const undisclosed = incidents.filter((i) => i.dataBreach === 'confirmed' && i.affectedIndividuals === null).length;

  return (
    <>
      <div className="kpis">
        <Kpi label="Reported incidents" value={n} sub={`${suspected} suspected malicious`} />
        <Kpi label="Confirmed cyberattacks" value={confirmed} sub="Malicious activity confirmed" />
        <Kpi label="Technology outages" value={outages} sub={`${nonMal} non-malicious · ${undetermined} cause undetermined`} />
        <Kpi label="Affected countries" value={countries} sub={`${multiCountry} incidents span more than one`} />
        <Kpi label="Data breaches" value={breaches} sub={`Confirmed · ${breachSuspected} more suspected`} />
        <Kpi label="Third-party compromises" value={third} sub="Counted per affected organisation" />
      </div>

      {n === 0 ? <Panel title="No results"><Empty /></Panel> : (
        <>
          <Panel title="Intelligence summary" n={n} note="Generated from the filtered synthetic records. Describes publicly reported incidents only.">
            <ul className="summary">
              <li>{n} incidents were publicly reported across {countries} {countries === 1 ? 'country' : 'countries'} between {fmtDate(span.from)} and {fmtDate(span.to)}: {confirmed} confirmed malicious, {suspected} suspected malicious, {nonMal} non-malicious {nonMal === 1 ? 'outage' : 'outages'} and {undetermined} {undetermined === 1 ? 'outage' : 'outages'} of undetermined cause.</li>
              {topVector && <li>{VECTORS[topVector.key]} is the most reported initial access vector among confirmed malicious incidents ({topVector.count} of {confirmed}). The vector is unknown for {unknownVector} malicious {unknownVector === 1 ? 'incident' : 'incidents'}.</li>}
              {topIndustry && <li>{industry(topIndustry.key).label} has the most reported incidents ({topIndustry.count} of {n}{share(topIndustry.count)}). Sectors with mandatory disclosure report more, so this is not a measure of which sector is attacked most.</li>}
              <li>A third-party compromise is involved in {third} of {n} incidents{share(third)}.</li>
              <li>Disclosed figures total {fmtNum(people)} affected individuals. {undisclosed} confirmed {undisclosed === 1 ? 'breach has' : 'breaches have'} no disclosed figure, so the true total is unknown.</li>
            </ul>
          </Panel>

          <Panel title="Reported incident frequency" n={n} note={`Incidents by public disclosure date, per ${unit}. Disclosure often lags the incident by days or weeks, so recent periods are incomplete.`}>
            <StackedColumns columns={columns} unit={unit} series={CLASSIFICATIONS.map((c) => ({ label: c.short, color: c.color }))} />
          </Panel>

          <Panel title="Emerging reporting trends" n={n} note={TREND_NOTE}>
            <TrendList trends={trends} />
          </Panel>

          <Panel title="Significant incidents" note="Highest severity first. Severity rates critical service disruption, data sensitivity, operational impact and downstream consequences. Record counts and attack type are not inputs.">
            <IncidentList incidents={significant} initial={5} />
          </Panel>

          <Panel title="Data completeness" n={n} note="How many records have each field. Each row states its own sample. Gaps are shown as unknown throughout and never estimated.">
            <BarList max={100} rows={completenessRows(incidents)} />
          </Panel>

          <Panel title="Reporting limitations">
            <ul className="summary">
              <li>Counts cover incidents that were publicly reported and recorded here. Unreported incidents are absent, so nothing on this dashboard measures actual attack prevalence.</li>
              <li>Disclosure rules and media coverage differ by country and sector. Comparisons between countries or industries mostly show reporting differences.</li>
              <li>An incident affecting several countries counts once in totals and once under each country when filtered.</li>
              <li>Linked incidents (same campaign, vulnerability or third-party compromise) stay separate records and are each counted.</li>
            </ul>
          </Panel>
        </>
      )}
    </>
  );
}
