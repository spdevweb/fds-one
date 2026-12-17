import * as React from 'react';
import { CHOICES, IData, IDataService, IInitiative, IProject } from '../services/models';
import { CSS } from './styles';
import { Portfolio } from './Portfolio';
import { ProjectPage } from './ProjectPage';
import { AccessControl, Developers, MyWork, Timeline } from './Lists';
import { Drawer } from './Drawer';
import { initiativeFields, projectFields } from './fields';

export interface IFdsOneProps { service: IDataService; }

type Drawer_ =
  | { kind: 'newProject' }
  | { kind: 'editProject'; id: number }
  | { kind: 'newInitiative'; projectId: number }
  | { kind: 'editInitiative'; init: IInitiative };

const blankProject = (): IProject => ({
  id: 0, name: '', abbr: '', status: 'Active Development', highValue: 'No', sponsor: [], clientPoc: [], approvers: [], developers: [], org: '',
  intakeSource: '', platform: '', techOverview: '', priorities: [], priorityNarrative: '', legal: 'None', legalNarrative: ''
});
const blankInit = (projectId: number): IInitiative => ({
  id: 0, projectId, type: '', title: '', description: '', status: 'Proposed', pct: '0%',
  submitted: new Date().toISOString().substr(0, 10), approved: '', start: '', target: '', actual: '',
  approvers: [], developers: [], testers: []
});

export const FdsOne: React.FC<IFdsOneProps> = ({ service }) => {
  const [data, setData] = React.useState<IData | undefined>();
  const [error, setError] = React.useState('');
  const [page, setPage] = React.useState<'portfolio' | 'project' | 'developers' | 'timeline' | 'mywork' | 'access'>('portfolio');
  const [projectId, setProjectId] = React.useState(0);
  const [drawer, setDrawer] = React.useState<Drawer_ | undefined>();
  const [asUser, setAsUser] = React.useState('');

  const me = asUser || service.user.name;
  const entry = data ? data.access.filter((a) => a.name.toLowerCase() === me.toLowerCase() || (!!a.email && a.email.toLowerCase() === (asUser ? '' : service.user.email).toLowerCase()))[0] : undefined;
  const setupMode = !!data && data.access.length === 0;
  const role = setupMode ? 'Admin' : entry ? entry.role : 'None';
  const canEdit = role === 'Admin' || role === 'Developer';
  const user = { name: me, email: asUser ? '' : service.user.email };

  const reload = React.useCallback(async () => {
    try { setData(await service.load()); setError(''); } catch (e) { setError((e as Error).message); }
  }, [service]);
  React.useEffect(() => { void reload(); }, [reload]);

  const open = (id: number, edit?: boolean): void => {
    setProjectId(id); setPage('project');
    setDrawer(edit ? { kind: 'editProject', id } : undefined);
    window.scrollTo(0, 0);
  };

  let drawerEl: React.ReactNode = null;
  if (drawer && data) {
    const close = (): void => setDrawer(undefined);
    if (drawer.kind === 'newProject') {
      drawerEl = (
        <Drawer search={service.searchPeople ? (q) => service.searchPeople!(q) : undefined} title="New project" subtitle="Creates the project and its first initiative." saveLabel="Create project and initiative" onClose={close}
          groups={[{ key: 'p', title: 'Step 1 of 2: The project', fields: projectFields, values: blankProject() }, { key: 'i', title: 'Step 2 of 2: Its first initiative (the first piece of work)', fields: initiativeFields, values: blankInit(0) }]}
          onSave={async (v) => {
            const p = await service.saveProject(v[0]);
            await service.saveInitiative({ ...v[1], projectId: p.id });
            await reload(); close(); open(p.id);
          }} />
      );
    } else if (drawer.kind === 'editProject') {
      const p = data.projects.filter((x) => x.id === drawer.id)[0];
      drawerEl = (
        <Drawer search={service.searchPeople ? (q) => service.searchPeople!(q) : undefined} title="Edit project" subtitle={p.name + '. These facts stay the same across initiatives.'} saveLabel="Save" onClose={close}
          groups={[{ key: 'p', fields: projectFields, values: p }]}
          onSave={async (v) => { await service.saveProject(v[0]); await reload(); close(); }} />
      );
    } else if (drawer.kind === 'newInitiative') {
      const p = data.projects.filter((x) => x.id === drawer.projectId)[0];
      drawerEl = (
        <Drawer search={service.searchPeople ? (q) => service.searchPeople!(q) : undefined} title="Start initiative" subtitle={'For ' + p.name + '. Type, title and description are required.'} saveLabel="Start initiative" onClose={close}
          groups={[{ key: 'i', fields: initiativeFields, values: blankInit(p.id) }]}
          onSave={async (v) => { await service.saveInitiative(v[0]); await reload(); close(); }} />
      );
    } else {
      drawerEl = (
        <Drawer search={service.searchPeople ? (q) => service.searchPeople!(q) : undefined} title="Edit initiative" subtitle={drawer.init.title} saveLabel="Save" onClose={close}
          groups={[{ key: 'i', fields: initiativeFields, values: drawer.init }]}
          onSave={async (v) => { await service.saveInitiative(v[0]); await reload(); close(); }} />
      );
    }
  }

  const nav = (id: typeof page, label: string): React.ReactNode => (
    <button className={page === id || (id === 'portfolio' && page === 'project') ? 'on' : ''} onClick={() => { setPage(id); setDrawer(undefined); }}>{label}</button>
  );

  return (
    <div className="fds">
      <style>{CSS}</style>
      <header className="fds-top">
        <div className="fds-brand"><i />FDS ONE</div>
        <nav className="fds-nav" aria-label="Main">{nav('portfolio', 'Portfolio')}{nav('mywork', 'My Work')}{nav('timeline', 'Timeline')}{nav('developers', 'Developers')}{role === 'Admin' ? nav('access', 'Access') : null}</nav>
        <div className="fds-src">{me} · {role}{service.setSampleUser && data ? (
          <select aria-label="Test as" value={me} onChange={(e) => { service.setSampleUser!(e.target.value); setAsUser(e.target.value); }} style={{ marginLeft: 8, height: 28, borderRadius: 6 }}>
            {data.access.map((a) => <option key={a.id} value={a.name}>Test as {a.name} ({a.role})</option>)}
          </select>) : null}</div>
      </header>
      <main className="fds-main">
        {error ? <div className="fds-banner">Could not load data: {error}</div> : null}
        {service.reset ? (
          <div className="fds-info">
            You are looking at sample data. Changes you make are saved only in this browser.{' '}
            <button className="fds-link" style={{ fontWeight: 600, color: '#17406E', textDecoration: 'underline' }} onClick={() => { void service.reset!().then(reload); }}>Reset sample data</button>
          </div>
        ) : null}
        {service.warning ? <div className="fds-banner">{service.warning}</div> : null}
        {!data && !error ? <div className="fds-muted" style={{ marginTop: 20 }}>Loading...</div> : null}
        {data && role === 'None' ? <div className="fds-banner">You do not have access yet. Ask your team administrator to add you.</div> : null}
        {data && setupMode ? <div className="fds-info">No one has been given access yet, so everyone is treated as an administrator. Open Access and add yourself as Admin to turn on access control.</div> : null}
        {data && !drawer && role !== 'None' && page === 'portfolio' ? <Portfolio data={data} canEdit={canEdit} onOpen={open} onNew={() => setDrawer({ kind: 'newProject' })} /> : null}
        {data && !drawer && role !== 'None' && page === 'project' ? (
          <ProjectPage data={data} projectId={projectId} onBack={() => setPage('portfolio')}
            onEditProject={() => setDrawer({ kind: 'editProject', id: projectId })}
            onStart={() => setDrawer({ kind: 'newInitiative', projectId })}
            onEditInitiative={(i) => setDrawer({ kind: 'editInitiative', init: i })}
            canEdit={canEdit}
            onAddLink={async (pid, title, url, type) => { await service.saveUrl({ id: 0, projectId: pid, title, url, type }); await reload(); }}
            onDeleteLink={async (id) => { await service.deleteUrl(id); await reload(); }}
            onAddNote={async (iid, text) => { await service.saveNote({ id: 0, initiativeId: iid, text, author: '', created: '' }); await reload(); }} />
        ) : null}
        {data && !drawer && role !== 'None' && page === 'mywork' ? <MyWork data={data} user={user} onOpen={(id) => open(id)} /> : null}
        {data && !drawer && role === 'Admin' && page === 'access' ? <AccessControl search={service.searchPeople ? (q) => service.searchPeople!(q) : undefined} data={data} onSave={async (a) => { await service.saveAccess(a); await reload(); }} onDelete={async (id) => { await service.deleteAccess(id); await reload(); }} /> : null}
        {data && !drawer && role !== 'None' && page === 'developers' ? <Developers data={data} onOpen={(id) => open(id)} /> : null}
        {data && !drawer && role !== 'None' && page === 'timeline' ? <Timeline data={data} onOpen={(id) => open(id)} /> : null}
        {drawerEl}
      </main>
    </div>
  );
};

export { CHOICES };
