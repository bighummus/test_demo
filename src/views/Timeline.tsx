import { useMemo, useState } from 'react';
import { IncidentCard } from '../components/IncidentCard';
import { Empty, Legend } from '../components/ui';
import { INDUSTRIES, countryName } from '../data/taxonomy';
import { fmtDate } from '../lib/format';
import type { ViewProps } from './types';

export function Timeline({ incidents }: ViewProps) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(30);
  const [newestFirst, setNewestFirst] = useState(true);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = incidents.filter((i) => !q || `${i.organisation} ${countryName(i.country)} ${i.summary}`.toLowerCase().includes(q));
    const sorted = newestFirst ? list : [...list].reverse();
    const m = new Map<string, typeof list>();
    for (const i of sorted.slice(0, limit)) m.set(i.disclosureDate, [...(m.get(i.disclosureDate) ?? []), i]);
    return { total: list.length, days: [...m.entries()] };
  }, [incidents, query, limit, newestFirst]);

  return (
    <>
      <div className="tl-tools">
        <input type="search" placeholder="Search organisation, country or summary" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(30); }} aria-label="Search incidents" />
        <button type="button" className="ghost" onClick={() => setNewestFirst(!newestFirst)}>{newestFirst ? 'Newest first' : 'Oldest first'}</button>
      </div>
      <Legend items={INDUSTRIES.map((i) => ({ label: i.label, color: i.color }))} />
      {groups.total === 0 ? <Empty /> : (
        <ol className="timeline">
          {groups.days.map(([day, items]) => (
            <li key={day}>
              <h3><span className="tl-dot" aria-hidden="true" />{fmtDate(day)}<small>{items.length} {items.length === 1 ? 'incident' : 'incidents'} disclosed</small></h3>
              {items.map((i) => <IncidentCard key={i.id} incident={i} showDate={false} />)}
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
