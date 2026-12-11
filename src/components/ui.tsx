import type { ReactNode } from 'react';
import type { Classification, IndustryId } from '../data/types';
import { classification, industry } from '../data/taxonomy';
import { SMALL_SAMPLE } from '../lib/stats';

/** Card with a title. Pass `n` to show the sample size and a small-sample caution. */
export function Panel({ title, note, children, n, unit = 'incidents' }: {
  title: string; note?: ReactNode; children: ReactNode; n?: number; unit?: string;
}) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2>{title}</h2>
        {n !== undefined && <span className="panel-n" title={`Sample size: ${n} ${unit}`}>n = {n}</span>}
      </header>
      {note && <p className="panel-note">{note}</p>}
      {n !== undefined && n > 0 && n < SMALL_SAMPLE && (
        <p className="caution">Small sample ({n} {unit}). Treat as indicative only.</p>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

/** Explicit marker for missing information. Never replace with an inferred value. */
export function Unknown({ label = 'Unknown' }: { label?: string }) {
  return <span className="unknown">{label}</span>;
}

export function ClassBadge({ id }: { id: Classification }) {
  const c = classification(id);
  return (
    <span className="badge" title={c.label}>
      <i style={{ background: c.color }} />{c.short}
    </span>
  );
}

export function IndustryTag({ id }: { id: IndustryId }) {
  const ind = industry(id);
  return <span className="ind-tag"><i style={{ background: ind.color }} />{ind.label}</span>;
}

export function Empty({ children = 'No incidents match the current filters.' }: { children?: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="legend">
      {items.map((i) => <li key={i.label}><i style={{ background: i.color }} />{i.label}</li>)}
    </ul>
  );
}
