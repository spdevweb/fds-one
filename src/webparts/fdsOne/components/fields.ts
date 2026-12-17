import { IField } from './Form';
import { CHOICES } from '../services/models';

export const projectFields: IField[] = [
  { key: 'h1', label: 'About the project', kind: 'head' },
  { key: 'name', label: 'Project name', kind: 'text', required: true, full: true },
  { key: 'abbr', label: 'Abbreviation', kind: 'text' },
  { key: 'status', label: 'Project status', kind: 'select', options: CHOICES.projectStatus, required: true },
  { key: 'highValue', label: 'High value', kind: 'select', options: CHOICES.yesNo },
  { key: 'org', label: 'Organization', kind: 'select', options: CHOICES.org },
  { key: 'hp', label: 'People', kind: 'head' },
  { key: 'sponsor', label: 'Project sponsor', kind: 'people', full: true, help: 'Search by name.' },
  { key: 'clientPoc', label: 'Client POC (product owner)', kind: 'people', full: true, help: 'You can add more than one.' },
  { key: 'approvers', label: 'Approvers', kind: 'people', full: true, help: 'Who approves work on this project.' },
  { key: 'developers', label: 'Developers', kind: 'people', full: true, help: 'Everyone who builds and supports this project.' },
  { key: 'hs', label: 'Where it came from', kind: 'head' },
  { key: 'intakeSource', label: 'Intake source', kind: 'select', options: CHOICES.intake, required: true },
  { key: 'platform', label: 'Original platform', kind: 'select', options: CHOICES.platform },
  { key: 'techOverview', label: 'Technical solution overview', kind: 'area', full: true, placeholder: 'Apps, reports, flows and how they fit together' },
  { key: 'ha', label: 'Agency priority and legal requirement', kind: 'head' },
  { key: 'priorities', label: 'Agency priority', kind: 'checks', options: CHOICES.priorities, full: true },
  { key: 'priorityNarrative', label: 'How the project supports the agency priority', kind: 'area', full: true },
  { key: 'legal', label: 'Legal requirement', kind: 'select', options: CHOICES.legal, full: true },
  {
    key: 'legalNarrative', label: 'How the project meets the legal requirement', kind: 'area', full: true,
    hidden: (v) => !v.legal || v.legal === 'None'
  }
];

export const initiativeFields: IField[] = [
  { key: 'hi', label: 'Initiative details', kind: 'head' },
  { key: 'type', label: 'Initiative type', kind: 'select', options: CHOICES.initType, required: true },
  { key: 'status', label: 'Initiative status', kind: 'select', options: CHOICES.initStatus },
  { key: 'title', label: 'Initiative title', kind: 'text', required: true, full: true, placeholder: 'For example, FY27 budget codes' },
  { key: 'description', label: 'Initiative description', kind: 'area', required: true, full: true, placeholder: 'What are we doing, and why?' },
  { key: 'pct', label: 'Percent complete', kind: 'select', options: CHOICES.pct },
  { key: 'h2', label: 'Dates', kind: 'head' },
  { key: 'submitted', label: 'Date submitted', kind: 'date' },
  { key: 'approved', label: 'Date approved', kind: 'date' },
  { key: 'start', label: 'Start date', kind: 'date' },
  { key: 'target', label: 'Target completion date', kind: 'date' },
  { key: 'actual', label: 'Actual completion date', kind: 'date', full: true }
];
