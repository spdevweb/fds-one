export type ProjectStatus = 'Active Development' | 'Service Requested' | 'Stable' | 'Retired';
export type InitiativeStatus = 'Proposed' | 'Discovery' | 'Development' | 'Testing' | 'Ready to Deploy' | 'Complete' | 'On-Hold' | 'Cancelled';
export type Role = 'Admin' | 'Developer' | 'VIP' | 'None';

export interface IPerson { name: string; email: string; detail?: string; id?: number; }
export interface IPeopleSearchResult { people: IPerson[]; diagnostics: string[]; }
export interface IChoiceOptions { [key: string]: string[]; }
export interface ISchemaIssue { list: string; column: string; type: string; }
export interface IStatusHistory { id: number; initiativeId: number; fromStatus: string; toStatus: string; changedBy: string; changedDate: string; note: string; }

export interface IProject {
  id: number;
  name: string;
  abbr: string;
  status: ProjectStatus | string;
  highValue: string;
  productOwners: IPerson[];
  projectManagers: IPerson[];
  org: string;
  intakeSource: string;
  intakeSourceOther: string;
  originalPlatforms: string[];
  originalPlatformOther: string;
  techOverview: string;
  priorities: string[];
  priorityNarrative: string;
  legalRequirements: string[];
  legalNarrative: string;
}

export interface IInitiative {
  id: number;
  projectId: number;
  type: string;
  title: string;
  status: InitiativeStatus | string;
  submitted: string;
  start: string;
  target: string;
  actual: string;
  developers: IPerson[];
  clientPocs: IPerson[];
}

export interface IUrl { id: number; projectId: number; title: string; url: string; type: string; }
export interface INote { id: number; projectId: number; initiativeId: number; text: string; author: string; created: string; }
export interface IAccess { id: number; name: string; email: string; role: Role | string; }

export interface IData {
  projects: IProject[];
  initiatives: IInitiative[];
  urls: IUrl[];
  notes: INote[];
  access: IAccess[];
  history: IStatusHistory[];
  choices: IChoiceOptions;
  schemaIssues: ISchemaIssue[];
}

export interface IDataService {
  readonly label: string;
  readonly user: { name: string; email: string };
  warning?: string;
  load(): Promise<IData>;
  saveProject(project: IProject): Promise<IProject>;
  saveInitiative(initiative: IInitiative, previousStatus?: string, historyNote?: string): Promise<IInitiative>;
  saveUrl(url: IUrl): Promise<IUrl>;
  deleteUrl(id: number): Promise<void>;
  saveNote(note: INote): Promise<INote>;
  saveAccess(access: IAccess): Promise<IAccess>;
  deleteAccess(id: number): Promise<void>;
  searchPeople?(query: string): Promise<IPeopleSearchResult>;
}

export const STATUS_ORDER: InitiativeStatus[] = ['Proposed', 'Discovery', 'Development', 'Testing', 'Ready to Deploy', 'Complete'];
export const STATUS_META: { [key: string]: { percent: number; bg: string; fg: string; accent: string } } = {
  Proposed: { percent: 5, bg: '#F1F5F9', fg: '#475569', accent: '#94A3B8' },
  Discovery: { percent: 25, bg: '#F3EEFF', fg: '#6D28D9', accent: '#8B5CF6' },
  Development: { percent: 50, bg: '#E8F1FF', fg: '#1D4ED8', accent: '#3B82F6' },
  Testing: { percent: 75, bg: '#E0F7FB', fg: '#0E7490', accent: '#06B6D4' },
  'Ready to Deploy': { percent: 90, bg: '#DDF7E8', fg: '#15803D', accent: '#22C55E' },
  Complete: { percent: 100, bg: '#D1F0DB', fg: '#14532D', accent: '#15803D' },
  'On-Hold': { percent: 40, bg: '#FEF3C7', fg: '#92400E', accent: '#F59E0B' },
  Cancelled: { percent: 0, bg: '#FEE2E2', fg: '#991B1B', accent: '#EF4444' }
};

export const normalizeStatus = (value: string): InitiativeStatus | string => value === 'Live' ? 'Complete' : value;
export const percentForStatus = (status: string, history?: IStatusHistory[]): number => {
  if (status === 'On-Hold' && history) {
    const prior = history.slice().reverse().find((row) => row.toStatus === 'On-Hold');
    if (prior && STATUS_META[prior.fromStatus]) return STATUS_META[prior.fromStatus].percent;
  }
  return STATUS_META[status] ? STATUS_META[status].percent : 0;
};
export const projectPercent = (initiatives: IInitiative[], history: IStatusHistory[]): number => {
  const counted = initiatives.filter((item) => item.status !== 'Cancelled');
  if (!counted.length) return 0;
  return Math.round(counted.reduce((sum, item) => sum + percentForStatus(item.status, history.filter((row) => row.initiativeId === item.id)), 0) / counted.length);
};

export const CHOICES = {
  projectStatus: ['Active Development', 'Service Requested', 'Stable', 'Retired'],
  yesNo: ['No', 'Yes'],
  org: ['Sample Unit A', 'Sample Unit B', 'Sample Unit C'],
  intake: ['Customer request', 'Leadership direction', 'Legislation or order', 'Legacy system retirement', 'Other'],
  platform: ['Power Apps', 'SharePoint', 'Microsoft Access', 'Excel', 'ArcGIS', 'Microsoft Forms', 'Other'],
  priorities: ['Agency priority 1', 'Agency priority 2', 'Agency priority 3', 'Agency priority 4'],
  legal: ['None', 'Executive Order', 'Congressional Legislative Action', 'FS Directive/Handbook'],
  initiativeType: ['Enhancement', 'Bug fix', 'New release'],
  initiativeStatus: ['Proposed', 'Discovery', 'Development', 'Testing', 'Ready to Deploy', 'Complete', 'On-Hold', 'Cancelled'],
  linkType: ['Front-end app', 'Data source', 'Documentation', 'Other'],
  roles: ['Admin', 'Developer', 'VIP']
};
