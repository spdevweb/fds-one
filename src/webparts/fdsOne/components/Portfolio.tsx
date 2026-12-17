import * as React from 'react';
import { IData, IInitiative, IProject, CHOICES } from '../services/models';
import { fmt, initials, pctNum } from './util';
import { tagClass } from './styles';

export function currentInitiative(inits: IInitiative[]): IInitiative | undefined {
  const open = inits.filter((i) => ['Live', 'Cancelled'].indexOf(i.status) < 0);
  return open.sort((a, b) => (b.submitted || '').localeCompare(a.submitted || ''))[0];
}
export function missingCount(p: IProject): string[] {
  const miss: string[] = [];
  if (!p.abbr) miss.push('Abbreviation');
  if (!p.org) miss.push('Organization');
  if (!p.sponsor.length) miss.push('Project sponsor');
  if (!p.clientPoc.length) miss.push('Client POC');
  if (!p.intakeSource) miss.push('Intake source');
  if (!p.platform) miss.push('Original platform');
  if (!p.techOverview) miss.push('Technical solution overview');
  if (!p.priorities.length) miss.push('Agency priority');
  if (!p.priorityNarrative) miss.push('Agency priority narrative');
  if (!p.legal) miss.push('Legal requirement');
  if (p.legal && p.legal !== 'None' && !p.legalNarrative) miss.push('Legal requirement narrative');
  return miss;
}
export function defTotal(p: IProject): number { return p.legal && p.legal !== 'None' ? 11 : 10; }

interface IProps {
  data: IData;
  onOpen: (id: number, edit: boolean) => void;
  onNew: () => void;
  canEdit: boolean;
}

export const Portfolio: React.FC<IProps> = ({ data, onOpen, onNew, canEdit }) => {
  const [q, setQ] = React.useState('');
  const [org, setOrg] = React.useState('');
  const [pri, setPri] = React.useState('');
  const [dev, setDev] = React.useState('');
  const [status, setStatus] = React.useState('All');
  const [view, setView] = React.useState<'cards' | 'table'>('table');

  const devs = Array.from(new Set(data.projects.reduce((a: string[], p) => a.concat(p.developers), []))).sort();
  const rows = data.projects.map((p) => {
    const mine = data.initiatives.filter((i) => i.projectId === p.id);
    return { p, cur: currentInitiative(mine), team: p.developers, miss: missingCount(p) };
  });
  const base = rows.filter((r) =>
    (!q || (r.p.name + ' ' + r.p.abbr + ' ' + r.p.clientPoc.join(' ')).toLowerCase().indexOf(q.toLowerCase()) >= 0) &&
    (!org || r.p.org === org) && (!pri || r.p.priorities.indexOf(pri) >= 0) && (!dev || r.team.indexOf(dev) >= 0));
  const shown = base.filter((r) => status === 'All' || r.p.status === status);

  const orgs = Array.from(new Set(data.projects.map((p) => p.org).filter((x) => !!x))).sort();

  return (
    <div>
      <div className="fds-row">
        <div><h1 style={{ fontSize: 26 }}>Portfolio</h1><div className="fds-muted">Every product, and the work currently happening on it.</div></div>
        {canEdit ? <button className="fds-btn pri" onClick={onNew}>+ New project</button> : null}
      </div>
      <div className="fds-kpis">
        <div className="fds-card fds-kpi"><span className="fds-muted">Products</span><b>{data.projects.length}</b></div>
        <div className="fds-card fds-kpi"><span className="fds-muted">Open initiatives</span><b>{rows.filter((r) => r.cur).length}</b></div>
        <div className="fds-card fds-kpi"><span className="fds-muted">Stable products</span><b>{data.projects.filter((p) => p.status === 'Stable').length}</b></div>
        <div className="fds-card fds-kpi"><span className="fds-muted">Definitions incomplete</span><b>{rows.filter((r) => r.miss.length > 0).length}</b></div>
      </div>
      <div className="fds-filters">
        <input type="search" aria-label="Search products" placeholder="Search by name, abbreviation, or client" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Organization" value={org} onChange={(e) => setOrg(e.target.value)}><option value="">All organizations</option>{orgs.map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Agency priority" value={pri} onChange={(e) => setPri(e.target.value)}><option value="">All agency priorities</option>{CHOICES.priorities.map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Developer" value={dev} onChange={(e) => setDev(e.target.value)}><option value="">All developers</option>{devs.map((o) => <option key={o}>{o}</option>)}</select>
      </div>
      <div className="fds-chips">
        {['All'].concat(CHOICES.projectStatus).map((s) => (
          <button key={s} className={'fds-pill' + (status === s ? ' on' : '')} onClick={() => setStatus(s)}>
            {s} <span style={{ opacity: 0.75, marginLeft: 4 }}>{base.filter((r) => s === 'All' || r.p.status === s).length}</span>
          </button>
        ))}
      </div>
      <div className="fds-row" style={{ marginTop: 16 }}>
        <div className="fds-muted">Showing {shown.length} of {data.projects.length} products</div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={'fds-btn sm' + (view === 'cards' ? ' pri' : '')} onClick={() => setView('cards')}>Cards</button>
          <button className={'fds-btn sm' + (view === 'table' ? ' pri' : '')} onClick={() => setView('table')}>Table</button>
        </div>
      </div>

      {view === 'cards' ? (
        <div className="fds-grid">
          {shown.map(({ p, cur, team, miss }) => (
            <article className="fds-card fds-pcard" key={p.id}>
              <div className="fds-row" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}>
                  <h3>{p.name}</h3>
                  <div className="fds-muted">{p.abbr}{p.org ? ' · ' + p.org : ''}</div>
                </div>
                <span className={'fds-tag ' + tagClass(p.status)}>{p.status}</span>
              </div>
              <div className="fds-init">
                {cur ? (
                  <>
                    <small>{cur.type}</small>
                    <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{cur.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                      <div className="fds-bar"><div style={{ width: pctNum(cur.pct) + '%' }} /></div>
                      <span className="fds-muted">{cur.status} · {cur.pct}</span>
                    </div>
                    <div className="fds-muted" style={{ marginTop: 6 }}>Target {fmt(cur.target)}</div>
                  </>
                ) : <span className="fds-muted">No open initiative</span>}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="fds-btn pri" style={{ flex: 1 }} onClick={() => onOpen(p.id, false)}>View details</button>
                {canEdit ? <button className="fds-btn" style={{ flex: 1 }} onClick={() => onOpen(p.id, true)}>Edit</button> : null}
              </div>
              <div className="fds-row">
                <span className="fds-muted">Definition {defTotal(p) - miss.length} of {defTotal(p)}</span>
                <div className="fds-avs">{team.slice(0, 4).map((d) => <span key={d} className="fds-av" title={d}>{initials(d)}</span>)}</div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="fds-card fds-tablewrap">
          <table className="fds-table">
            <thead><tr><th>Project</th><th>Organization</th><th>Status</th><th>Sponsor</th><th>Current initiative</th><th>Progress</th><th>Target</th><th>Developers</th><th /></tr></thead>
            <tbody>
              {shown.map(({ p, cur, team }) => (
                <tr key={p.id} className="fds-trclick" onClick={() => onOpen(p.id, false)}>
                  <td><button className="fds-link" onClick={() => onOpen(p.id, false)}>{p.name}</button><div className="fds-muted">{p.abbr}</div></td>
                  <td>{p.org || '-'}</td>
                  <td><span className={'fds-tag ' + tagClass(p.status)}>{p.status}</span></td>
                  <td>{p.sponsor.length ? p.sponsor.join(', ') : '-'}</td><td>{cur ? <>{cur.title}<div className="fds-muted">{cur.type} · {cur.status}</div></> : <span className="fds-muted">None</span>}</td>
                  <td>{cur ? cur.pct : '-'}</td>
                  <td>{cur ? fmt(cur.target) : '-'}</td><td>{team.length ? team.join(', ') : '-'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {canEdit ? <button className="fds-btn sm" onClick={(e) => { e.stopPropagation(); onOpen(p.id, true); }}>Edit</button> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
