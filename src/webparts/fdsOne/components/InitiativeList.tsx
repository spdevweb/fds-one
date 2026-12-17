import * as React from 'react';
import { IData, IInitiative } from '../services/models';
import { fmt, pctNum } from './util';
import { tagClass } from './styles';

const CLOSED = ['Live', 'Cancelled'];
const PAGE = 10;

interface IProps {
  data: IData;
  inits: IInitiative[];
  canEdit: boolean;
  onStart: () => void;
  onEdit: (i: IInitiative) => void;
  onAddNote: (initiativeId: number, text: string) => Promise<void>;
}

const NotesBox: React.FC<{ data: IData; i: IInitiative; canEdit: boolean; onAdd: IProps['onAddNote'] }> = ({ data, i, canEdit, onAdd }) => {
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const list = data.notes.filter((n) => n.initiativeId === i.id).sort((a, b) => b.created.localeCompare(a.created));
  const add = (): void => {
    if (!text.trim()) return;
    setBusy(true); setErr('');
    onAdd(i.id, text.trim()).then(() => { setText(''); setBusy(false); }).catch((ex) => { setErr('Could not save the note: ' + (ex as Error).message); setBusy(false); });
  };
  return (
    <div className="fds-notes">
      {list.map((n) => (
        <div key={n.id} className="fds-note"><div className="fds-muted" style={{ fontSize: 12 }}>{n.author} &middot; {fmt(n.created)}</div>{n.text}</div>
      ))}
      {list.length === 0 ? <div className="fds-muted">No notes yet.</div> : null}
      {canEdit ? (
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="text" aria-label="Add a note" placeholder="Write a note" value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') add(); }} className="fds-noteinput" />
          <button className="fds-btn sm pri" disabled={busy || !text.trim()} onClick={add}>{busy ? 'Saving...' : 'Add'}</button>
        </div>
      ) : null}
      {err ? <div className="fds-banner" style={{ margin: 0 }}>{err}</div> : null}
    </div>
  );
};

export const InitiativeList: React.FC<IProps> = ({ data, inits, canEdit, onStart, onEdit, onAddNote }) => {
  const [q, setQ] = React.useState('');
  const [view, setView] = React.useState('Open');
  const [type, setType] = React.useState('');
  const [openId, setOpenId] = React.useState(0);
  const [notesId, setNotesId] = React.useState(0);
  const [limit, setLimit] = React.useState(PAGE);

  const types = Array.from(new Set(inits.map((i) => i.type).filter((x) => !!x))).sort();
  const base = inits.filter((i) =>
    (!q || (i.title + ' ' + i.description + ' ' + i.type).toLowerCase().indexOf(q.toLowerCase()) >= 0) && (!type || i.type === type));
  const matches = (i: IInitiative, v: string): boolean => (v === 'All' ? true : v === 'Open' ? CLOSED.indexOf(i.status) < 0 : i.status === v);
  const statuses = Array.from(new Set(inits.map((i) => i.status).filter((x) => !!x)));
  const chips = ['Open'].concat(statuses).concat(['All']);
  const shown = base.filter((i) => matches(i, view))
    .sort((a, b) => (b.start || b.submitted || '').localeCompare(a.start || a.submitted || ''));
  const visible = shown.slice(0, limit);

  return (
    <div>
      <div className="fds-row" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: 20 }}>Work on this project <span className="fds-muted" style={{ fontWeight: 400 }}>({inits.length})</span></h2>
        {canEdit ? <button className="fds-btn pri" onClick={onStart}>+ New initiative</button> : null}
      </div>
      {inits.length > 0 ? (
        <>
          <div className="fds-filters" style={{ marginTop: 0 }}>
            <input type="search" aria-label="Search initiatives" placeholder="Search initiatives" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} />
            <select aria-label="Initiative type" value={type} onChange={(e) => { setType(e.target.value); setLimit(PAGE); }}>
              <option value="">All types</option>{types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="fds-chips">
            {chips.map((c) => (
              <button key={c} className={'fds-pill' + (view === c ? ' on' : '')} onClick={() => { setView(c); setLimit(PAGE); }}>
                {c} <span style={{ opacity: 0.75, marginLeft: 4 }}>{base.filter((i) => matches(i, c)).length}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}
      {inits.length === 0 ? <div className="fds-card fds-icard fds-muted">No initiatives yet.{canEdit ? ' Click New initiative to add the first piece of work.' : ''}</div> : (
        <div className="fds-card fds-ilist">
          <div className="fds-irow fds-ihead"><span>Initiative</span><span>Status</span><span>Progress</span><span>Target</span><span /></div>
          {visible.map((i) => {
            const open = openId === i.id;
            const nCount = data.notes.filter((n) => n.initiativeId === i.id).length;
            return (
              <div key={i.id} className={'fds-iwrap' + (open ? ' open' : '')}>
                <div className="fds-irow fds-iclick" role="button" tabIndex={0} aria-expanded={open}
                  onClick={() => { setOpenId(open ? 0 : i.id); setNotesId(0); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenId(open ? 0 : i.id); setNotesId(0); } }}>
                  <span style={{ minWidth: 0 }}><b>{i.title}</b><small className="fds-muted" style={{ display: 'block' }}>{i.type}</small></span>
                  <span><span className={'fds-tag ' + tagClass(i.status)}>{i.status}</span></span>
                  <span className="fds-pg"><span className="fds-bar"><span style={{ width: pctNum(i.pct) + '%' }} /></span><small>{i.pct}</small></span>
                  <span className="fds-muted">{fmt(i.target)}</span>
                  <span className="fds-chev" aria-hidden="true">{open ? '▴' : '▾'}</span>
                </div>
                {open ? (
                  <div className="fds-idetail">
                    {i.description ? <div style={{ fontSize: 14, marginBottom: 10 }}>{i.description}</div> : null}
                    <div className="fds-dates">
                      <div><small>Submitted</small>{fmt(i.submitted)}</div>
                      <div><small>Approved</small>{fmt(i.approved)}</div>
                      <div><small>Start</small>{fmt(i.start)}</div>
                      <div><small>Target</small>{fmt(i.target)}</div>
                      <div><small>Completed</small>{fmt(i.actual)}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                      {canEdit ? <button className="fds-btn sm pri" onClick={() => onEdit(i)}>Edit</button> : null}
                      <button className="fds-btn sm" onClick={() => setNotesId(notesId === i.id ? 0 : i.id)}>{notesId === i.id ? 'Hide notes' : 'Notes (' + nCount + ')'}</button>
                    </div>
                    {notesId === i.id ? <NotesBox data={data} i={i} canEdit={canEdit} onAdd={onAddNote} /> : null}
                  </div>
                ) : null}
              </div>
            );
          })}
          {shown.length === 0 ? <div className="fds-muted" style={{ padding: 16 }}>Nothing matches. Try &quot;All&quot; above.</div> : null}
        </div>
      )}
      {shown.length > limit ? <div style={{ textAlign: 'center', marginTop: 12 }}><button className="fds-btn" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, shown.length - limit)} more ({shown.length - limit} left)</button></div> : null}
    </div>
  );
};
