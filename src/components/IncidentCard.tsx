import { useState, type ReactNode } from 'react';
import type { Incident } from '../data/types';
import {
  ATTACK_TYPES, BREACH, CONFIRMATION, GROUP_KINDS, INTEL_CONFIDENCE, SOURCE_CREDIBILITY, SOURCE_TYPES,
  STATUSES, VECTORS, classification, countryName, industry,
} from '../data/taxonomy';
import { fmtDate, fmtDateTime, fmtHours, fmtNum, fmtUsd } from '../lib/format';
import { useGroups } from '../lib/groups';
import { FACTORS, factorLabel, severityLevel, severityOf } from '../lib/severity';
import { ClassBadge, Unknown } from './ui';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (<><dt>{label}</dt><dd>{children}</dd></>);
}

const ROLE = { primary: 'Primary', affected: 'Also affected', supplier: 'Third party compromised' };

/** Expandable incident record. Used by every view so an incident always reads the same way. */
export function IncidentCard({ incident: i, dateLabel }: { incident: Incident; dateLabel?: string | null }) {
  const [open, setOpen] = useState(false);
  const groups = useGroups();
  const ind = industry(i.industry);
  const sev = severityOf(i);
  const sevLevel = severityLevel(sev.level);
  const primary = i.organisations[0];
  const others = i.organisations.filter((o) => o.role === 'affected').length;
  const panelId = `inc-${i.id}`;
  const countries = i.countries.length <= 2 ? i.countries.map(countryName).join(', ') : `${countryName(i.countries[0])} +${i.countries.length - 1} countries`;
  const meta = dateLabel === undefined ? `Disclosed ${fmtDate(i.disclosureDate, false)}` : dateLabel;
  return (
    <article className={`inc${open ? ' open' : ''}`} style={{ borderLeftColor: ind.color }}>
      <button type="button" className="inc-head" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <span className="inc-line1">
          <span className="inc-org">{primary.name}{others > 0 && <span className="inc-more"> +{others} {others === 1 ? 'other' : 'others'}</span>}</span>
          <ClassBadge id={i.classification} />
        </span>
        <span className="inc-meta">{countries} · {ind.label}{meta && <> · {meta}</>}</span>
        <span className="inc-summary">{i.summary}</span>
        <span className="inc-chips">
          <span className="chip sev"><i style={{ background: sevLevel.color }} />{sevLevel.label} severity{sev.provisional && ' (provisional)'}</span>
          {i.affectedIndividuals !== null && <span className="chip">{fmtNum(i.affectedIndividuals)} affected</span>}
          {i.downtimeHours !== null && <span className="chip">{fmtHours(i.downtimeHours)} disruption</span>}
          {i.relatedGroupIds.length > 0 && <span className="chip">Linked</span>}
          {i.aiRelated && <span className="chip">AI-related</span>}
          <span className="inc-toggle" aria-hidden="true">{open ? 'Hide detail' : 'Detail'}</span>
        </span>
      </button>
      {open && (
        <div className="inc-body" id={panelId}>
          <dl>
            <Row label={i.organisations.length > 1 ? 'Organisations' : 'Organisation'}>
              <ul className="plain">
                {i.organisations.map((o) => (
                  <li key={o.name}>{o.name}{i.organisations.length > 1 && <span className="dim"> ({ROLE[o.role]}, {countryName(o.country)})</span>}</li>
                ))}
              </ul>
            </Row>
            <Row label={i.countries.length > 1 ? 'Affected countries' : 'Country'}>{i.countries.map(countryName).join(', ')}</Row>
            <Row label="Industry">{ind.label}</Row>
            <Row label="Incident occurred">{i.occurredDate ? fmtDate(i.occurredDate) : <Unknown />}</Row>
            <Row label="Disclosed">{fmtDate(i.disclosureDate)}</Row>
            <Row label="Latest development">{fmtDate(i.latestDevelopmentDate)}: {i.latestDevelopment}</Row>
            <Row label="Classification">{classification(i.classification).label}</Row>
            <Row label="Incident confirmation">{CONFIRMATION[i.confirmation]}</Row>
            <Row label="Intelligence confidence">{INTEL_CONFIDENCE[i.intelligenceConfidence]} <span className="dim">(analyst confidence in this record)</span></Row>
            <Row label="Initial access vector">{i.initialAccessVector === 'unknown' ? <Unknown /> : VECTORS[i.initialAccessVector]}</Row>
            <Row label="Attack type">{i.attackType === 'unknown' ? <Unknown /> : ATTACK_TYPES[i.attackType]}</Row>
            <Row label="Operational impact">{i.operationalImpact}</Row>
            <Row label="Data exposure">{i.dataExposure} <span className="dim">(Breach status: {BREACH[i.dataBreach]})</span></Row>
            <Row label="Affected individuals">{i.affectedIndividuals !== null ? i.affectedIndividuals.toLocaleString('en-AU') : <Unknown label="Unknown / not disclosed" />}</Row>
            <Row label="Financial impact">{i.financialImpactUsd !== null ? fmtUsd(i.financialImpactUsd) : <Unknown label="Unknown / not disclosed" />}</Row>
            <Row label="Severity">
              <b>{sevLevel.label}</b> <span className="dim">(score {sev.score} of 15{sev.provisional && `, provisional: ${sev.unknownFactors} of 4 factors unknown`})</span>
              <ul className="plain factors">
                {FACTORS.map((f) => {
                  const v = i.severityFactors[f.key];
                  return <li key={f.key}><span>{f.label}</span>{v === null ? <Unknown /> : <span>{factorLabel(v)} ({v}/3)</span>}</li>;
                })}
              </ul>
            </Row>
            {(i.classification === 'confirmed_malicious' || i.classification === 'suspected_malicious') && <Row label="Threat actor">{i.threatActor ?? <Unknown label="Unknown / unattributed" />}</Row>}
            {i.exploitedVulnerability && <Row label="Exploited vulnerability">{i.exploitedVulnerability.id}: {i.exploitedVulnerability.product}</Row>}
            {i.aiDetail && <Row label="AI involvement">{i.aiDetail}</Row>}
            {i.relatedGroupIds.length > 0 && (
              <Row label="Linked to">
                <ul className="plain">
                  {i.relatedGroupIds.map((gid) => {
                    const g = groups.byId.get(gid);
                    const count = (groups.members.get(gid)?.length ?? 1) - 1;
                    return <li key={gid}>{g ? `${GROUP_KINDS[g.kind]}: ${g.name}` : gid} <span className="dim">({count} other {count === 1 ? 'incident' : 'incidents'}, each a separate record)</span></li>;
                  })}
                </ul>
              </Row>
            )}
            <Row label="Investigation status">{STATUSES[i.investigationStatus]}</Row>
            <Row label={`Sources (${i.sources.length})`}>
              <ul className="sources">
                {i.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer noopener">{s.label}</a>
                    <span className="dim">{SOURCE_TYPES[s.type]} · Credibility: {SOURCE_CREDIBILITY[s.credibility]} · {fmtDate(s.publishedDate)}</span>
                  </li>
                ))}
              </ul>
            </Row>
            <Row label="Record updated">{fmtDateTime(i.lastUpdated)}</Row>
          </dl>
          <p className="inc-id">{i.id}{i.isSynthetic && ' · synthetic demonstration record'}</p>
        </div>
      )}
    </article>
  );
}

/** Incident list with incremental "show more". */
export function IncidentList({ incidents, initial = 8 }: { incidents: Incident[]; initial?: number }) {
  const [limit, setLimit] = useState(initial);
  return (
    <div className="inc-list">
      {incidents.slice(0, limit).map((i) => <IncidentCard key={i.id} incident={i} />)}
      {incidents.length > limit && (
        <button type="button" className="more" onClick={() => setLimit(limit + 20)}>
          Show more ({incidents.length - limit} remaining)
        </button>
      )}
    </div>
  );
}
