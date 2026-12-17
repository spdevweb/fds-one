import * as React from 'react';
import { IPeopleSearchResult, IPerson } from '../services/models';

export type FieldKind = 'text' | 'area' | 'select' | 'date' | 'people' | 'checks' | 'head';
export interface IField {
  key: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  required?: boolean;
  full?: boolean;
  max?: number;
  help?: string;
  placeholder?: string;
  hidden?: (v: any) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
  disabled?: (v: any) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}

type Search = (q: string) => Promise<IPeopleSearchResult>;

interface IPeopleProps { value: string[]; onChange: (v: string[]) => void; label: string; search?: Search; max?: number; }
export const People: React.FC<IPeopleProps> = ({ value, onChange, label, search, max }) => {
  const [text, setText] = React.useState('');
  const [results, setResults] = React.useState<IPerson[]>([]);
  const [diagnostics, setDiagnostics] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const [hi, setHi] = React.useState(0);
  const ticket = React.useRef(0);
  const full = !!max && value.length >= max;

  React.useEffect(() => {
    const q = text.trim();
    if (q.length < 2 || !search) { setResults([]); setDiagnostics([]); setMsg(''); setBusy(false); return; }
    const my = ++ticket.current;
    setBusy(true);
    const t = window.setTimeout(() => {
      search(q).then((r) => { if (my === ticket.current) { setResults(r.people); setDiagnostics(r.diagnostics); setHi(0); setMsg(''); setBusy(false); } })
        .catch(() => { if (my === ticket.current) { setResults([]); setDiagnostics([]); setMsg('Search is not available. Type a full email address and press Enter.'); setBusy(false); } });
    }, 250);
    return () => window.clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (name: string): void => {
    if (!name) return;
    if (value.indexOf(name) < 0) onChange(max === 1 ? [name] : value.concat([name]));
    setText(''); setResults([]);
  };
  const typed = text.trim();
  const emailOption = typed.indexOf('@') > 0 && typed.indexOf(' ') < 0 && !results.some((r) => r.email.toLowerCase() === typed.toLowerCase());
  return (
    <div className="fds-pwrap">
      <div className="fds-people">
        {value.map((v) => (
          <span className="fds-chip" key={v}>{v}<button type="button" aria-label={'Remove ' + v} onClick={() => onChange(value.filter((x) => x !== v))}>&times;</button></span>
        ))}
        {!full ? (
          <input type="text" aria-label={label} placeholder={value.length ? 'Add another person' : 'Search by name or email'} value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setHi(Math.min(hi + 1, results.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(Math.max(hi - 1, 0)); }
              else if (e.key === 'Escape') { setResults([]); }
              else if (e.key === 'Enter') { e.preventDefault(); if (results[hi]) pick(results[hi].name); else if (emailOption) pick(typed); }
            }} />
        ) : null}
      </div>
      {!full && typed.length >= 2 && (busy || results.length > 0 || msg || emailOption || (!busy && search)) ? (
        <div className="fds-pdrop" role="listbox">
          {busy ? <div className="fds-pitem fds-muted">Searching...</div> : null}
          {!busy && results.map((r, i) => (
            <button type="button" role="option" aria-selected={i === hi} key={r.name + r.email} className={'fds-pitem' + (i === hi ? ' on' : '')} onMouseDown={(e) => { e.preventDefault(); pick(r.name); }}>
              <span className="fds-pav">{r.name.replace(/\(.*?\)/g, '').split(/[ ,]+/).filter((x) => !!x).slice(0, 2).map((x) => x.charAt(0)).join('').toUpperCase()}</span>
              <span><b>{r.name}</b><small>{[r.email, r.detail].filter((x) => !!x).join(' · ')}</small></span>
            </button>
          ))}
          {!busy && emailOption ? <button type="button" className="fds-pitem" onMouseDown={(e) => { e.preventDefault(); pick(typed); }}><span className="fds-pav">@</span><span><b>Use {typed}</b><small>Add by email address</small></span></button> : null}
          {!busy && results.length === 0 && !emailOption ? <div className="fds-pitem fds-muted">{msg || 'No one found. Try a different spelling, or type their full email.'}</div> : null}
        </div>
      ) : null}
      {!busy && diagnostics.length > 0 ? <div className="fds-psearch-note">{diagnostics.join(' ')}</div> : null}
    </div>
  );
};

export interface IFormProps {
  fields: IField[];
  values: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  errors: { [key: string]: string };
  onChange: (key: string, v: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  search?: Search;
}

export const FieldView: React.FC<{ f: IField; values: any; err?: string; onChange: IFormProps['onChange']; search?: Search }> = ({ f, values, err, onChange, search }) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const cls = 'fds-f' + (f.full ? ' full' : '') + (err ? ' bad' : '');
  const label = f.label + (f.required ? ' *' : '');
  const dis = f.disabled ? f.disabled(values) : false;
  const val = values[f.key];
  let control: React.ReactNode;
  if (f.kind === 'text') control = <input type="text" value={val || ''} placeholder={f.placeholder} onChange={(e) => onChange(f.key, e.target.value)} />;
  else if (f.kind === 'area') control = <textarea rows={3} value={val || ''} placeholder={f.placeholder} onChange={(e) => onChange(f.key, e.target.value)} />;
  else if (f.kind === 'date') control = <input type="date" value={val || ''} onChange={(e) => onChange(f.key, e.target.value)} />;
  else if (f.kind === 'select') {
    const opts = f.options || [];
    control = opts.length <= 8 ? (
      <div className="fds-seg" role="radiogroup" aria-label={f.label}>
        {opts.map((o) => (
          <button type="button" role="radio" aria-checked={val === o} key={o} disabled={dis} className={'fds-opt' + (val === o ? ' on' : '')}
            onClick={() => onChange(f.key, val === o && !f.required ? '' : o)}>{o}</button>
        ))}
      </div>
    ) : (
      <select value={val || ''} disabled={dis} onChange={(e) => onChange(f.key, e.target.value)}>
        <option value="">Choose...</option>
        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  } else if (f.kind === 'people') control = <People value={val || []} label={f.label} search={search} max={f.max} onChange={(v) => onChange(f.key, v)} />;
  else {
    const sel: string[] = val || [];
    control = (
      <div className="fds-seg">
        {(f.options || []).map((o) => (
          <button type="button" key={o} aria-pressed={sel.indexOf(o) >= 0} className={'fds-opt' + (sel.indexOf(o) >= 0 ? ' on' : '')}
            onClick={() => onChange(f.key, sel.indexOf(o) >= 0 ? sel.filter((x) => x !== o) : sel.concat([o]))}>{sel.indexOf(o) >= 0 ? '\u2713 ' : ''}{o}</button>
        ))}
      </div>
    );
  }
  const Wrap = f.kind === 'people' || f.kind === 'checks' || f.kind === 'select' ? 'div' : 'label';
  return (
    <Wrap className={cls}>
      {label}
      {f.help ? <span className="fds-help">{f.help}</span> : null}
      {control}
      {err ? <span className="fds-err">{err}</span> : null}
    </Wrap>
  );
};

export function validate(fields: IField[], values: any): { [key: string]: string } { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: { [key: string]: string } = {};
  fields.forEach((f) => {
    if (f.hidden && f.hidden(values)) return;
    const v = values[f.key];
    const empty = Array.isArray(v) ? v.length === 0 : !v;
    if (f.required && empty) out[f.key] = 'Required';
  });
  return out;
}
