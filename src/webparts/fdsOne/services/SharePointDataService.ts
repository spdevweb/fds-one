import { SPHttpClient, SPHttpClientResponse } from '@microsoft/sp-http';
import { IAccess, IData, IPerson, IPeopleSearchResult, IDataService, IInitiative, INote, IProject, IUrl } from './models';

/**
 * Internal column names. Change these to match the columns you create.
 * (Internal name = the name the column had when it was first created, without spaces.)
 */
export const PROJECT_FIELDS = {
  name: 'Title', abbr: 'Abbreviation', status: 'ProjectStatus', highValue: 'HighValue',
  sponsor: 'ProjectSponsor', clientPoc: 'ClientPOC', org: 'Organization', intakeSource: 'IntakeSource',
  platform: 'OriginalPlatform', techOverview: 'TechnicalSolutionOverview', priorities: 'AgencyPriority',
  priorityNarrative: 'AgencyPriorityNarrative', legal: 'LegalRequirement', legalNarrative: 'LegalRequirementNarrative',
  approvers: 'Approvers', developers: 'Developers'
};
export const URL_FIELDS = { project: 'Project', title: 'Title', url: 'LinkUrl', type: 'LinkType' };
export const NOTE_FIELDS = { initiative: 'Initiative', title: 'Title', text: 'Note' };
export const ACCESS_FIELDS = { person: 'Person', role: 'Role' };
export const INITIATIVE_FIELDS = {
  project: 'Project', type: 'InitiativeType', title: 'Title', description: 'InitiativeDescription',
  status: 'InitiativeStatus', pct: 'PercentComplete', submitted: 'DateSubmitted', approved: 'DateApproved',
  start: 'StartDate', target: 'TargetCompletionDate', actual: 'ActualCompletionDate',
  approvers: 'Approvers', developers: 'Developers', testers: 'Testers'
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export class SharePointDataService implements IDataService {
  public readonly label = 'SharePoint lists';
  public warning = '';
  private peopleCols = true;
  private sponsorMulti = false;
  /** People seen in loaded data (display name -> user id), so saving does not lose them. */
  private known: { [name: string]: number } = {};
  private picked: { [name: string]: string } = {};

  constructor(
    private http: SPHttpClient,
    private siteUrl: string,
    private projectsList: string,
    private initiativesList: string,
    public user: { name: string; email: string },
    private urlsList: string = 'Project URLs',
    private notesList: string = 'Initiative Notes',
    private accessList: string = 'Access'
  ) {}

  private async tryGet(url: string): Promise<any[]> {
    try { return (await this.getJson(url)).value as any[]; } catch (e) { return []; }
  }

  private listUrl(title: string): string {
    return this.siteUrl + "/_api/web/lists/getbytitle('" + encodeURIComponent(title.replace(/'/g, "''")) + "')";
  }

  private async getJson(url: string): Promise<any> {
    const r: SPHttpClientResponse = await this.http.get(url, SPHttpClient.configurations.v1, {
      headers: { Accept: 'application/json;odata.metadata=none' }
    });
    if (!r.ok) throw new Error('SharePoint returned ' + r.status + ': ' + (await r.text()));
    return r.json();
  }

  private async postJson(url: string, body: any, merge?: boolean): Promise<any> {
    const headers: any = { Accept: 'application/json;odata.metadata=none', 'Content-Type': 'application/json;odata.metadata=none' };
    if (merge) { headers['IF-MATCH'] = '*'; headers['X-HTTP-Method'] = 'MERGE'; }
    const r = await this.http.post(url, SPHttpClient.configurations.v1, { headers, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('SharePoint returned ' + r.status + ': ' + (await r.text()));
    return r.status === 204 ? undefined : r.json();
  }

  private names(v: any): string[] {
    if (!v) return [];
    const arr = Array.isArray(v) ? v : [v];
    return arr.map((x: any) => {
      const n = (x && x.Title) || '';
      if (n && x.Id) this.known[n] = x.Id;
      return n;
    }).filter((x: string) => !!x);
  }
  private day(v: any): string { return v ? String(v).substr(0, 10) : ''; }
  private ensureArr(v: any): string[] { return Array.isArray(v) ? v : v ? [v] : []; }

  public async load(): Promise<IData> {
    const P = PROJECT_FIELDS, N = INITIATIVE_FIELDS;
    const baseSel = [
      'Id', P.name, P.abbr, P.status, P.highValue, P.org, P.intakeSource, P.platform, P.techOverview,
      P.priorities, P.priorityNarrative, P.legal, P.legalNarrative,
      P.sponsor + '/Id', P.sponsor + '/Title', P.clientPoc + '/Id', P.clientPoc + '/Title'
    ];
    const extraSel = [P.approvers + '/Id', P.approvers + '/Title', P.developers + '/Id', P.developers + '/Title'];
    const pUrl = (sel: string[], exp: string[]): string => this.listUrl(this.projectsList) + '/items?$select=' + sel.join(',') + '&$expand=' + exp.join(',') + '&$top=5000';
    let pj: any;
    try {
      pj = await this.getJson(pUrl(baseSel.concat(extraSel), [P.sponsor, P.clientPoc, P.approvers, P.developers]));
      this.peopleCols = true; this.warning = '';
    } catch (e) {
      pj = await this.getJson(pUrl(baseSel, [P.sponsor, P.clientPoc]));
      this.peopleCols = false;
      this.warning = "The Project Definition list is missing the 'Approvers' and 'Developers' columns (type: Person or Group, allow multiple selections). Add them, then refresh this page.";
    }
    const iSel = [
      'Id', N.title, N.type, N.description, N.status, N.pct, N.submitted, N.approved, N.start, N.target, N.actual,
      N.project + '/Id', N.approvers + '/Id', N.approvers + '/Title', N.developers + '/Id', N.developers + '/Title', N.testers + '/Id', N.testers + '/Title'
    ].join(',');
    const ij = await this.getJson(this.listUrl(this.initiativesList) + '/items?$select=' + iSel + '&$expand=' + [N.project, N.approvers, N.developers, N.testers].join(',') + '&$top=5000');

    try {
      const fl = await this.getJson(this.listUrl(this.projectsList) + "/fields?$filter=InternalName eq '" + P.sponsor + "'&$select=InternalName,AllowMultipleValues");
      this.sponsorMulti = !!(fl.value && fl.value[0] && fl.value[0].AllowMultipleValues);
    } catch (e) { this.sponsorMulti = false; }
    const projects: IProject[] = (pj.value as any[]).map((r) => ({
      id: r.Id, name: r[P.name] || '', abbr: r[P.abbr] || '', status: r[P.status] || '', highValue: r[P.highValue] === true ? 'Yes' : r[P.highValue] === false ? 'No' : (r[P.highValue] || 'No'),
      sponsor: this.names(r[P.sponsor]), clientPoc: this.names(r[P.clientPoc]),
      approvers: this.names(r[P.approvers]), developers: this.names(r[P.developers]), org: r[P.org] || '',
      intakeSource: r[P.intakeSource] || '', platform: r[P.platform] || '', techOverview: r[P.techOverview] || '',
      priorities: this.ensureArr(r[P.priorities]), priorityNarrative: r[P.priorityNarrative] || '',
      legal: r[P.legal] || '', legalNarrative: r[P.legalNarrative] || ''
    }));
    const initiatives: IInitiative[] = (ij.value as any[]).map((r) => ({
      id: r.Id, projectId: r[N.project] ? r[N.project].Id : 0, type: r[N.type] || '', title: r[N.title] || '',
      description: r[N.description] || '', status: r[N.status] || '',
      pct: typeof r[N.pct] === 'number' ? Math.round(r[N.pct] * (r[N.pct] <= 1 ? 100 : 1)) + '%' : (r[N.pct] || '0%'),
      submitted: this.day(r[N.submitted]), approved: this.day(r[N.approved]), start: this.day(r[N.start]),
      target: this.day(r[N.target]), actual: this.day(r[N.actual]),
      approvers: this.names(r[N.approvers]), developers: this.names(r[N.developers]), testers: this.names(r[N.testers])
    }));
    initiatives.forEach((i) => {
      const pr = projects.filter((x) => x.id === i.projectId)[0];
      i.approvers = pr ? pr.approvers : [];
      i.developers = pr ? pr.developers : [];
      i.testers = [];
    });
    const U = URL_FIELDS, NF = NOTE_FIELDS, A = ACCESS_FIELDS;
    const ur = await this.tryGet(this.listUrl(this.urlsList) + '/items?$select=Id,' + U.title + ',' + U.url + ',' + U.type + ',' + U.project + '/Id&$expand=' + U.project + '&$top=5000');
    const nr = await this.tryGet(this.listUrl(this.notesList) + '/items?$select=Id,' + NF.text + ',Created,Author/Title,' + NF.initiative + '/Id&$expand=Author,' + NF.initiative + '&$top=5000');
    const ar = await this.tryGet(this.listUrl(this.accessList) + '/items?$select=Id,Title,' + A.role + ',' + A.person + '/Title,' + A.person + '/EMail&$expand=' + A.person + '&$top=500');
    const urls: IUrl[] = ur.map((r) => ({ id: r.Id, projectId: r[U.project] ? r[U.project].Id : 0, title: r[U.title] || '', url: r[U.url] ? r[U.url].Url : '', type: r[U.type] || '' }));
    const notes: INote[] = nr.map((r) => ({ id: r.Id, initiativeId: r[NF.initiative] ? r[NF.initiative].Id : 0, text: r[NF.text] || '', author: r.Author ? r.Author.Title : '', created: this.day(r.Created) }));
    const access: IAccess[] = ar.map((r) => ({ id: r.Id, name: r[A.person] ? r[A.person].Title : r.Title || '', email: r[A.person] ? r[A.person].EMail || '' : '', role: r[A.role] || '' }));
    return { projects, initiatives, urls, notes, access };
  }

  public async saveUrl(u: IUrl): Promise<IUrl> {
    const F = URL_FIELDS;
    const body: any = { [F.title]: u.title, [F.project + 'Id']: u.projectId, [F.type]: u.type, [F.url]: { Url: u.url, Description: u.title } };
    const base = this.listUrl(this.urlsList);
    if (!u.id) { const c = await this.postJson(base + '/items', body); return { ...u, id: c.Id }; }
    await this.postJson(base + '/items(' + u.id + ')', body, true); return u;
  }
  public async deleteUrl(id: number): Promise<void> {
    await this.http.post(this.listUrl(this.urlsList) + '/items(' + id + ')', SPHttpClient.configurations.v1, { headers: { 'IF-MATCH': '*', 'X-HTTP-Method': 'DELETE' } });
  }
  public async saveNote(n: INote): Promise<INote> {
    const F = NOTE_FIELDS;
    const c = await this.postJson(this.listUrl(this.notesList) + '/items', { [F.title]: n.text.substr(0, 60), [F.text]: n.text, [F.initiative + 'Id']: n.initiativeId });
    return { ...n, id: c.Id, author: this.user.name, created: new Date().toISOString().substr(0, 10) };
  }
  public async saveAccess(a: IAccess): Promise<IAccess> {
    const F = ACCESS_FIELDS;
    const ids = await this.userIds([a.email || a.name]);
    const body: any = { Title: a.name, [F.role]: a.role, [F.person + 'Id']: ids.length ? ids[0] : null };
    const base = this.listUrl(this.accessList);
    if (!a.id) { const c = await this.postJson(base + '/items', body); return { ...a, id: c.Id }; }
    await this.postJson(base + '/items(' + a.id + ')', body, true); return a;
  }
  public async deleteAccess(id: number): Promise<void> {
    await this.http.post(this.listUrl(this.accessList) + '/items(' + id + ')', SPHttpClient.configurations.v1, { headers: { 'IF-MATCH': '*', 'X-HTTP-Method': 'DELETE' } });
  }

  /** Search people with SharePoint's own people search (same search as the people picker in Microsoft 365). */
  private async rawSearch(text: string): Promise<any[]> {
    const res = await this.postJson(this.siteUrl + '/_api/SP.UI.ApplicationPages.ClientPeoplePickerWebServiceInterface.clientPeoplePickerSearchUser', {
      queryParams: {
        QueryString: text, MaximumEntitySuggestions: 30, AllowEmailAddresses: true, AllowOnlyEmailAddresses: false,
        AllowMultipleEntities: false, PrincipalSource: 15, PrincipalType: 1, SharePointGroupID: 0, UrlZone: 0, UrlZoneSpecified: false, Required: false
      }
    });
    const raw = res && (res.value !== undefined ? res.value : res.d ? res.d.ClientPeoplePickerSearchUser : undefined);
    let list: any[] = [];
    try { list = typeof raw === 'string' ? JSON.parse(raw) : raw || []; } catch (e) {
      console.error('FDS people search: SharePoint people picker response parsing failed', e);
      list = [];
    }
    const users = list.filter((x: any) => x && x.Key && (!x.EntityType || x.EntityType === 'User'));
    console.info('FDS people search: SharePoint people picker raw result count', list.length, 'user result count', users.length);
    return users;
  }

  /** Organization-wide people search (the same index Microsoft Search and Delve use). */
  private async directorySearch(q: string): Promise<IPerson[]> {
    const safe = q.replace(/'/g, "''").replace(/[*"]/g, '');
    const words = safe.split(/\s+/).filter((w) => !!w);
    if (!words.length) {
      console.info('FDS people search: organization-wide search raw result count', 0, 'usable result count', 0);
      return [];
    }
    const qt = words.map((w) => w + '*').join(' ');
    const url = this.siteUrl + "/_api/search/query?querytext='" + encodeURIComponent(qt) +
      "'&sourceid='b09a7990-05ea-4af9-81ef-edfab16c4e31'&rowlimit=25&trimduplicates=false" +
      "&selectproperties='PreferredName,WorkEmail,JobTitle,Department,AccountName'";
    const j = await this.getJson(url);
    const table = j && j.PrimaryQueryResult && j.PrimaryQueryResult.RelevantResults && j.PrimaryQueryResult.RelevantResults.Table;
    let rows: any[] = table ? (table.Rows && table.Rows.results ? table.Rows.results : table.Rows || []) : [];
    if (!Array.isArray(rows)) rows = [];
    const out: IPerson[] = [];
    rows.forEach((r: any) => {
      let cells: any[] = r.Cells && r.Cells.results ? r.Cells.results : r.Cells || [];
      if (!Array.isArray(cells)) cells = [];
      const g: { [k: string]: string } = {};
      cells.forEach((c: any) => { g[c.Key] = c.Value; });
      const login = g.AccountName;
      const name = g.PreferredName || g.WorkEmail;
      if (!login || !name) return;
      this.picked[name] = login;
      out.push({ name, email: g.WorkEmail || '', detail: [g.JobTitle, g.Department].filter((y) => !!y).join(' \u00b7 ') });
    });
    console.info('FDS people search: organization-wide search raw result count', rows.length, 'usable result count', out.length);
    return out;
  }

  public async searchPeople(q: string): Promise<IPeopleSearchResult> {
    const fromPicker = async (): Promise<IPerson[]> => {
      const list = await this.rawSearch(q);
      return list.map((x: any) => {
        const d = x.EntityData || {};
        const name = x.DisplayText || d.Email || x.Key;
        this.picked[name] = x.Key;
        return { name, email: d.Email || '', detail: [d.Title, d.Department].filter((y: string) => !!y).join(' \u00b7 ') };
      });
    };
    const settled = await Promise.all([
      this.directorySearch(q).then((v) => ({ name: 'Organization-wide search', ok: true, v }), (error) => {
        console.error('FDS people search: organization-wide search failed', error);
        return { name: 'Organization-wide search', ok: false, v: [] as IPerson[] };
      }),
      fromPicker().then((v) => ({ name: 'SharePoint people picker', ok: true, v }), (error) => {
        console.error('FDS people search: SharePoint people picker failed', error);
        return { name: 'SharePoint people picker', ok: false, v: [] as IPerson[] };
      })
    ]);
    const seen: { [k: string]: boolean } = {};
    const all: IPerson[] = [];
    settled[0].v.concat(settled[1].v).forEach((p) => {
      const k = (p.email || p.name).toLowerCase();
      if (!seen[k]) { seen[k] = true; all.push(p); }
    });
    return {
      people: all.slice(0, 30),
      diagnostics: settled.filter((method) => !method.ok || method.v.length === 0)
        .map((method) => method.name + (method.ok ? ' returned no results.' : ' failed.'))
    };
  }

  private async findLogin(text: string): Promise<string> {
    let list: any[];
    try { list = await this.rawSearch(text); } catch (e) {
      throw new Error("Could not look up '" + text + "'. Pick the person from the search list instead.");
    }
    if (list.length === 1) return list[0].Key;
    const exact = list.filter((x: any) => String(x.DisplayText || '').toLowerCase() === text.toLowerCase());
    if (exact.length === 1) return exact[0].Key;
    if (list.length === 0) throw new Error("Could not find a person named '" + text + "'. Pick the person from the search list.");
    throw new Error("More than one person matches '" + text + "'. Pick the right one from the search list.");
  }

  /** Turn names or emails into SharePoint user ids. Never drops a name silently: it either resolves it or says why not. */
  private async userIds(values: string[]): Promise<number[]> {
    const ids: number[] = [];
    for (const raw of values) {
      const v = raw.trim();
      if (!v) continue;
      if (this.known[v]) { ids.push(this.known[v]); continue; }
      const login = this.picked[v] ? this.picked[v] : v.indexOf('@') >= 0 ? 'i:0#.f|membership|' + v : await this.findLogin(v);
      let u: any;
      try { u = await this.postJson(this.siteUrl + '/_api/web/ensureuser', { logonName: login }); } catch (e) {
        throw new Error("SharePoint could not find '" + v + "'. Check the spelling or use their full email address.");
      }
      if (u && u.Id) { ids.push(u.Id); this.known[v] = u.Id; } else throw new Error("SharePoint could not find '" + v + "'.");
    }
    return ids;
  }

  public async saveProject(p: IProject): Promise<IProject> {
    const F = PROJECT_FIELDS;
    const body: any = {
      [F.name]: p.name, [F.abbr]: p.abbr, [F.status]: p.status, [F.org]: p.org, [F.intakeSource]: p.intakeSource,
      [F.platform]: p.platform, [F.techOverview]: p.techOverview, [F.priorities]: p.priorities,
      [F.priorityNarrative]: p.priorityNarrative, [F.legal]: p.legal, [F.legalNarrative]: p.legalNarrative,
      [F.highValue]: p.highValue === 'Yes',
      [F.clientPoc + 'Id']: await this.userIds(p.clientPoc)
    };
    const sp = await this.userIds(p.sponsor);
    if (this.sponsorMulti) {
      body[F.sponsor + 'Id'] = sp;
    } else {
      if (sp.length > 1) throw new Error("The Project sponsor column holds one person. Remove the extra name, or change that column to allow multiple selections.");
      body[F.sponsor + 'Id'] = sp.length ? sp[0] : null;
    }
    let apIds: number[] = [], dvIds: number[] = [];
    if (this.peopleCols) {
      apIds = await this.userIds(p.approvers);
      dvIds = await this.userIds(p.developers);
      body[F.approvers + 'Id'] = apIds;
      body[F.developers + 'Id'] = dvIds;
    } else if (p.approvers.length || p.developers.length) {
      throw new Error("Cannot save Approvers or Developers yet: the Project Definition list needs 'Approvers' and 'Developers' columns first.");
    }
    const base = this.listUrl(this.projectsList);
    let id = p.id;
    if (!id) {
      const created = await this.postJson(base + '/items', body);
      id = created.Id;
    } else {
      await this.postJson(base + '/items(' + id + ')', body, true);
    }
    if (this.peopleCols) {
      const back = await this.getJson(base + '/items(' + id + ')?$select=' + F.approvers + 'Id,' + F.developers + 'Id,' + F.sponsor + 'Id');
      const n = (v: any): number => (Array.isArray(v) ? v.length : v && v.results ? v.results.length : 0);
      if (n(back[F.approvers + 'Id']) !== apIds.length || n(back[F.developers + 'Id']) !== dvIds.length) {
        throw new Error('SharePoint did not keep every Approver or Developer. Check the Project Definition list columns allow multiple people.');
      }
    }
    return { ...p, id };
  }

  public async saveInitiative(i: IInitiative): Promise<IInitiative> {
    const F = INITIATIVE_FIELDS;
    const date = (v: string): string | null => (v ? v + 'T12:00:00Z' : null);
    const body: any = {
      [F.title]: i.title, [F.type]: i.type, [F.description]: i.description, [F.status]: i.status,
      [F.pct]: i.pct, [F.project + 'Id']: i.projectId,
      [F.submitted]: date(i.submitted), [F.approved]: date(i.approved), [F.start]: date(i.start),
      [F.target]: date(i.target), [F.actual]: date(i.actual)
    };
    const base = this.listUrl(this.initiativesList);
    if (!i.id) {
      const created = await this.postJson(base + '/items', body);
      return { ...i, id: created.Id };
    }
    await this.postJson(base + '/items(' + i.id + ')', body, true);
    return i;
  }
}
