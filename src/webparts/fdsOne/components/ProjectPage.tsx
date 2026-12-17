import * as React from 'react';
import { CHOICES, IData, IInitiative } from '../services/models';
import { tagClass } from './styles';
import { InitiativeList } from './InitiativeList';
import { defTotal, missingCount } from './Portfolio';

interface IProps {
  data: IData;
  projectId: number;
  onBack: () => void;
  onEditProject: () => void;
  onStart: () => void;
  onEditInitiative: (i: IInitiative) => void;
  canEdit: boolean;
  onAddLink: (projectId: number, title: string, url: string, type: string) => Promise<void>;
  onDeleteLink: (id: number) => Promise<void>;
  onAddNote: (initiativeId: number, text: string) => Promise<void>;
}

const Links: React.FC<{ data: IData; projectId: number; canEdit: boolean; onAdd: IProps['onAddLink']; onDelete: IProps['onDeleteLink'] }> = ({ data, projectId, canEdit, onAdd, onDelete }) => {
  const [adding, setAdding] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [type, setType] = React.useState('Front end');
  const list = data.urls.filter((u) => u.projectId === projectId);
  const inp = { height: 40, border: '1px solid #C5CCD6', borderRadius: 10, padding: '0 12px', fontSize: 14, width: '100%' };
  return (
    <section className="fds-card" style={{ padding: '16px 18px', marginTop: 16 }}>
      <div className="fds-row"><h2 style={{ fontSize: 18 }}>Links</h2>{canEdit ? <button className="fds-btn sm" onClick={() => setAdding(!adding)}>{adding ? 'Cancel' : '+ Add link'}</button> : null}</div>
      {list.length === 0 ? <div className="fds-muted" style={{ marginTop: 8 }}>No links yet.</div> : null}
      <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map((u) => (
          <li key={u.id} className="fds-row" style={{ fontSize: 14 }}>
            <span><a href={u.url} target="_blank" rel="noopener noreferrer" style={{ color: '#17508F', fontWeight: 600 }}>{u.title}</a> <span className="fds-muted">{u.type}</span></span>
            {canEdit ? <button className="fds-btn sm" aria-label={'Remove ' + u.title} onClick={() => { void onDelete(u.id); }}>Remove</button> : null}
          </li>
        ))}
      </ul>
      {adding ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          <select aria-label="Link type" value={type} onChange={(e) => setType(e.target.value)} style={inp}>{CHOICES.linkType.map((o) => <option key={o}>{o}</option>)}</select>
          <input type="text" placeholder="Paste the link here" aria-label="Link address" value={url} onChange={(e) => { setUrl(e.target.value); setErr(''); }} style={inp} />
          <input type="text" placeholder="Name (optional)" aria-label="Link name" value={title} onChange={(e) => setTitle(e.target.value)} style={inp} />
          {err ? <div className="fds-banner" style={{ margin: 0 }}>{err}</div> : null}
          <button className="fds-btn pri" disabled={!url.trim() || busy} onClick={() => {
            const u = /^https?:\/\//i.test(url.trim()) ? url.trim() : 'https://' + url.trim();
            setBusy(true); setErr('');
            onAdd(projectId, title.trim() || type, u, type).then(() => { setTitle(''); setUrl(''); setAdding(false); setBusy(false); })
              .catch((ex) => { setErr('Could not save the link: ' + (ex as Error).message); setBusy(false); });
          }}>{busy ? 'Saving...' : 'Save link'}</button>
        </div>
      ) : null}
    </section>
  );
};

const Person: React.FC<{ names: string[] }> = ({ names }) => <>{names.length ? names.join(', ') : <span className="fds-muted">Not set</span>}</>;

export const ProjectPage: React.FC<IProps> = ({ data, projectId, onBack, onEditProject, onStart, onEditInitiative, canEdit, onAddLink, onDeleteLink, onAddNote }) => {
  const p = data.projects.filter((x) => x.id === projectId)[0];
  if (!p) return <div><button className="fds-btn" onClick={onBack}>&larr; Back</button></div>;
  const inits = data.initiatives.filter((i) => i.projectId === p.id)
    .sort((a, b) => (b.start || b.submitted || '').localeCompare(a.start || a.submitted || ''));
  const miss = missingCount(p);

  return (
    <div>
      <div className="fds-muted"><button className="fds-link" style={{ fontWeight: 400, color: '#17508F' }} onClick={onBack}>Portfolio</button> / {p.name}</div>
      <section className="fds-card fds-head fds-row">
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <h1 style={{ fontSize: 26 }}>{p.name}</h1>
            <span className={'fds-tag ' + tagClass(p.status)}>{p.status}</span>
            {p.highValue === 'Yes' ? <span className="fds-tag t-High">High value</span> : null}
          </div>
          <div className="fds-muted" style={{ marginTop: 4 }}>{p.abbr}{p.org ? ' · ' + p.org : ''}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {canEdit ? <button className="fds-btn pri" onClick={onEditProject}>Edit project</button> : null}
        </div>
      </section>

      <div className="fds-two">
        <div className="fds-left">
          <InitiativeList data={data} inits={inits} canEdit={canEdit} onStart={onStart} onEdit={onEditInitiative} onAddNote={onAddNote} />
        </div>

        <aside className="fds-right">
          <section className="fds-card" style={{ padding: '16px 18px' }}>
            <h2 style={{ fontSize: 18 }}>Project definition</h2>
            <div className="fds-muted" style={{ marginTop: 8 }}>{defTotal(p) - miss.length} of {defTotal(p)} fields complete</div>
            <div className="fds-bar" style={{ marginTop: 6 }}><div style={{ width: ((defTotal(p) - miss.length) / defTotal(p)) * 100 + '%', background: '#1B6C43' }} /></div>
            {miss.length ? <div className="fds-miss">Missing: {miss.join(', ')}{canEdit ? <> <button className="fds-link" style={{ fontWeight: 700, color: '#17508F' }} onClick={onEditProject}>Fix now</button></> : null}</div> : null}
            <dl className="fds-def" style={{ margin: 0 }}>
              <dt>Project sponsor</dt><dd><Person names={p.sponsor} /></dd>
              <dt>Client POC (product owner)</dt><dd><Person names={p.clientPoc} /></dd>
              <dt>Approvers</dt><dd><Person names={p.approvers} /></dd>
              <dt>Developers</dt><dd><Person names={p.developers} /></dd>
              <dt>Organization</dt><dd>{p.org || <span className="fds-muted">Not set</span>}</dd>
              <dt>Intake source</dt><dd>{p.intakeSource || <span className="fds-muted">Not set</span>}</dd>
              <dt>Original platform</dt><dd>{p.platform || <span className="fds-muted">Not set</span>}</dd>
              <dt>Agency priority</dt><dd>{p.priorities.length ? p.priorities.join(', ') : <span className="fds-muted">Not set</span>}</dd>
              <dt>How it supports the priority</dt><dd>{p.priorityNarrative || <span className="fds-muted">Not set</span>}</dd>
              <dt>Legal requirement</dt><dd>{p.legal || <span className="fds-muted">Not set</span>}</dd>
              {p.legal && p.legal !== 'None' ? <><dt>How it meets the requirement</dt><dd>{p.legalNarrative || <span className="fds-muted">Not set</span>}</dd></> : null}
              <dt>Technical solution overview</dt><dd>{p.techOverview || <span className="fds-muted">Not set</span>}</dd>
            </dl>
          </section>
          <Links data={data} projectId={p.id} canEdit={canEdit} onAdd={onAddLink} onDelete={onDeleteLink} />
        </aside>
      </div>
    </div>
  );
};
