import { SPHttpClient, SPHttpClientResponse } from '@microsoft/sp-http';
import {
  CHOICES, IData, IDataService, IAccess, IChoiceOptions, IInitiative, INote, IPerson,
  IPeopleSearchResult, IProject, ISchemaIssue, IStatusHistory, IUrl, normalizeStatus
} from './models';

export const PROJECT_FIELDS = {
  name: 'Title', abbr: 'Abbreviation', status: 'ProjectStatus', highValue: 'HighValue',
  productOwner: 'ProjectSponsor', projectManager: 'ProjectManager', org: 'Organization',
  intake: 'IntakeSource', intakeOther: 'IntakeSourceOther', platforms: 'OriginalPlatform',
  platformOther: 'OriginalPlatformOther', tech: 'TechnicalSolutionOverview', priorities: 'AgencyPriority',
  priorityNarrative: 'AgencyPriorityNarrative', legal: 'LegalRequirement', legalNarrative: 'LegalRequirementNarrative'
};
export const INITIATIVE_FIELDS = {
  project: 'Project', type: 'InitiativeType', title: 'Title', status: 'InitiativeStatus',
  submitted: 'DateSubmitted', start: 'StartDate', target: 'TargetCompletionDate', actual: 'ActualCompletionDate',
  developers: 'Developers', clientPocs: 'ClientPOC'
};
export const HISTORY_FIELDS = { title: 'Title', initiative: 'Initiative', from: 'FromStatus', to: 'ToStatus', by: 'ChangedBy', date: 'ChangedDate', note: 'HistoryNote' };
export const URL_FIELDS = { project: 'Project', title: 'Title', url: 'LinkUrl', type: 'LinkType' };
export const NOTE_FIELDS = { project: 'Project', initiative: 'Initiative', title: 'Title', text: 'Note' };
export const ACCESS_FIELDS = { person: 'Person', role: 'Role' };

/* eslint-disable @typescript-eslint/no-explicit-any */
export class SharePointDataService implements IDataService {
  public readonly label = 'SharePoint lists';
  public warning = '';
  private knownUsers: { [name: string]: number } = {};
  private pickedUsers: { [name: string]: string } = {};
  private choices: IChoiceOptions = {};

  constructor(
    private http: SPHttpClient,
    private siteUrl: string,
    private projectsList: string,
    private initiativesList: string,
    public user: { name: string; email: string },
    private urlsList = 'Project URLs',
    private notesList = 'Initiative Notes',
    private accessList = 'Access',
    private historyList = 'Initiative Status History'
  ) {}

  private listUrl(title: string): string {
    return this.siteUrl + "/_api/web/lists/getbytitle('" + encodeURIComponent(title.replace(/'/g, "''")) + "')";
  }
  private async getJson(url: string): Promise<any> {
    const response: SPHttpClientResponse = await this.http.get(url, SPHttpClient.configurations.v1, { headers: { Accept: 'application/json;odata.metadata=none' } });
    if (!response.ok) throw new Error('SharePoint returned ' + response.status + ': ' + (await response.text()));
    return response.json();
  }
  private async postJson(url: string, body: any, merge = false): Promise<any> {
    const headers: any = { Accept: 'application/json;odata.metadata=none', 'Content-Type': 'application/json;odata.metadata=none' };
    if (merge) { headers['IF-MATCH'] = '*'; headers['X-HTTP-Method'] = 'MERGE'; }
    const response = await this.http.post(url, SPHttpClient.configurations.v1, { headers, body: JSON.stringify(body) });
    if (!response.ok) throw new Error('SharePoint returned ' + response.status + ': ' + (await response.text()));
    return response.status === 204 ? undefined : response.json();
  }
  private async deleteItem(list: string, id: number): Promise<void> {
    const response = await this.http.post(this.listUrl(list) + '/items(' + id + ')', SPHttpClient.configurations.v1, { headers: { 'IF-MATCH': '*', 'X-HTTP-Method': 'DELETE' } });
    if (!response.ok) throw new Error('SharePoint returned ' + response.status + ': ' + (await response.text()));
  }
  private async page(url: string): Promise<any[]> {
    const rows: any[] = [];
    let next = url;
    while (next) {
      const json = await this.getJson(next);
      if (Array.isArray(json.value)) rows.push(...json.value);
      next = json['@odata.nextLink'] || json['odata.nextLink'] || '';
    }
    return rows;
  }
  private day(value: any): string { return value ? String(value).slice(0, 10) : ''; }
  private array(value: any): string[] { return Array.isArray(value) ? value : value ? [value] : []; }
  private people(value: any): IPerson[] {
    const values = Array.isArray(value) ? value : value ? [value] : [];
    return values.map((row: any) => {
      const name = row.Title || row.Name || '';
      if (name && row.Id) this.knownUsers[name] = row.Id;
      return { name, email: row.EMail || row.Email || '', id: row.Id };
    }).filter((person: IPerson) => !!person.name);
  }
  private fieldChoices(rows: any[]): IChoiceOptions {
    const out: IChoiceOptions = {};
    rows.forEach((field) => {
      const choices = field.Choices && (field.Choices.results || field.Choices);
      if (Array.isArray(choices)) out[field.InternalName] = choices.map(String);
    });
    return out;
  }
  private async inspectList(title: string, required: Array<{ name: string; type: string }>, issues: ISchemaIssue[]): Promise<void> {
    try {
      const rows = await this.page(this.listUrl(title) + '/fields?$select=InternalName,Title,TypeAsString,Choices,FillInChoice,AllowMultipleValues&$top=5000');
      this.choices = { ...this.choices, ...this.fieldChoices(rows) };
      required.forEach((column) => {
        if (!rows.some((field) => field.InternalName === column.name)) issues.push({ list: title, column: column.name, type: column.type });
      });
    } catch (error) {
      issues.push({ list: title, column: 'List unavailable', type: 'List' });
    }
  }
  private async ensureSchema(): Promise<ISchemaIssue[]> {
    const issues: ISchemaIssue[] = [];
    await this.inspectList(this.projectsList, Object.keys(PROJECT_FIELDS).map((key) => ({ name: (PROJECT_FIELDS as any)[key], type: key === 'highValue' ? 'Yes/No' : key === 'name' || key.endsWith('Other') ? 'Text' : key === 'tech' || key.endsWith('Narrative') ? 'Multiple lines' : 'Choice/Person' })), issues);
    await this.inspectList(this.initiativesList, Object.keys(INITIATIVE_FIELDS).map((key) => ({ name: (INITIATIVE_FIELDS as any)[key], type: key === 'project' ? 'Lookup' : key === 'title' ? 'Text' : key.includes('date') || ['submitted', 'start', 'target', 'actual'].indexOf(key) >= 0 ? 'Date' : 'Choice/Person' })), issues);
    await this.inspectList(this.historyList, Object.keys(HISTORY_FIELDS).map((key) => ({ name: (HISTORY_FIELDS as any)[key], type: key === 'initiative' ? 'Lookup' : key === 'date' ? 'Date' : key === 'title' || key === 'from' || key === 'to' || key === 'by' || key === 'note' ? 'Text' : 'Text' })), issues);
    await this.inspectList(this.urlsList, Object.keys(URL_FIELDS).map((key) => ({ name: (URL_FIELDS as any)[key], type: key === 'project' ? 'Lookup' : key === 'url' ? 'Hyperlink' : key === 'type' ? 'Choice' : 'Text' })), issues);
    await this.inspectList(this.notesList, Object.keys(NOTE_FIELDS).map((key) => ({ name: (NOTE_FIELDS as any)[key], type: key === 'project' || key === 'initiative' ? 'Lookup' : 'Text' })), issues);
    await this.inspectList(this.accessList, Object.keys(ACCESS_FIELDS).map((key) => ({ name: (ACCESS_FIELDS as any)[key], type: key === 'person' ? 'Person' : 'Choice' })), issues);
    return issues;
  }
  private choice(name: string, fallback: string[]): string[] { return this.choices[name] && this.choices[name].length ? this.choices[name] : fallback; }
  private async loadItems(list: string, select: string, expand: string): Promise<any[]> { return this.page(this.listUrl(list) + '/items?$select=' + select + '&$expand=' + expand + '&$top=5000'); }

  public async load(): Promise<IData> {
    const schemaIssues = await this.ensureSchema();
    const P = PROJECT_FIELDS, N = INITIATIVE_FIELDS, H = HISTORY_FIELDS, U = URL_FIELDS, NT = NOTE_FIELDS, A = ACCESS_FIELDS;
    const projectSelect = ['Id', P.name, P.abbr, P.status, P.highValue, P.org, P.intake, P.intakeOther, P.platforms, P.platformOther, P.tech, P.priorities, P.priorityNarrative, P.legal, P.legalNarrative, P.productOwner + '/Id', P.productOwner + '/Title', P.productOwner + '/EMail', P.projectManager + '/Id', P.projectManager + '/Title', P.projectManager + '/EMail'].join(',');
    const initiativeSelect = ['Id', N.project + '/Id', N.type, N.title, N.status, N.submitted, N.start, N.target, N.actual, N.developers + '/Id', N.developers + '/Title', N.developers + '/EMail', N.clientPocs + '/Id', N.clientPocs + '/Title', N.clientPocs + '/EMail'].join(',');
    let projectsRaw: any[] = [], initiativesRaw: any[] = [];
    try { projectsRaw = await this.loadItems(this.projectsList, projectSelect, [P.productOwner, P.projectManager].join(',')); } catch (error) { projectsRaw = await this.loadItems(this.projectsList, 'Id,' + P.name, ''); this.warning = 'Some Project Definition columns are not available yet. Use the Setup needed banner above to finish configuration.'; }
    try { initiativesRaw = await this.loadItems(this.initiativesList, initiativeSelect, [N.project, N.developers, N.clientPocs].join(',')); } catch (error) { initiativesRaw = await this.loadItems(this.initiativesList, 'Id,' + N.title + ',' + N.project + '/Id,' + N.status, N.project); this.warning = 'Some Initiatives columns are not available yet. Use the Setup needed banner above to finish configuration.'; }
    const projects: IProject[] = projectsRaw.map((row) => ({
      id: row.Id, name: row[P.name] || '', abbr: row[P.abbr] || '', status: row[P.status] || '', highValue: row[P.highValue] === true ? 'Yes' : row[P.highValue] === false ? 'No' : row[P.highValue] || 'No',
      productOwners: this.people(row[P.productOwner]), projectManagers: this.people(row[P.projectManager]), org: row[P.org] || '', intakeSource: row[P.intake] || '', intakeSourceOther: row[P.intakeOther] || '', originalPlatforms: this.array(row[P.platforms]), originalPlatformOther: row[P.platformOther] || '', techOverview: row[P.tech] || '', priorities: this.array(row[P.priorities]), priorityNarrative: row[P.priorityNarrative] || '', legalRequirements: this.array(row[P.legal]), legalNarrative: row[P.legalNarrative] || ''
    }));
    const initiatives: IInitiative[] = initiativesRaw.map((row) => ({ id: row.Id, projectId: row[N.project] ? row[N.project].Id : 0, type: row[N.type] || '', title: row[N.title] || '', status: normalizeStatus(row[N.status] || 'Proposed'), submitted: this.day(row[N.submitted]), start: this.day(row[N.start]), target: this.day(row[N.target]), actual: this.day(row[N.actual]), developers: this.people(row[N.developers]), clientPocs: this.people(row[N.clientPocs]) }));
    const historyRaw = await this.safePage(this.historyList, 'Id,' + H.title + ',' + H.initiative + '/Id,' + H.from + ',' + H.to + ',' + H.by + ',' + H.date + ',' + H.note, H.initiative);
    const history: IStatusHistory[] = historyRaw.map((row) => ({ id: row.Id, initiativeId: row[H.initiative] ? row[H.initiative].Id : 0, fromStatus: normalizeStatus(row[H.from] || 'New'), toStatus: normalizeStatus(row[H.to] || ''), changedBy: row[H.by] || '', changedDate: this.day(row[H.date]), note: row[H.note] || '' }));
    const urlsRaw = await this.safePage(this.urlsList, 'Id,' + U.title + ',' + U.url + ',' + U.type + ',' + U.project + '/Id', U.project);
    const notesRaw = await this.safePage(this.notesList, 'Id,' + NT.title + ',' + NT.text + ',Created,Author/Title,' + NT.project + '/Id,' + NT.initiative + '/Id', 'Author,' + NT.project + ',' + NT.initiative);
    const accessRaw = await this.safePage(this.accessList, 'Id,Title,' + A.role + ',' + A.person + '/Title,' + A.person + '/EMail', A.person);
    const urls: IUrl[] = urlsRaw.map((row) => ({ id: row.Id, projectId: row[U.project] ? row[U.project].Id : 0, title: row[U.title] || '', url: row[U.url] && row[U.url].Url ? row[U.url].Url : row[U.url] || '', type: row[U.type] || '' }));
    const notes: INote[] = notesRaw.map((row) => ({ id: row.Id, projectId: row[NT.project] ? row[NT.project].Id : 0, initiativeId: row[NT.initiative] ? row[NT.initiative].Id : 0, text: row[NT.text] || '', author: row.Author ? row.Author.Title : '', created: this.day(row.Created) }));
    const access: IAccess[] = accessRaw.map((row) => ({ id: row.Id, name: row[A.person] ? row[A.person].Title : row.Title || '', email: row[A.person] ? row[A.person].EMail || '' : '', role: row[A.role] || '' }));
    return { projects, initiatives, urls, notes, access, history, choices: { ...CHOICES, org: this.choice(P.org, CHOICES.org), intake: this.choice(P.intake, CHOICES.intake), platform: this.choice(P.platforms, CHOICES.platform), priorities: this.choice(P.priorities, CHOICES.priorities), legal: this.choice(P.legal, CHOICES.legal), initiativeType: this.choice(N.type, CHOICES.initiativeType), linkType: this.choice(U.type, CHOICES.linkType) }, schemaIssues };
  }

  private async safePage(list: string, select: string, expand: string): Promise<any[]> { try { return await this.loadItems(list, select, expand); } catch (error) { return []; } }
  private async findLogin(text: string): Promise<string> { if (this.pickedUsers[text]) return this.pickedUsers[text]; return text.indexOf('@') >= 0 ? 'i:0#.f|membership|' + text : text; }
  private async rawSearch(text: string): Promise<any[]> {
    const result = await this.postJson(this.siteUrl + '/_api/SP.UI.ApplicationPages.ClientPeoplePickerWebServiceInterface.clientPeoplePickerSearchUser', { queryParams: { QueryString: text, MaximumEntitySuggestions: 30, AllowEmailAddresses: true, AllowOnlyEmailAddresses: false, AllowMultipleEntities: false, PrincipalSource: 15, PrincipalType: 1, SharePointGroupID: 0, UrlZone: 0, UrlZoneSpecified: false, Required: false } });
    const raw = result && (result.value !== undefined ? result.value : result.d && result.d.ClientPeoplePickerSearchUser);
    try { return typeof raw === 'string' ? JSON.parse(raw) : raw || []; } catch (error) { console.error('FDS people search: response parsing failed', error); return []; }
  }
  public async searchPeople(query: string): Promise<IPeopleSearchResult> {
    try { const rows = await this.rawSearch(query); const people = rows.filter((row: any) => row && row.Key).map((row: any) => { const name = row.DisplayText || row.Key; this.pickedUsers[name] = row.Key; return { name, email: row.EntityData && row.EntityData.Email || '', detail: row.EntityData && row.EntityData.Title || '' }; }); console.info('FDS people search: user result count', people.length); return { people, diagnostics: people.length ? [] : ['SharePoint people search returned no results.'] }; } catch (error) { console.error('FDS people search: failed', error); return { people: [], diagnostics: ['SharePoint people search failed.'] }; }
  }
  private async userIds(values: IPerson[]): Promise<number[]> {
    const ids: number[] = [];
    for (const person of values) { const login = await this.findLogin(person.email || person.name); const result = await this.postJson(this.siteUrl + '/_api/web/ensureuser', { logonName: login }); if (result && result.Id) { ids.push(result.Id); this.knownUsers[person.name] = result.Id; } }
    return ids;
  }
  private date(value: string): string | null { return value ? value + 'T12:00:00Z' : null; }
  public async saveProject(project: IProject): Promise<IProject> {
    const F = PROJECT_FIELDS; const body: any = { [F.name]: project.name, [F.abbr]: project.abbr, [F.status]: project.status, [F.highValue]: project.highValue === 'Yes', [F.org]: project.org, [F.intake]: project.intakeSource, [F.intakeOther]: project.intakeSourceOther, [F.platforms]: project.originalPlatforms, [F.platformOther]: project.originalPlatformOther, [F.tech]: project.techOverview, [F.priorities]: project.priorities, [F.priorityNarrative]: project.priorityNarrative, [F.legal]: project.legalRequirements, [F.legalNarrative]: project.legalNarrative, [F.productOwner + 'Id']: await this.userIds(project.productOwners), [F.projectManager + 'Id']: await this.userIds(project.projectManagers) };
    const base = this.listUrl(this.projectsList); if (!project.id) { const created = await this.postJson(base + '/items', body); return { ...project, id: created.Id }; } await this.postJson(base + '/items(' + project.id + ')', body, true); return project;
  }
  public async saveInitiative(initiative: IInitiative, previousStatus?: string, historyNote = ''): Promise<IInitiative> {
    const F = INITIATIVE_FIELDS; const body: any = { [F.project + 'Id']: initiative.projectId, [F.type]: initiative.type, [F.title]: initiative.title, [F.status]: initiative.status === 'Live' ? 'Complete' : initiative.status, [F.submitted]: this.date(initiative.submitted), [F.start]: this.date(initiative.start), [F.target]: this.date(initiative.target), [F.actual]: this.date(initiative.actual), [F.developers + 'Id']: await this.userIds(initiative.developers), [F.clientPocs + 'Id']: await this.userIds(initiative.clientPocs) };
    const base = this.listUrl(this.initiativesList); let saved = initiative; if (!initiative.id) { const created = await this.postJson(base + '/items', body); saved = { ...initiative, id: created.Id }; } else { await this.postJson(base + '/items(' + initiative.id + ')', body, true); }
    if (previousStatus === undefined || previousStatus !== initiative.status) await this.writeHistory(saved, previousStatus || 'New', initiative.status, historyNote);
    return saved;
  }
  private async writeHistory(initiative: IInitiative, fromStatus: string, toStatus: string, note: string): Promise<void> { const F = HISTORY_FIELDS; await this.postJson(this.listUrl(this.historyList) + '/items', { [F.title]: initiative.title, [F.initiative + 'Id']: initiative.id, [F.from]: fromStatus, [F.to]: toStatus, [F.by]: this.user.name, [F.date]: this.date(new Date().toISOString().slice(0, 10)), [F.note]: note }); }
  public async saveUrl(url: IUrl): Promise<IUrl> { const F = URL_FIELDS; const body: any = { [F.project + 'Id']: url.projectId, [F.title]: url.title, [F.type]: url.type, [F.url]: { Url: url.url, Description: url.title } }; const base = this.listUrl(this.urlsList); if (!url.id) { const created = await this.postJson(base + '/items', body); return { ...url, id: created.Id }; } await this.postJson(base + '/items(' + url.id + ')', body, true); return url; }
  public async deleteUrl(id: number): Promise<void> { await this.deleteItem(this.urlsList, id); }
  public async saveNote(note: INote): Promise<INote> { const F = NOTE_FIELDS; const body: any = { [F.title]: note.text.slice(0, 60), [F.text]: note.text, [F.project + 'Id']: note.projectId || null, [F.initiative + 'Id']: note.initiativeId || null }; const created = await this.postJson(this.listUrl(this.notesList) + '/items', body); return { ...note, id: created.Id, author: this.user.name, created: new Date().toISOString().slice(0, 10) }; }
  public async saveAccess(access: IAccess): Promise<IAccess> { const F = ACCESS_FIELDS; const ids = await this.userIds([{ name: access.name, email: access.email }]); const body: any = { Title: access.name, [F.role]: access.role, [F.person + 'Id']: ids[0] || null }; const base = this.listUrl(this.accessList); if (!access.id) { const created = await this.postJson(base + '/items', body); return { ...access, id: created.Id }; } await this.postJson(base + '/items(' + access.id + ')', body, true); return access; }
  public async deleteAccess(id: number): Promise<void> { await this.deleteItem(this.accessList, id); }
}
