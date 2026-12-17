import { IAccess, IData, IDataService, IInitiative, INote, IPeopleSearchResult, IProject, IUrl } from './models';

const KEY = 'fds-one-sample-data-v2';

function P(id: number, name: string, abbr: string, status: string, org: string, pri: string[], extra?: Partial<IProject>): IProject {
  return {
    id, name, abbr, status, highValue: id % 3 === 0 ? 'Yes' : 'No',
    sponsor: ['Sample Sponsor'], clientPoc: ['Sample Owner A', 'Sample Owner B'], approvers: [], developers: [], org,
    intakeSource: 'Customer request', platform: 'Power Apps',
    techOverview: 'Sample description of the apps, reports and flows that make up ' + name + '.',
    priorities: pri, priorityNarrative: 'Sample narrative of how ' + name + ' supports the agency priority.',
    legal: 'None', legalNarrative: '', ...(extra || {})
  };
}
function I(id: number, projectId: number, type: string, title: string, status: string, pct: string, dates: string[], dev: string[]): IInitiative {
  return {
    id, projectId, type, title, description: 'Sample description of what is being done in "' + title + '" and why.',
    status, pct, submitted: dates[0], approved: dates[1], start: dates[2], target: dates[3], actual: dates[4],
    approvers: ['Sample Lead'], developers: dev, testers: ['Sample Tester']
  };
}

function seed(): IData {
  const projects: IProject[] = [
    P(1, 'Scale Plus', 'SP', 'Active Development', 'Sample Unit A', ['Agency priority 1']),
    P(2, 'LADS', 'LADS', 'Active Development', 'Sample Unit B', ['Agency priority 1', 'Agency priority 3'], { legal: 'Executive Order', legalNarrative: 'Sample narrative of how LADS meets the executive order.' }),
    P(3, 'Fire Hire', 'FH', 'Service Requested', 'Sample Unit A', ['Agency priority 1']),
    P(4, 'Forecast', 'FCST', 'Stable', 'Sample Unit C', ['Agency priority 3']),
    P(5, 'GPC Purchase Tracker', 'GPC', 'Stable', 'Sample Unit B', ['Agency priority 2']),
    P(6, 'Legacy Reports', 'LR', 'Retired', 'Sample Unit C', ['Agency priority 3']),
    P(7, 'Recommending Tool', 'RT', 'Active Development', 'Sample Unit A', ['Agency priority 1']),
    P(8, 'Perm Fire Tool', 'PFT', 'Active Development', 'Sample Unit C', ['Agency priority 2']),
    P(9, 'LEI Roster', 'LEI', 'Stable', 'Sample Unit B', ['Agency priority 3']),
    P(10, 'Time Off Tracker', 'TOT', 'Service Requested', 'Sample Unit A', ['Agency priority 1'], { platform: '' }),
    P(11, 'Budget Codes Lookup', 'BCL', 'Stable', 'Sample Unit C', ['Agency priority 2']),
    P(12, 'Old Intake Form', 'OIF', 'Retired', 'Sample Unit B', ['Agency priority 3'], { techOverview: '' })
  ];
  const initiatives: IInitiative[] = [
    I(1, 1, 'Initial Development', 'Phase 1 release', 'Development', '50%', ['2026-08-03', '2026-08-12', '2026-09-01', '2027-01-29', ''], ['Nora Adams', 'Jon Reyes', 'Mia Kim']),
    I(2, 2, 'Enhancement Release', 'Boundary rule adjustment', 'Testing', '75%', ['2026-08-20', '2026-08-27', '2026-09-08', '2026-12-18', ''], ['Nora Adams', 'Jon Reyes', 'Mia Kim']),
    I(3, 2, 'O&M', 'Fiscal year 27 budget codes', 'Proposed', '0%', ['2026-12-01', '', '', '2027-02-12', ''], ['Nora Adams']),
    I(4, 2, 'Technical Remediation', 'Replace retired form technology', 'Live', '100%', ['2025-02-10', '2025-02-24', '2025-03-03', '2025-08-15', '2025-08-22'], ['Leo Tran', 'Jon Reyes']),
    I(5, 2, 'Initial Development', 'Original build', 'Live', '100%', ['2014-01-06', '2014-01-20', '2014-04-01', '2015-06-01', '2015-06-19'], ['Pat Diaz', 'Rae Shaw']),
    I(6, 3, 'O&M', 'FY27 budget codes', 'Proposed', '0%', ['2026-11-18', '', '', '2027-02-12', ''], ['Leo Tran']),
    I(7, 4, 'Initial Development', 'Original build', 'Live', '100%', ['2019-03-04', '2019-03-11', '2019-04-01', '2019-09-30', '2019-10-04'], ['Pat Diaz', 'Rae Shaw']),
    I(8, 5, 'Initial Development', 'Original build', 'Live', '100%', ['2022-05-02', '2022-05-09', '2022-05-16', '2022-11-30', '2022-12-09'], ['Mia Kim']),
    I(9, 7, 'Enhancement Release', 'PDF output update', 'Development', '25%', ['2026-10-05', '2026-10-14', '2026-11-02', '2027-03-05', ''], ['Nora Adams', 'Leo Tran']),
    I(10, 8, 'Technical Remediation', 'Move list to new platform', 'Discovery', '10%', ['2026-11-02', '2026-11-16', '2026-11-30', '2027-04-16', ''], ['Jon Reyes']),
    I(11, 9, 'Initial Development', 'Original build', 'Live', '100%', ['2021-02-01', '2021-02-08', '2021-02-15', '2021-05-28', '2021-06-04'], ['Mia Kim', 'Pat Diaz']),
    I(12, 10, 'Initial Development', 'New intake', 'Proposed', '0%', ['2026-12-03', '', '', '', ''], []),
    I(13, 11, 'Initial Development', 'Original build', 'Live', '100%', ['2020-07-06', '2020-07-13', '2020-07-20', '2020-10-30', '2020-11-06'], ['Leo Tran'])
  ];
  const urls: IUrl[] = [
    { id: 1, projectId: 2, title: 'Front end app', url: 'https://example.com/lads-app', type: 'Front end' },
    { id: 2, projectId: 2, title: 'Data source', url: 'https://example.com/lads-data', type: 'Back end' },
    { id: 3, projectId: 1, title: 'Front end app', url: 'https://example.com/scale-plus', type: 'Front end' }
  ];
  const notes: INote[] = [
    { id: 1, initiativeId: 2, text: 'Rule change reviewed with the client. Testing started.', author: 'Nora Adams', created: '2026-11-18' },
    { id: 2, initiativeId: 2, text: 'Two fixes found in testing, both resolved.', author: 'Jon Reyes', created: '2026-12-02' }
  ];
  const access: IAccess[] = [
    { id: 1, name: 'Nora Adams', email: 'nora.adams@example.com', role: 'Admin' },
    { id: 2, name: 'Jon Reyes', email: 'jon.reyes@example.com', role: 'Developer' },
    { id: 3, name: 'Sample Director', email: 'director@example.com', role: 'VIP' }
  ];
  return { projects, initiatives, urls, notes, access };
}

export class SampleDataService implements IDataService {
  public readonly label = 'Sample data (saved in this browser only)';
  public user = { name: 'Nora Adams', email: 'nora.adams@example.com' };
  private data: IData;

  constructor() {
    this.data = this.read() || seed();
    const d = this.data;
    d.projects.forEach((p) => {
      if (!p.approvers) p.approvers = [];
      if (!p.developers) {
        p.developers = Array.from(new Set(d.initiatives.filter((i) => i.projectId === p.id).reduce((a: string[], i) => a.concat(i.developers), [])));
      }
    });
    this.setSampleUser(this.user.name);
  }

  private read(): IData | undefined {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as IData) : undefined;
    } catch (e) { return undefined; }
  }
  private write(): void {
    try { window.localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* ignore */ }
  }

  public load(): Promise<IData> {
    return Promise.resolve(JSON.parse(JSON.stringify(this.data)) as IData);
  }

  public saveProject(p: IProject): Promise<IProject> {
    const copy = { ...p };
    if (!copy.id) {
      copy.id = this.data.projects.reduce((m, x) => Math.max(m, x.id), 0) + 1;
      this.data.projects.push(copy);
    } else {
      this.data.projects = this.data.projects.map((x) => (x.id === copy.id ? copy : x));
    }
    this.write();
    return Promise.resolve(copy);
  }

  public saveInitiative(i: IInitiative): Promise<IInitiative> {
    const copy = { ...i };
    if (!copy.id) {
      copy.id = this.data.initiatives.reduce((m, x) => Math.max(m, x.id), 0) + 1;
      this.data.initiatives.push(copy);
    } else {
      this.data.initiatives = this.data.initiatives.map((x) => (x.id === copy.id ? copy : x));
    }
    this.write();
    return Promise.resolve(copy);
  }

  public searchPeople(q: string): Promise<IPeopleSearchResult> {
    const all: { [n: string]: boolean } = {};
    this.data.initiatives.forEach((i) => i.approvers.concat(i.developers, i.testers).forEach((n) => { all[n] = true; }));
    this.data.projects.forEach((p) => p.sponsor.concat(p.clientPoc).forEach((n) => { all[n] = true; }));
    this.data.access.forEach((a) => { all[a.name] = true; });
    const names = Object.keys(all).filter((n) => n.toLowerCase().indexOf(q.toLowerCase()) >= 0).slice(0, 8);
    return Promise.resolve({ people: names.map((n) => ({ name: n, email: '', detail: 'Sample person' })), diagnostics: [] });
  }

  public setSampleUser(name: string): void {
    const a = this.data.access.filter((x) => x.name === name)[0];
    this.user = a ? { name: a.name, email: a.email } : { name, email: '' };
  }

  public saveUrl(u: IUrl): Promise<IUrl> {
    const c = { ...u };
    if (!c.id) { c.id = this.data.urls.reduce((m, x) => Math.max(m, x.id), 0) + 1; this.data.urls.push(c); }
    else this.data.urls = this.data.urls.map((x) => (x.id === c.id ? c : x));
    this.write(); return Promise.resolve(c);
  }
  public deleteUrl(id: number): Promise<void> { this.data.urls = this.data.urls.filter((x) => x.id !== id); this.write(); return Promise.resolve(); }
  public saveNote(n: INote): Promise<INote> {
    const c = { ...n, id: this.data.notes.reduce((m, x) => Math.max(m, x.id), 0) + 1, author: this.user.name, created: new Date().toISOString().substr(0, 10) };
    this.data.notes.push(c); this.write(); return Promise.resolve(c);
  }
  public saveAccess(a: IAccess): Promise<IAccess> {
    const c = { ...a };
    if (!c.id) { c.id = this.data.access.reduce((m, x) => Math.max(m, x.id), 0) + 1; this.data.access.push(c); }
    else this.data.access = this.data.access.map((x) => (x.id === c.id ? c : x));
    this.write(); return Promise.resolve(c);
  }
  public deleteAccess(id: number): Promise<void> { this.data.access = this.data.access.filter((x) => x.id !== id); this.write(); return Promise.resolve(); }

  public reset(): Promise<void> {
    this.data = seed();
    this.write();
    return Promise.resolve();
  }
}
