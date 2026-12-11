import { useState } from 'react';
import { BarList, SegmentBar } from '../components/charts';
import { IncidentList } from '../components/IncidentCard';
import { Empty, Kpi, Panel } from '../components/ui';
import { CLASSIFICATIONS, INDUSTRIES, VECTORS, industry } from '../data/taxonomy';
import type { IndustryId } from '../data/types';
import { fmtNum } from '../lib/format';
import { countBy, halves, sum } from '../lib/stats';
import type { ViewProps } from './types';

export function Industries({ incidents, span }: ViewProps) {
  const [picked, setPicked] = useState<IndustryId | null>(null);
  const [early, late] = halves(incidents, span);
  const rows = INDUSTRIES.map((ind) => {
    const count = incidents.filter((i) => i.industry === ind.id).length;
    const e = early.filter((i) => i.industry === ind.id).length;
    const l = late.filter((i) => i.industry === ind.id).length;
    const trend = l > e ? `▲ Rising (${e} → ${l})` : l < e ? `▼ Falling (${e} → ${l})` : `– Steady (${e} → ${l})`;
    return { key: ind.id, label: ind.label, value: count, color: ind.color, sub: trend };
  }).filter((r) => r.value > 0).sort((a, b) => b.value - a.value);

  const selected = picked && rows.some((r) => r.key === picked) ? picked : (rows[0]?.key as IndustryId | undefined) ?? null;
  const list = selected ? incidents.filter((i) => i.industry === selected) : [];
  const vectors = countBy(list, (i) => i.initialAccessVector);
  const high = (k: 'confidentiality' | 'integrity' | 'availability') => list.filter((i) => i.impact[k] === 'high').length;

  if (!rows.length) return <Panel title="Industries"><Empty /></Panel>;
  return (
    <>
      <Panel title="Incidents by industry" note="Tap an industry to see its incidents. Trend compares the earlier and later half of the selected period.">
        <BarList rows={rows} selected={selected} onSelect={(k) => setPicked(k as IndustryId)} />
      </Panel>

      {selected && (
        <>
          <h2 className="section-title"><i style={{ background: industry(selected).color }} />{industry(selected).label}</h2>
          <div className="kpis">
            <Kpi label="Incidents" value={list.length} />
            <Kpi label="Confirmed data breaches" value={list.filter((i) => i.dataBreach === 'confirmed').length} />
            <Kpi label="Affected individuals" value={fmtNum(sum(list, (i) => i.affectedIndividuals))} sub="Disclosed figures only" />
            <Kpi label="Third-party compromises" value={list.filter((i) => i.thirdPartyCompromise).length} />
          </div>
          <Panel title="Classification">
            <SegmentBar segments={CLASSIFICATIONS.map((c) => ({ key: c.id, label: c.short, color: c.color, value: list.filter((i) => i.classification === c.id).length }))} />
          </Panel>
          <Panel title="Common attack vectors">
            <BarList rows={vectors.map((v) => ({ key: v.key, label: VECTORS[v.key], value: v.count, color: industry(selected).color, muted: v.key === 'unknown' || v.key === 'not_applicable' }))} />
          </Panel>
          <Panel title="Impact breakdown" note="Incidents rated high impact on each property.">
            <BarList max={list.length} rows={[
              { key: 'c', label: 'Confidentiality', value: high('confidentiality') },
              { key: 'i', label: 'Integrity', value: high('integrity') },
              { key: 'a', label: 'Availability', value: high('availability') },
            ].map((r) => ({ ...r, display: `${r.value} of ${list.length}` }))} />
          </Panel>
          <Panel title={`${industry(selected).label} incidents`}>
            <IncidentList key={selected} incidents={list} />
          </Panel>
        </>
      )}
    </>
  );
}
