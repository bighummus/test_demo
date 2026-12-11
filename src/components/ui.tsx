import type { ReactNode } from 'react';
import type { Classification, IndustryId } from '../data/types';
import { classification, industry } from '../data/taxonomy';

export function Panel({ title, note, children, action }: { title: string; note?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2>{title}</h2>
        {action}
      </header>
      {note && <p className="panel-note">{note}</p>}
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
    <span className={`badge badge-${id}`} title={c.label}>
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
