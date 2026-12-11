export type ViewId = 'overview' | 'timeline' | 'industries' | 'attack' | 'impact';

const ICONS: Record<ViewId, string> = {
  overview: 'M4 13h6V4H4v9zm0 7h6v-5H4v5zm10 0h6v-9h-6v9zm0-16v5h6V4h-6z',
  timeline: 'M7 3v18M7 6h10M7 12h13M7 18h8',
  industries: 'M3 21h18M5 21V9l5 3V9l5 3V5h4v16',
  attack: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zm0 5v5m0 3v.5',
  impact: 'M3 12h4l2-6 4 12 2-6h6',
};

export const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'industries', label: 'Industries' },
  { id: 'attack', label: 'Attack intel' },
  { id: 'impact', label: 'Impact' },
];

export function BottomNav({ view, onChange }: { view: ViewId; onChange: (v: ViewId) => void }) {
  return (
    <nav className="bottomnav" aria-label="Dashboards">
      {VIEWS.map((v) => (
        <button type="button" key={v.id} className={view === v.id ? 'active' : ''} aria-current={view === v.id ? 'page' : undefined} onClick={() => onChange(v.id)}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS[v.id]} />
          </svg>
          <span>{v.label}</span>
        </button>
      ))}
    </nav>
  );
}
