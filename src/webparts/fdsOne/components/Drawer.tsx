import * as React from 'react';
import { IPeopleSearchResult } from '../services/models';
import { FieldView, IField, validate } from './Form';

interface IProps {
  title: string;
  subtitle?: string;
  saveLabel: string;
  groups: { fields: IField[]; values: any; key: string; title?: string }[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  onSave: (values: any[]) => Promise<void>; // eslint-disable-line @typescript-eslint/no-explicit-any
  onClose: () => void;
  search?: (q: string) => Promise<IPeopleSearchResult>;
}

/** Full-page form: sections as cards, a sticky Save bar at the bottom. */
export const Drawer: React.FC<IProps> = ({ title, subtitle, saveLabel, groups, onSave, onClose, search }) => {
  const [vals, setVals] = React.useState<any[]>(groups.map((g) => g.values)); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [errs, setErrs] = React.useState<{ [key: string]: string }[]>(groups.map(() => ({})));
  const [busy, setBusy] = React.useState(false);
  const [fail, setFail] = React.useState('');
  React.useEffect(() => { window.scrollTo(0, 0); }, []);

  const change = (gi: number, k: string, v: any): void => { // eslint-disable-line @typescript-eslint/no-explicit-any
    setVals(vals.map((x, i) => (i === gi ? { ...x, [k]: v } : x)));
  };
  const save = async (): Promise<void> => {
    const e = groups.map((g, i) => validate(g.fields, vals[i]));
    setErrs(e);
    if (e.some((x) => Object.keys(x).length > 0)) { setFail('Some required fields (marked *) are empty. They are outlined in red.'); return; }
    setBusy(true); setFail('');
    try { await onSave(vals); } catch (ex) { setFail((ex as Error).message); setBusy(false); }
  };

  return (
    <div className="fds-fp">
      <div className="fds-muted"><button className="fds-link" style={{ fontWeight: 400, color: '#17508F' }} onClick={onClose}>&larr; Back</button></div>
      <h1 style={{ fontSize: 26, marginTop: 6 }}>{title}</h1>
      {subtitle ? <div className="fds-muted" style={{ marginTop: 4 }}>{subtitle}</div> : null}
      {groups.map((g, gi) => {
        const sections: { head: string; fields: IField[] }[] = [];
        g.fields.forEach((f) => {
          if (f.kind === 'head') sections.push({ head: f.label, fields: [] });
          else { if (!sections.length) sections.push({ head: '', fields: [] }); sections[sections.length - 1].fields.push(f); }
        });
        return (
          <React.Fragment key={g.key}>
            {g.title ? <div className="fds-step">{g.title}</div> : null}
            {sections.map((s) => {
              const shown = s.fields.filter((f) => !(f.hidden && f.hidden(vals[gi])));
              if (!shown.length) return null;
              return (
                <section className="fds-card fds-fsec" key={g.key + s.head}>
                  {s.head ? <h2>{s.head}</h2> : null}
                  <div className="fds-fgrid">
                    {shown.map((f) => <FieldView key={f.key} f={f} values={vals[gi]} err={errs[gi][f.key]} onChange={(k, v) => change(gi, k, v)} search={search} />)}
                  </div>
                </section>
              );
            })}
          </React.Fragment>
        );
      })}
      <div className="fds-savebar">
        {fail ? <div className="fds-banner" style={{ margin: 0, flex: 1 }}>{fail}</div> : <div style={{ flex: 1 }} />}
        <button className="fds-btn" onClick={onClose}>Cancel</button>
        <button className="fds-btn pri" disabled={busy} onClick={() => { void save(); }}>{busy ? 'Saving...' : saveLabel}</button>
      </div>
    </div>
  );
};
