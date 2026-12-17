import * as React from 'react';
import { CHOICES, IAccess, IData, IInitiative, IPeopleSearchResult, IProject } from '../services/models';
import { fmt, initials, sameName } from './util';
import { People } from './Form';
import { tagClass } from './styles';

const CLOSED = ['Live', 'Cancelled'];
const isOpen = (i: IInitiative): boolean => CLOSED.indexOf(i.status) < 0;
const openFor = (data: IData, p: IProject): IInitiative[] => data.initiatives.filter((i) => i.projectId === p.id && isOpen(i));

const Empty: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="fds-card fds-empty"><b>{title}</b><div className="fds-muted">{text}</div></div>
);

export const Developers: React.FC<{ data: IData; onOpen: (id: number) => void }> = ({ data, onOpen }) => {
  const map: { [name: string]: IProject[] } = {};
  data.projects.forEach((p) => {
    p.developers.forEach((d) => { (map[d] = map[d] || []).push(p); });
  });
  const names = Object.keys(map).sort();
  return (
    <div>
      <h1 style={{ fontSize: 26 }}>Developers</h1>
      <div className="fds-muted">Every developer and the projects they work on.</div>
      {names.length === 0 ? <Empty title="No developers yet" text="Open a project, choose Edit project, and add people under Developers. They appear here." /> : null}
      <div className="fds-grid">
        {names.map((n) => {
          const projects = map[n];
          const openCount = projects.reduce((c, p) => c + openFor(data, p).length, 0);
          return (
            <article key={n} className="fds-card fds-pcard fds-hover">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className="fds-av" style={{ marginLeft: 0, width: 38, height: 38 }}>{initials(n)}</span>
                <div style={{ minWidth: 0 }}><h3>{n}</h3><div className="fds-muted">{projects.length} project{projects.length === 1 ? '' : 's'} &middot; {openCount} open initiative{openCount === 1 ? '' : 's'}</div></div>
              </div>
              {projects.slice(0, 8).map((p) => (
                <div key={p.id} className="fds-row" style={{ fontSize: 13 }}>
                  <button className="fds-link" style={{ fontWeight: 600 }} onClick={() => onOpen(p.id)}>{p.name}</button>
                  <span className={'fds-tag ' + tagClass(p.status)}>{p.status}</span>
                </div>
              ))}
              {projects.length > 8 ? <div className="fds-muted">and {projects.length - 8} more</div> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const Timeline: React.FC<{ data: IData; onOpen: (id: number) => void }> = ({ data, onOpen }) => {
  const [showDone, setShowDone] = React.useState(false);
  const day = (s: string): number => new Date(s + 'T12:00:00').getTime();
  const today = new Date().toISOString().substr(0, 10);
  const rows = data.initiatives.filter((i) => (showDone || isOpen(i)) && (i.start || i.submitted || i.target))
    .map((i) => {
      const start = i.start || i.submitted || i.target;
      const end = i.actual || i.target || (start > today ? start : today);
      return { i, start, end: end < start ? start : end, estimated: !i.target && !i.actual };
    })
    .sort((a, b) => a.start.localeCompare(b.start));
  const min = rows.length ? Math.min(...rows.map((r) => day(r.start))) : 0;
  const max = rows.length ? Math.max(...rows.map((r) => day(r.end)), day(today)) : 1;
  const span = Math.max(max - min, 86400000);
  const todayPct = ((day(today) - min) / span) * 100;
  return (
    <div>
      <div className="fds-row">
        <div><h1 style={{ fontSize: 26 }}>Timeline</h1><div className="fds-muted">Each bar runs from the start date to the target date. A striped bar has no target date yet.</div></div>
        <label className="fds-chk" style={{ fontWeight: 600 }}><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Include finished work</label>
      </div>
      {rows.length === 0 ? <Empty title="Nothing to show yet" text="Initiatives appear here once they have a start date or a target date." /> : (
        <div className="fds-card" style={{ marginTop: 16, padding: 16, overflowX: 'auto' }}>
          <div style={{ minWidth: 760 }}>
            {rows.map((r) => {
              const p = data.projects.filter((x) => x.id === r.i.projectId)[0];
              const left = ((day(r.start) - min) / span) * 100;
              const width = Math.max(((day(r.end) - day(r.start)) / span) * 100, 2.5);
              const minVisible = !!r.i.start && (!r.i.target || r.i.start === r.i.target);
              return (
                <div key={r.i.id} className="fds-trow">
                  <div style={{ minWidth: 0 }}><button className="fds-link" onClick={() => onOpen(r.i.projectId)}>{p ? p.name : '?'}</button><div className="fds-muted" style={{ overflowWrap: 'anywhere' }}>{r.i.title}</div></div>
                  <div className="fds-track">
                    <div className="fds-today" style={{ left: todayPct + '%' }} />
                    <div className={'fds-tbar' + (r.estimated ? ' est' : '') + (minVisible ? ' min-visible' : '')} title={fmt(r.start) + ' to ' + (r.estimated ? 'no target date' : fmt(r.end))} style={{ left: left + '%', width: width + '%' }}>{minVisible ? <span className="fds-tbar-label">{r.i.status}</span> : r.i.status}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const MyWork: React.FC<{ data: IData; user: { name: string; email: string }; onOpen: (id: number) => void }> = ({ data, user, onOpen }) => {
  const me = (n: string): boolean => sameName(n, user.name) || (!!user.email && n.toLowerCase() === user.email.toLowerCase());
  const rows = data.projects.map((p) => {
    const roles = [p.developers.some(me) ? 'Developer' : '', p.approvers.some(me) ? 'Approver' : '', p.sponsor.some(me) ? 'Sponsor' : '', p.clientPoc.some(me) ? 'Client contact' : ''].filter((x) => !!x);
    return { p, roles, open: openFor(data, p) };
  }).filter((r) => r.roles.length > 0);
  return (
    <div>
      <h1 style={{ fontSize: 26 }}>My Work</h1>
      <div className="fds-muted">Projects where you are the developer, approver, sponsor or client contact ({user.name}).</div>
      {rows.length === 0 ? <Empty title="No projects yet" text="When you are added to a project as a developer, approver, sponsor or client contact, it shows up here." /> : null}
      <div className="fds-grid">
        {rows.map(({ p, roles, open }) => (
          <article key={p.id} className="fds-card fds-pcard fds-hover" onClick={() => onOpen(p.id)} style={{ cursor: 'pointer' }}>
            <div className="fds-row" style={{ alignItems: 'flex-start' }}>
              <div style={{ minWidth: 0 }}><h3>{p.name}</h3><div className="fds-muted">You: {roles.join(', ')}</div></div>
              <span className={'fds-tag ' + tagClass(p.status)}>{p.status}</span>
            </div>
            {open.length === 0 ? <div className="fds-muted">No open initiatives.</div> : open.slice(0, 4).map((i) => (
              <div key={i.id} className="fds-init"><b style={{ fontSize: 14 }}>{i.title}</b><div className="fds-muted">{i.status} &middot; {i.pct} &middot; Target {fmt(i.target)}</div></div>
            ))}
            {open.length > 4 ? <div className="fds-muted">and {open.length - 4} more open</div> : null}
          </article>
        ))}
      </div>
    </div>
  );
};

export const AccessControl: React.FC<{
  data: IData; onSave: (a: IAccess) => Promise<void>; onDelete: (id: number) => Promise<void>; search?: (q: string) => Promise<IPeopleSearchResult>;
}> = ({ data, onSave, onDelete, search }) => {
  const [who, setWho] = React.useState<string[]>([]);
  const [role, setRole] = React.useState('Developer');
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const sel = { height: 44, border: '1px solid #C5CCD6', borderRadius: 10, padding: '0 12px', fontSize: 14, minWidth: 0, background: '#fff' };
  const add = (): void => {
    if (!who.length) return;
    setBusy(true); setErr('');
    onSave({ id: 0, name: who[0], email: who[0].indexOf('@') > 0 ? who[0] : '', role })
      .then(() => { setWho([]); setBusy(false); })
      .catch((ex) => { setErr('Could not add this person: ' + (ex as Error).message); setBusy(false); });
  };
  return (
    <div>
      <h1 style={{ fontSize: 26 }}>Access</h1>
      <div className="fds-muted">Admin and Developer can see and edit everything. VIP can see everything but cannot edit. Only admins see this page.</div>
      <div className="fds-card" style={{ padding: 16, marginTop: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}><People value={who} onChange={setWho} label="Person" search={search} max={1} /></div>
          <div className="fds-seg" role="radiogroup" aria-label="Role">{CHOICES.roles.map((r) => <button type="button" role="radio" aria-checked={role === r} key={r} className={'fds-opt' + (role === r ? ' on' : '')} onClick={() => setRole(r)}>{r}</button>)}</div>
          <button className="fds-btn pri" disabled={!who.length || busy} onClick={add}>{busy ? 'Adding...' : 'Add person'}</button>
        </div>
        {err ? <div className="fds-banner">{err}</div> : null}
      </div>
      <div className="fds-card fds-tablewrap">
        <table className="fds-table" style={{ minWidth: 520 }}>
          <thead><tr><th>Name</th><th>Role</th><th /></tr></thead>
          <tbody>
            {data.access.map((a) => (
              <tr key={a.id}>
                <td>{a.name}{a.email ? <div className="fds-muted">{a.email}</div> : null}</td>
                <td><select aria-label={'Role for ' + a.name} value={a.role} onChange={(e) => { void onSave({ ...a, role: e.target.value }); }} style={{ ...sel, height: 36 }}>{CHOICES.roles.map((r) => <option key={r}>{r}</option>)}</select></td>
                <td style={{ textAlign: 'right' }}><button className="fds-btn sm" onClick={() => { void onDelete(a.id); }}>Remove</button></td>
              </tr>
            ))}
            {data.access.length === 0 ? <tr><td colSpan={3} className="fds-muted">No one yet. Add yourself as Admin first.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};
