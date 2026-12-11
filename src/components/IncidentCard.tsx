import { useState, type ReactNode } from 'react';
import type { Incident } from '../data/types';
import { ATTACK_TYPES, BREACH, CONFIDENCE, STATUSES, VECTORS, classification, countryName, industry } from '../data/taxonomy';
import { fmtDate, fmtDateTime, fmtHours, fmtNum, fmtUsd } from '../lib/format';
import { ClassBadge, Unknown } from './ui';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (<><dt>{label}</dt><dd>{children}</dd></>);
}

/** Expandable incident record. Used by every view so an incident always reads the same way. */
export function IncidentCard({ incident: i, showDate = true }: { incident: Incident; showDate?: boolean }) {
  const [open, setOpen] = useState(false);
  const ind = industry(i.industry);
  const panelId = `inc-${i.id}`;
  return (
    <article className={`inc${open ? ' open' : ''}`} style={{ borderLeftColor: ind.color }}>
      <button type="button" className="inc-head" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <span className="inc-line1">
          <span className="inc-org">{i.organisation}</span>
          <ClassBadge id={i.classification} />
        </span>
        <span className="inc-meta">
          {countryName(i.country)} · {ind.label}{showDate && <> · {fmtDate(i.disclosureDate, false)}</>}
        </span>
        <span className="inc-summary">{i.summary}</span>
        <span className="inc-chips">
          {i.affectedIndividuals !== null && <span className="chip">{fmtNum(i.affectedIndividuals)} affected</span>}
          {i.downtimeHours !== null && <span className="chip">{fmtHours(i.downtimeHours)} disruption</span>}
          {i.thirdPartyCompromise && <span className="chip">Third party</span>}
          {i.aiRelated && <span className="chip">AI-related</span>}
          <span className="inc-toggle" aria-hidden="true">{open ? 'Hide detail' : 'Detail'}</span>
        </span>
      </button>
      {open && (
        <div className="inc-body" id={panelId}>
          <dl>
            <Row label="Organisation">{i.organisation}</Row>
            <Row label="Country">{countryName(i.country)}</Row>
            <Row label="Industry">{ind.label}</Row>
            <Row label="Disclosure date">{fmtDate(i.disclosureDate)}</Row>
            <Row label="Incident date">{i.incidentDate ? fmtDate(i.incidentDate) : <Unknown />}</Row>
            <Row label="Classification">{classification(i.classification).label}</Row>
            <Row label="Initial access vector">{i.initialAccessVector === 'unknown' ? <Unknown /> : VECTORS[i.initialAccessVector]}</Row>
            <Row label="Attack type">{i.attackType === 'unknown' ? <Unknown /> : ATTACK_TYPES[i.attackType]}</Row>
            <Row label="Operational impact">{i.operationalImpact}</Row>
            <Row label="Data exposure">{i.dataExposure} <span className="dim">(Breach status: {BREACH[i.dataBreach]})</span></Row>
            <Row label="Affected individuals">{i.affectedIndividuals !== null ? i.affectedIndividuals.toLocaleString('en-AU') : <Unknown label="Unknown / not disclosed" />}</Row>
            <Row label="Financial impact">{i.financialImpactUsd !== null ? fmtUsd(i.financialImpactUsd) : <Unknown label="Unknown / not disclosed" />}</Row>
            {i.classification !== 'outage' && <Row label="Threat actor">{i.threatActor ?? <Unknown label="Unknown / unattributed" />}</Row>}
            {i.exploitedVulnerability && <Row label="Exploited vulnerability">{i.exploitedVulnerability.id}: {i.exploitedVulnerability.product}</Row>}
            {i.aiDetail && <Row label="AI involvement">{i.aiDetail}</Row>}
            <Row label="Investigation status">{STATUSES[i.investigationStatus]}</Row>
            <Row label="Information confidence">{CONFIDENCE[i.confidence]}</Row>
            <Row label="Sources">
              <ul className="sources">
                {i.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer noopener">{s.label}</a></li>)}
              </ul>
            </Row>
            <Row label="Last updated">{fmtDateTime(i.lastUpdated)}</Row>
          </dl>
          <p className="inc-id">{i.id}{i.isSynthetic && ' · synthetic demonstration record'}</p>
        </div>
      )}
    </article>
  );
}

/** Incident list with incremental "show more". */
export function IncidentList({ incidents, initial = 8, showDate }: { incidents: Incident[]; initial?: number; showDate?: boolean }) {
  const [limit, setLimit] = useState(initial);
  return (
    <div className="inc-list">
      {incidents.slice(0, limit).map((i) => <IncidentCard key={i.id} incident={i} showDate={showDate} />)}
      {incidents.length > limit && (
        <button type="button" className="more" onClick={() => setLimit(limit + 20)}>
          Show more ({incidents.length - limit} remaining)
        </button>
      )}
    </div>
  );
}
