import { useEffect, useMemo, useState } from 'react';
import { BottomNav, VIEWS, type ViewId } from './components/BottomNav';
import { FilterBar } from './components/FilterBar';
import { incidentRepository } from './data/repository';
import type { Incident } from './data/types';
import { DEFAULT_FILTERS, applyFilters, resolveRange, type Filters } from './lib/filters';
import { fmtDate } from './lib/format';
import { dateSpan } from './lib/stats';
import { AttackIntel } from './views/AttackIntel';
import { Impact } from './views/Impact';
import { Industries } from './views/Industries';
import { Overview } from './views/Overview';
import { Timeline } from './views/Timeline';

const viewFromHash = (): ViewId => {
  const h = window.location.hash.replace('#', '');
  return VIEWS.some((v) => v.id === h) ? (h as ViewId) : 'overview';
};

export function App() {
  const [all, setAll] = useState<Incident[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [view, setView] = useState<ViewId>(viewFromHash);
  const asAt = incidentRepository.asAt();

  useEffect(() => { incidentRepository.list().then(setAll).catch((e) => setError(String(e))); }, []);
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (v: ViewId) => { window.location.hash = v; setView(v); window.scrollTo(0, 0); };

  const filtered = useMemo(() => (all ? applyFilters(all, filters, asAt) : []), [all, filters, asAt]);
  const span = useMemo(() => dateSpan(all ?? [], resolveRange(filters, asAt), asAt), [all, filters, asAt]);
  const props = { incidents: filtered, span };

  return (
    <div className="app">
      <div className="top">
        <header className="appbar">
          <h1><span className="logo" aria-hidden="true" />CyberPulse</h1>
          <span className="asat">As at {fmtDate(asAt)}</span>
          {incidentRepository.isDemo && <span className="demo-pill">Synthetic demo data</span>}
        </header>
        {all && <FilterBar filters={filters} onChange={setFilters} all={all} shown={filtered.length} />}
      </div>
      <main>
        {error && <p className="empty">Couldn't load incidents: {error}</p>}
        {!all && !error && <p className="empty">Loading incidents…</p>}
        {all && view === 'overview' && <Overview {...props} />}
        {all && view === 'timeline' && <Timeline {...props} />}
        {all && view === 'industries' && <Industries {...props} />}
        {all && view === 'attack' && <AttackIntel {...props} />}
        {all && view === 'impact' && <Impact {...props} />}
        {incidentRepository.isDemo && (
          <p className="disclaimer">All organisations, threat actors, vulnerability identifiers, figures and source links in this demonstration are synthetic. None describe real incidents.</p>
        )}
      </main>
      <BottomNav view={view} onChange={go} />
    </div>
  );
}
