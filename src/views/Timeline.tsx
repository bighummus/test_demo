import { useMemo, useState } from 'react';
import { IncidentCard } from '../components/IncidentCard';
import { Empty, Legend } from '../components/ui';
import { INDUSTRIES, countryName } from '../data/taxonomy';
import type { Incident } from '../data/types';
import { fmtDate } from '../lib/format';
import type { ViewProps } from './types';

type Mode = 'disclosed' | 'development' | 'occurred';
const MODES: Record<Mode, { label: string; verb: string; date: (i: Incident) => string | null }> = {
  disclosed: { label: 'Disclosure date', verb: 'disclosed', date: (i) => i.disclosureDate },
  development: { label: 'Latest development', verb: 'with a development', date: (i) => i.latestDevelopmentDate },
  occurred: { label: 'Occurrence date', verb: 'occurred', date: (i) => i.occurredDate },
};

export function Timeline({ incidents }: ViewProps) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(30);
  const [mode, setMode] = useState<Mode>('disclosed');
  const m = MODES[mode];

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = incidents.filter((i) => !q || `${i.organisations.map((o) => o.name).join(' ')} ${i.countries.map(countryName).join(' ')} ${i.summary}`.toLowerCase().includes(q));
    const dated = list.filter((i) => m.date(i)).sort((a, b) => (m.date(a)! < m.date(b)! ? 1 : m.date(a)! > m.date(b)! ? -1 : 0));
    const undated = list.filter((i) => !m.date(i));
    const days = new Map<string, Incident[]>();
    for (const i of [...dated, ...undated].slice(0, limit)) {
      const k = m.date(i) ?? 'unknown';
      days.set(k, [...(days.get(k) ?? []), i]);
    }
    return { total: list.length, undated: undated.length, days: [...days.entries()] };
  }, [incidents, query, limit, m]);

  return (
    <>
      <div className="tl-tools">
        <input type="search" placeholder="Search incidents" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(30); }} aria-label="Search incidents" />
        <label className="select">
          <span className="sr">Order timeline by</span>
          <select value={mode} onChange={(e) => { setMode(e.target.value as Mode); setLimit(30); }}>
            {(Object.keys(MODES) as Mode[]).map((k) => <option key={k} value={k}>{MODES[k].label}</option>)}
          </select>
        </label>
      </div>
      <p className="tl-count">{groups.total} reported incidents, newest first by {m.label.toLowerCase()}.{mode === 'occurred' && groups.undated > 0 && ` ${groups.undated} with an unknown occurrence date are listed last.`}</p>
      <Legend items={INDUSTRIES.map((i) => ({ label: i.label, color: i.color }))} />
      {groups.total === 0 ? <Empty /> : (
        <ol className="timeline">
          {groups.days.map(([day, items]) => (
            <li key={day}>
              <h3><span className="tl-dot" aria-hidden="true" />{day === 'unknown' ? 'Occurrence date unknown' : fmtDate(day)}<small>{items.length} {m.verb}</small></h3>
              {items.map((i) => <IncidentCard key={i.id} incident={i} dateLabel={mode === 'disclosed' ? null : `Disclosed ${fmtDate(i.disclosureDate, false)}`} />)}
            </li>
          ))}
        </ol>
      )}
      {groups.total > limit && (
        <button type="button" className="more" onClick={() => setLimit(limit + 30)}>Show more ({groups.total - limit} remaining)</button>
      )}
    </>
  );
}
