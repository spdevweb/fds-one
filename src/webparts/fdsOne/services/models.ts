export interface IProject {
  id: number;
  name: string;
  abbr: string;
  status: string;
  highValue: string;
  sponsor: string[];
  clientPoc: string[];
  approvers: string[];
  developers: string[];
  org: string;
  intakeSource: string;
  platform: string;
  techOverview: string;
  priorities: string[];
  priorityNarrative: string;
  legal: string;
  legalNarrative: string;
}

export interface IInitiative {
  id: number;
  projectId: number;
  type: string;
  title: string;
  description: string;
  status: string;
  pct: string;
  submitted: string;
  approved: string;
  start: string;
  target: string;
  actual: string;
  approvers: string[];
  developers: string[];
  testers: string[];
}

export interface IUrl { id: number; projectId: number; title: string; url: string; type: string; }
export interface INote { id: number; initiativeId: number; text: string; author: string; created: string; }
export interface IAccess { id: number; name: string; email: string; role: string; }
export type Role = 'Admin' | 'Developer' | 'VIP' | 'None';

export interface IData {
  projects: IProject[];
  initiatives: IInitiative[];
  urls: IUrl[];
  notes: INote[];
  access: IAccess[];
}

export interface IDataService {
  readonly label: string;
  warning?: string;
  load(): Promise<IData>;
  saveProject(p: IProject): Promise<IProject>;
  saveInitiative(i: IInitiative): Promise<IInitiative>;
  readonly user: { name: string; email: string };
  saveUrl(u: IUrl): Promise<IUrl>;
  deleteUrl(id: number): Promise<void>;
  saveNote(n: INote): Promise<INote>;
  saveAccess(a: IAccess): Promise<IAccess>;
  deleteAccess(id: number): Promise<void>;
  searchPeople?(q: string): Promise<IPeopleSearchResult>;
  reset?(): Promise<void>;
  setSampleUser?(name: string): void;
}

export const CHOICES = {
  projectStatus: ['Active Development', 'Service Requested', 'Stable', 'Retired'],
  yesNo: ['No', 'Yes'],
  org: ['Sample Unit A', 'Sample Unit B', 'Sample Unit C'],
  intake: ['Customer request', 'Leadership direction', 'Legislation or order', 'Other'],
  platform: ['Power Apps', 'SharePoint', 'Access', 'Excel', 'Other'],
  priorities: ['Agency priority 1', 'Agency priority 2', 'Agency priority 3', 'Agency priority 4'],
  legal: ['None', 'Executive Order', 'Congressional Legislated Action'],
  initType: ['Initial Development', 'Enhancement Release', 'Technical Remediation', 'O&M'],
  initStatus: ['Proposed', 'Discovery', 'Development', 'Testing', 'Ready to Deploy', 'On-Hold', 'Cancelled', 'Live'],
  linkType: ['Front end', 'Back end', 'Documentation', 'Other'],
  roles: ['Admin', 'Developer', 'VIP'],
  pct: ['0%', '10%', '25%', '50%', '75%', '90%', '100%']
};

export interface IPerson { name: string; email: string; detail: string; }
export interface IPeopleSearchResult { people: IPerson[]; diagnostics: string[]; }
