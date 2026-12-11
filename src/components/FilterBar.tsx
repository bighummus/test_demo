import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Incident } from '../data/types';
import { CLASSIFICATIONS, INDUSTRIES, STATUSES, VECTORS, countryName } from '../data/taxonomy';
import { DEFAULT_FILTERS, activeFilterCount, type DatePreset, type Filters } from '../lib/filters';
import { fmtDate } from '../lib/format';

type ListKey = 'countries' | 'industries' | 'classifications' | 'vectors' | 'statuses';
type SheetKey = ListKey | 'date';
interface Option { value: string; label: string; color?: string }

const DATE_PRESETS: { id: DatePreset; label: string; short: string }[] = [
  { id: '7d', label: 'Last 7 days', short: '7 days' },
  { id: '30d', label: 'Last 30 days', short: '30 days' },
  { id: '90d', label: 'Last 90 days', short: '90 days' },
  { id: 'all', label: 'All dates', short: 'All dates' },
  { id: 'custom', label: 'Custom range', short: 'Custom' },
];

const TITLES: Record<SheetKey, string> = {
  date: 'Date range (disclosure date)', countries: 'Country', industries: 'Industry',
  classifications: 'Incident classification', vectors: 'Attack vector', statuses: 'Investigation status',
};
const CHIP: Record<ListKey, string> = {
  countries: 'Country', industries: 'Industry', classifications: 'Classification', vectors: 'Vector', statuses: 'Status',
};

export function FilterBar({ filters, onChange, all, shown }: {
  filters: Filters; onChange: (f: Filters) => void; all: Incident[]; shown: number;
}) {
  const [sheet, setSheet] = useState<SheetKey | null>(null);

  // Only offer values present in the data, so a filter can't lead to a guaranteed empty result.
  const present = <T extends string>(get: (i: Incident) => T) => new Set(all.map(get));
  const countries = [...present((i) => i.country)].map((c) => ({ value: c, label: countryName(c) })).sort((a, b) => a.label.localeCompare(b.label));
  const vectorsPresent = present((i) => i.initialAccessVector);
  const options: Record<ListKey, Option[]> = {
    countries,
    industries: INDUSTRIES.map((i) => ({ value: i.id, label: i.label, color: i.color })),
    classifications: CLASSIFICATIONS.map((c) => ({ value: c.id, label: c.label, color: c.color })),
    vectors: Object.entries(VECTORS).filter(([k]) => vectorsPresent.has(k as never)).map(([value, label]) => ({ value, label })),
    statuses: Object.entries(STATUSES).map(([value, label]) => ({ value, label })),
  };

  const chipText = (k: ListKey) => {
    const sel = filters[k] as string[];
    if (!sel.length) return CHIP[k];
    if (sel.length === 1) return options[k].find((o) => o.value === sel[0])?.label ?? sel[0];
    return `${CHIP[k]} · ${sel.length}`;
  };
  const dateText = filters.datePreset === 'custom'
    ? `${filters.from ? fmtDate(filters.from, false) : 'Start'} to ${filters.to ? fmtDate(filters.to, false) : 'latest'}`
    : DATE_PRESETS.find((p) => p.id === filters.datePreset)!.short;
  const active = activeFilterCount(filters);

  return (
    <>
      <div className="filterbar">
        <div className="chips" role="toolbar" aria-label="Global filters">
          <button type="button" className={`fchip${filters.datePreset !== DEFAULT_FILTERS.datePreset ? ' on' : ''}`} onClick={() => setSheet('date')}>{dateText}</button>
          {(Object.keys(CHIP) as ListKey[]).map((k) => (
            <button type="button" key={k} className={`fchip${(filters[k] as string[]).length ? ' on' : ''}`} onClick={() => setSheet(k)}>{chipText(k)}</button>
          ))}
        </div>
        <div className="filter-status">
          <span><b>{shown}</b> of {all.length} incidents</span>
          {active > 0 && <button type="button" className="link" onClick={() => onChange(DEFAULT_FILTERS)}>Reset filters ({active})</button>}
        </div>
      </div>
      {sheet && (
        <Sheet title={TITLES[sheet]} onClose={() => setSheet(null)}
          onClear={() => onChange(sheet === 'date' ? { ...filters, datePreset: DEFAULT_FILTERS.datePreset, from: '', to: '' } : { ...filters, [sheet]: [] })}>
          {sheet === 'date' ? (
            <div className="opts">
              {DATE_PRESETS.map((p) => (
                <label key={p.id} className="opt">
                  <input type="radio" name="datepreset" checked={filters.datePreset === p.id} onChange={() => onChange({ ...filters, datePreset: p.id })} />
                  <span>{p.label}</span>
                </label>
              ))}
              {filters.datePreset === 'custom' && (
                <div className="daterow">
                  <label>From<input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => onChange({ ...filters, from: e.target.value })} /></label>
                  <label>To<input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => onChange({ ...filters, to: e.target.value })} /></label>
                </div>
              )}
            </div>
          ) : (
            <div className="opts">
              {options[sheet].map((o) => {
                const sel = filters[sheet] as string[];
                const on = sel.includes(o.value);
                return (
                  <label key={o.value} className="opt">
                    <input type="checkbox" checked={on} onChange={() => onChange({ ...filters, [sheet]: on ? sel.filter((v) => v !== o.value) : [...sel, o.value] })} />
                    {o.color && <i className="swatch" style={{ background: o.color }} />}
                    <span>{o.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </Sheet>
      )}
    </>
  );
}

function Sheet({ title, children, onClose, onClear }: { title: string; children: React.ReactNode; onClose: () => void; onClear: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  // Portalled to <body> so the sheet sits above the sticky header and the bottom nav.
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="link" onClick={onClear}>Clear</button>
        </header>
        <div className="sheet-body">{children}</div>
        <button type="button" className="primary" onClick={onClose}>Done</button>
      </div>
    </div>,
    document.body,
  );
}
