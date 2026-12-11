import { useState, type PointerEvent, type ReactNode } from 'react';
import { Legend } from './ui';

const NEUTRAL = '#5d6b80';
const ACCENT = '#338ced';

export interface BarRow {
  key: string;
  label: string;
  value: number;
  color?: string;
  muted?: boolean;       // unknown / not applicable rows
  display?: string;      // formatted value
  sub?: ReactNode;       // small text under the label
}

/** Horizontal bars with the value printed on every row, so nothing depends on hover. */
export function BarList({ rows, selected, onSelect, max }: {
  rows: BarRow[]; selected?: string | null; onSelect?: (key: string) => void; max?: number;
}) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="barlist">
      {rows.map((r) => {
        const body = (
          <>
            <span className="bar-top">
              <span className={`bar-label${r.muted ? ' muted' : ''}`}>{r.label}</span>
              <span className="bar-value">{r.display ?? r.value}</span>
            </span>
            <span className="bar-track">
              <span className="bar-fill" style={{ width: `${(r.value / top) * 100}%`, background: r.muted ? NEUTRAL : r.color ?? ACCENT }} />
            </span>
            {r.sub && <span className="bar-sub">{r.sub}</span>}
          </>
        );
        return (
          <li key={r.key}>
            {onSelect
              ? <button type="button" className={`bar-row selectable${selected === r.key ? ' selected' : ''}`} aria-pressed={selected === r.key} onClick={() => onSelect(r.key)}>{body}</button>
              : <div className="bar-row">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export interface Segment { key: string; label: string; value: number; color: string }

/** One stacked bar plus a legend carrying the counts. */
export function SegmentBar({ segments, label }: { segments: Segment[]; label?: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  return (
    <div className="segbar">
      {label && <div className="segbar-label">{label}</div>}
      <div className="segbar-track" role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
        {total === 0 ? <span className="segbar-empty" /> : segments.filter((s) => s.value > 0).map((s) => (
          <span key={s.key} style={{ flexGrow: s.value, background: s.color }} />
        ))}
      </div>
      <Legend items={segments.map((s) => ({ label: `${s.label} ${s.value}`, color: s.color }))} />
    </div>
  );
}

export interface Column { key: string; label: string; title: string; values: number[] }

/**
 * Stacked columns over time. Tap, drag or hover across the chart to read a column's values
 * in the line above. A table of the same numbers is one tap away.
 */
export function StackedColumns({ columns, series, unit, height = 132 }: {
  columns: Column[]; series: { label: string; color: string }[]; unit: string; height?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const totals = columns.map((c) => c.values.reduce((a, b) => a + b, 0));
  const peak = Math.max(1, ...totals);
  const top = niceMax(peak);
  const labelEvery = Math.ceil(columns.length / 5);
  const shown = active !== null && columns[active] ? columns[active] : null;
  // Columns can be narrower than a fingertip, so the whole plot is one touch surface.
  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const idx = Math.floor(((e.clientX - r.left) / r.width) * columns.length);
    setActive(Math.max(0, Math.min(columns.length - 1, idx)));
  };
  return (
    <div className="cols-wrap">
      <div className="cols-readout" aria-live="polite">
        {shown
          ? <><b>{shown.title} {totals[active!]} reported.</b> {series.map((s, i) => `${s.label} ${shown.values[i]}`).join(' · ')}</>
          : <>Tap or drag across the chart for detail. Peak {peak} per {unit}.</>}
      </div>
      <div className="cols" style={{ height }}>
        <div className="cols-grid" aria-hidden="true">
          {[top, top / 2, 0].map((t) => <span key={t}><em>{Number.isInteger(t) ? t : ''}</em></span>)}
        </div>
        <div className="cols-bars" onPointerDown={scrub} onPointerMove={scrub}>
          {columns.map((c, idx) => (
            <button type="button" key={c.key} className={`col${active === idx ? ' active' : ''}`}
              aria-label={`${c.title} ${series.map((s, i) => `${s.label} ${c.values[i]}`).join(', ')}`}
              onFocus={() => setActive(idx)}>
              <span className="col-stack">
                {c.values.map((v, i) => v > 0 && (
                  <span key={i} style={{ height: `${(v / top) * 100}%`, background: series[i].color }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="cols-x" aria-hidden="true">
        {columns.map((c, idx) => <span key={c.key}>{idx % labelEvery === 0 ? c.label : ''}</span>)}
      </div>
      <Legend items={series} />
      <button type="button" className="ghost table-toggle" aria-expanded={table} onClick={() => setTable(!table)}>{table ? 'Hide table' : 'Show as table'}</button>
      {table && (
        <div className="table-scroll">
          <table>
            <thead><tr><th>{unit === 'week' ? 'Week of' : 'Day'}</th>{series.map((s) => <th key={s.label}>{s.label}</th>)}<th>Total</th></tr></thead>
            <tbody>
              {columns.map((c, idx) => (
                <tr key={c.key}><th>{c.label}</th>{c.values.map((v, i) => <td key={i}>{v}</td>)}<td>{totals[idx]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function niceMax(n: number) {
  if (n <= 4) return 4;
  const steps = [6, 8, 10, 12, 16, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500, 1000];
  return steps.find((s) => s >= n) ?? Math.ceil(n / 500) * 500;
}
