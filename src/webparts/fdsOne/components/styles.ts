export const CSS = `
.fds{--navy:#0F2347;--blue:#1F4A8C;--line:#E4E7EC;--muted:#667085;--bg:#F5F6F8;font-family:"Segoe UI",system-ui,sans-serif;color:#1B2735;background:var(--bg);box-sizing:border-box;min-height:600px;position:relative}
.fds *{box-sizing:border-box}
.fds h1,.fds h2,.fds h3{margin:0}
.fds button,.fds input,.fds select,.fds textarea{font-family:inherit}
.fds-top{background:var(--navy);color:#fff;padding:10px 24px;display:flex;flex-wrap:wrap;gap:6px 28px;align-items:center}
.fds-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px}
.fds-brand i{width:10px;height:26px;background:#C9A227;display:block}
.fds-nav{display:flex;flex-wrap:wrap;gap:2px 20px;font-size:14px}
.fds-nav button{background:none;border:0;border-bottom:2px solid transparent;color:#E3E9F0;padding:10px 0;cursor:pointer;font-size:14px}
.fds-nav button.on{color:#fff;border-bottom-color:#C9A227}
.fds-src{margin-left:auto;font-size:12px;color:#D5DDE6}
.fds-main{padding:24px clamp(16px,3vw,48px) 48px;max-width:none;width:100%;margin:0 auto}
.fds-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.fds-muted{color:var(--muted);font-size:13px}
.fds-btn{transition:background .15s,border-color .15s,box-shadow .15s,transform .15s;min-height:44px;padding:0 18px;border-radius:10px;border:1px solid #C5CCD6;background:#fff;color:#1B2735;font-size:14px;font-weight:600;cursor:pointer}
.fds-btn:hover{background:#F2F4F7}
.fds-btn.pri{background:var(--navy);border-color:var(--navy);color:#fff}
.fds-btn.pri:hover{background:var(--blue);border-color:var(--blue)}
.fds-btn.sm{min-height:36px;padding:0 12px;font-size:13px}
.fds-card{background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 1px 2px rgba(16,24,40,.06)}
.fds-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:18px}
.fds-kpi{padding:14px 16px}
.fds-kpi b{display:block;font-size:28px;margin-top:2px}
.fds-filters{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.fds-filters input,.fds-filters select{height:44px;border:1px solid #C5CCD6;border-radius:10px;padding:0 12px;font-size:14px;background:#fff;min-width:0}
.fds-filters input{flex:2 1 260px}.fds-filters select{flex:1 1 150px}
.fds-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.fds-pill{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #98A5B3;background:#fff;font-size:13px;font-weight:600;cursor:pointer;color:#1B2735}
.fds-pill.on{background:var(--navy);border-color:var(--navy);color:#fff}
.fds-tag{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
.t-Active{background:#E3EEF9;color:#17508F}.t-Service{background:#FBF0D5;color:#7A4F00}.t-Stable{background:#E2F3EA;color:#1B6C43}.t-Retired{background:#ECEEF1;color:#3D4856}
.t-Proposed{background:#ECEEF1;color:#3D4856}.t-Discovery{background:#EDE9FB;color:#4B2FA0}.t-Development{background:#E3EEF9;color:#17508F}.t-Testing{background:#FBF0D5;color:#7A4F00}.t-Ready{background:#E0F4F4;color:#0B6666}.t-On{background:#FDE8E0;color:#9A3412}.t-Cancelled{background:#FBE4E4;color:#A11}.t-Live{background:#E2F3EA;color:#1B6C43}.t-High{background:#F6E9B8;color:#5E4700}
.fds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:16px;margin-top:12px}
.fds-pcard{padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0}
.fds-pcard h3{font-size:17px;line-height:1.35;overflow-wrap:anywhere}
.fds-init{background:#F5F6F8;border-radius:10px;padding:10px 12px}
.fds-init small{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.fds-bar{height:6px;background:#E3E8EE;border-radius:3px;flex:1}.fds-bar>div{height:6px;border-radius:3px;background:var(--blue)}
.fds-avs{display:flex;padding-left:6px}
.fds-av{width:28px;height:28px;border-radius:50%;background:#DCE6F1;color:#26384F;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;border:2px solid #fff;margin-left:-6px}
.fds-tablewrap{overflow-x:auto;margin-top:12px}
.fds-table{min-width:900px;width:100%;border-collapse:collapse;font-size:14px}
.fds-table td:first-child,.fds-table th:first-child{width:28%;min-width:240px}
.fds-table td:first-child .fds-link{white-space:normal;overflow-wrap:anywhere;font-size:15px;line-height:1.35}
.fds-table td{overflow-wrap:anywhere}
.fds-table th{text-align:left;background:#F5F6F8;font-size:12px;color:var(--muted);padding:10px 14px;border-bottom:1px solid var(--line)}
.fds-table td{padding:12px 14px;border-bottom:1px solid #EEF1F4;vertical-align:middle}
.fds-link{background:none;border:0;padding:0;font-weight:700;color:#1B2735;cursor:pointer;font-size:inherit;text-align:left}
.fds-link:hover{color:var(--blue);text-decoration:underline}
.fds-head{padding:18px 20px;margin-top:12px}
.fds-two{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;margin-top:20px}
.fds-left{flex:999 1 560px;min-width:0}.fds-right{flex:1 1 320px;min-width:0}
.fds-tl{margin-left:8px;border-left:2px solid #C9D2DC;padding:0 0 16px 22px;position:relative}
.fds-tl:before{content:"";position:absolute;left:-8px;top:20px;width:14px;height:14px;border-radius:50%;border:2px solid var(--bg);background:var(--dot,#17508F)}
.fds-icard{padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.fds-dates{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.fds-dates div{background:#F5F6F8;border-radius:8px;padding:6px 8px;font-size:13px;font-weight:600}
.fds-dates small{display:block;font-size:11px;font-weight:400;color:var(--muted)}
.fds-def dt{font-size:12px;color:var(--muted);margin-top:14px}.fds-def dd{margin:2px 0 0;font-size:14px}
.fds-miss{font-size:12px;color:#7A4F00;margin-top:6px}
.fds-over{position:fixed;inset:0;background:rgba(16,24,40,.45);z-index:1000;display:flex;justify-content:flex-end}
.fds-drawer{width:min(580px,100%);height:100%;background:#fff;display:flex;flex-direction:column;box-shadow:-12px 0 32px rgba(16,24,40,.18)}
.fds-dh{padding:18px 22px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.fds-db{padding:20px 22px;overflow:auto;flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-content:start}
.fds-df{padding:14px 22px;border-top:1px solid var(--line);display:flex;gap:10px}
.fds-df .fds-btn{flex:1}
.fds-f{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#344054}
.fds-f.full{grid-column:1 / -1}
.fds-f input[type=text],.fds-f input[type=date],.fds-f select,.fds-f textarea{border:1px solid #C5CCD6;border-radius:10px;padding:0 12px;font-size:14px;font-weight:400;background:#fff;height:44px;width:100%}
.fds-f textarea{padding:10px 12px;height:auto;resize:vertical}
.fds-f.bad input,.fds-f.bad select,.fds-f.bad textarea,.fds-f.bad .fds-people{border-color:#B42318}
.fds-err{color:#B42318;font-weight:400;font-size:12px}
.fds-sec{grid-column:1 / -1;border-top:1px solid var(--line);padding-top:14px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--blue)}
.fds-people{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid #C5CCD6;border-radius:10px;padding:6px 8px;background:#fff;min-height:44px}
.fds-people input{flex:1;min-width:130px;border:0;outline:0;font-size:14px;height:30px;padding:0}
.fds-chip{display:inline-flex;align-items:center;gap:6px;background:#E8EEF7;color:#1B3A66;border-radius:999px;padding:4px 6px 4px 10px;font-size:13px;font-weight:500}
.fds-chip button{border:0;background:none;cursor:pointer;font-size:15px;line-height:1;color:#1B3A66}
.fds-chk{display:flex;align-items:center;gap:10px;min-height:34px;font-weight:400;font-size:14px;color:#1B2735}
.fds-chk input{width:18px;height:18px}
.fds-banner{margin-top:12px;padding:10px 14px;border-radius:10px;background:#FDECEA;color:#912018;font-size:13px}
.fds-info{margin-top:12px;padding:10px 14px;border-radius:10px;background:#E8F1FB;color:#17406E;font-size:13px}
.fds-fp{max-width:1100px;margin:0 auto;padding-bottom:90px}
.fds-fsec{padding:18px 20px;margin-top:16px}
.fds-fsec h2{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--blue);margin-bottom:14px}
.fds-fgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.fds-step{margin-top:26px;padding:10px 14px;background:var(--navy);color:#fff;border-radius:10px;font-weight:700;font-size:14px}
.fds-savebar{position:sticky;bottom:0;margin-top:20px;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 -4px 16px rgba(16,24,40,.08);padding:12px 16px;display:flex;gap:10px;align-items:center;z-index:5}
.fds-help{font-weight:400;font-size:12px;color:var(--muted)}
.fds-pwrap{position:relative}
.fds-pdrop{position:absolute;left:0;right:0;top:calc(100% + 4px);background:#fff;border:1px solid #C5CCD6;border-radius:10px;box-shadow:0 8px 24px rgba(16,24,40,.16);z-index:20;max-height:320px;overflow:auto}
.fds-psearch-note{font-size:11px;color:var(--muted);margin-top:4px;padding:0 4px}
.fds-pitem{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;padding:10px 12px;font-size:14px;font-weight:400;cursor:pointer;color:#1B2735}
.fds-pitem.on,.fds-pitem:hover{background:#EEF3FA}
.fds-pitem b{display:block;font-weight:600}
.fds-pitem small{display:block;color:var(--muted);font-size:12px}
.fds-pav{width:32px;height:32px;border-radius:50%;background:#DCE6F1;color:#26384F;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none}
@media(max-width:640px){.fds-fgrid{grid-template-columns:1fr}}
.fds-btn:hover{box-shadow:0 3px 10px rgba(15,35,71,.18);transform:translateY(-1px)}
.fds-btn:active{transform:none;box-shadow:none}
.fds-btn:focus-visible,.fds-opt:focus-visible,.fds-iclick:focus-visible,.fds-pill:focus-visible{outline:3px solid #7FA8E0;outline-offset:2px}
.fds-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}
.fds-pill{transition:background .15s,color .15s,border-color .15s}
.fds-pill:hover{background:#E3ECF8;border-color:var(--blue)}.fds-pill.on:hover{background:var(--blue)}
.fds-hover{transition:box-shadow .15s,transform .15s}.fds-hover:hover{box-shadow:0 8px 22px rgba(15,35,71,.14);transform:translateY(-2px)}
.fds-nav button{transition:color .15s,border-color .15s}.fds-nav button:hover{color:#fff;border-bottom-color:#7FA8E0}
.fds-top{background:linear-gradient(90deg,#0F2347,#16305F)}
.fds-table tbody tr{transition:background .12s}.fds-trclick{cursor:pointer}.fds-trclick:hover{background:#EAF1FB}
.fds-seg{display:flex;flex-wrap:wrap;gap:8px}
.fds-opt{min-height:40px;padding:0 16px;border-radius:999px;border:1px solid #98A5B3;background:#fff;color:#1B2735;font-size:14px;font-weight:600;cursor:pointer;transition:background .12s,border-color .12s,color .12s}
.fds-opt:hover{background:#E3ECF8;border-color:var(--blue)}
.fds-opt.on{background:var(--navy);border-color:var(--navy);color:#fff}.fds-opt.on:hover{background:var(--blue)}
.fds-ilist{margin-top:12px;overflow:hidden}
.fds-irow{display:grid;grid-template-columns:minmax(0,3fr) 150px 150px 110px 24px;gap:12px;align-items:center;padding:12px 16px}
.fds-ihead{background:#F1F4F9;font-size:12px;color:var(--muted);font-weight:600;padding:8px 16px}
.fds-iwrap{border-top:1px solid var(--line)}.fds-iwrap.open{background:#F7FAFE;box-shadow:inset 4px 0 0 var(--blue)}
.fds-iclick{cursor:pointer;transition:background .12s}.fds-iclick:hover{background:#EAF1FB}
.fds-pg{display:flex;align-items:center;gap:8px}.fds-pg .fds-bar{display:block;flex:1;min-width:50px}.fds-pg .fds-bar>span{display:block;height:6px;border-radius:3px;background:var(--blue)}
.fds-chev{color:var(--muted);text-align:center}
.fds-idetail{padding:4px 16px 16px 16px}
.fds-notes{margin-top:12px;display:flex;flex-direction:column;gap:8px}
.fds-note{background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:13px}
.fds-noteinput{flex:1;height:40px;border:1px solid #C5CCD6;border-radius:10px;padding:0 12px;font-size:14px}
.fds-empty{padding:28px;text-align:center;margin-top:16px}.fds-empty b{display:block;font-size:16px;margin-bottom:4px}
.fds-trow{display:grid;grid-template-columns:240px 1fr;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #EEF1F4}
.fds-track{position:relative;height:28px;background:#F1F4F9;border-radius:6px}
.fds-tbar{position:absolute;top:3px;bottom:3px;background:var(--blue);border-radius:5px;color:#fff;font-size:11px;padding:0 8px;line-height:22px;overflow:hidden;white-space:nowrap;transition:background .12s}
.fds-tbar.min-visible{min-width:24px;overflow:visible;padding:0}
.fds-tbar-label{display:inline-block;width:max-content;background:var(--blue);border-radius:5px;padding:0 8px;line-height:22px;white-space:nowrap}
.fds-tbar:hover{background:var(--navy)}
.fds-tbar.est{background:repeating-linear-gradient(45deg,#6E94CF,#6E94CF 8px,#8DAEDD 8px,#8DAEDD 16px)}
.fds-today{position:absolute;top:0;bottom:0;width:2px;background:#C8384B;z-index:1}
@media(max-width:820px){.fds-irow{grid-template-columns:minmax(0,1fr) auto 24px}.fds-irow>span:nth-child(3),.fds-irow>span:nth-child(4){display:none}.fds-ihead{display:none}.fds-trow{grid-template-columns:1fr}}
@media print{.fds-top,.fds-btn,.fds-info,.fds-over,.fds-chips,.fds-link{display:none!important}.fds{background:#fff}}
@media (max-width:640px){.fds-db{grid-template-columns:1fr}.fds-top{padding:10px 16px}}
`;

export function tagClass(s: string): string {
  const k = (s || '').split(' ')[0].replace(/[^A-Za-z]/g, '');
  return 't-' + k;
}
