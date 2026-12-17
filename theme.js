const holdingsTheme = `
:host {
  all:initial;display:block;min-width:0;width:100%;margin:12px 0 28px;
  font:14px/1.45 system-ui,sans-serif;text-align:left;color:var(--ink);color-scheme:light;
  --paper:#fff;--ink:#19253a;--muted:#5d6b81;--line:#dfe5ed;--wash:#f5f8fc;--track:#e9eef6;
  --active:#315dc9;--positive:#087855;--negative:#bf384b;--soft:#edf3ff;
  --slice0:#476cec;--slice1:#16b5a4;--slice2:#9574e4;--slice3:#f6ae49;--slice4:#ee7790;
  --allocation:linear-gradient(90deg,#4464e2,#688cf9);
}
:host([data-dark]) {
  color-scheme:dark;--paper:#171d29;--ink:#e7eefb;--muted:#a4b1c7;--line:#303b51;--wash:#1e2737;
  --track:#303b50;--active:#9ab7ff;--positive:#56d9a6;--negative:#ff8592;--soft:#243659;
  --allocation:linear-gradient(90deg,#5375e4,#88aaff);
}
* {box-sizing:border-box}
[hidden] {display:none!important}
.panel {background:var(--paper);container-type:inline-size;font-variant-numeric:tabular-nums;border-radius:14px}
.top,.bar,.line,.actions,.edit-head,.edit-foot,.title,.chart-head,.effective {display:flex;align-items:center;gap:10px}
.top,.bar,.edit-head,.chart-head,.effective {justify-content:space-between}
.top,.bar {padding:14px 2px;flex-wrap:wrap}
:host([data-dark]) :is(.top,.bar) {padding-inline:14px}
.title svg {color:var(--active)}
h2,h3,p {margin:0} h2 {font-size:21px;font-weight:650;letter-spacing:-.55px;line-height:1.3}
h3 {font-size:15px;font-weight:650;letter-spacing:-.25px}
.sub,small,.field {color:var(--muted);font-size:12px}
button,select,input {font:inherit;color:var(--ink)}
button,select,input[type=text],input[type=search] {background:var(--paper);border:1px solid var(--line);border-radius:7px;padding:6px 10px;min-height:32px}
button,select,summary {cursor:pointer}
button {font-weight:550;font-size:13px} button:hover,summary:hover,tr:hover td {background:var(--wash)}
:focus-visible,tbody tr:focus {outline:2px solid var(--active);outline-offset:-2px}
.seg {display:inline-flex;gap:3px;padding:3px;border-radius:10px;background:var(--wash);border:1px solid var(--line)}
.seg button {background:transparent;border:0;min-height:29px;padding:4px 12px;font-weight:550;color:var(--muted)}
.seg button[aria-pressed=true] {background:var(--paper);box-shadow:0 1px 4px #0a1a4026;color:var(--active)}
.actions {gap:7px;flex-wrap:wrap}.field {display:inline-flex;align-items:center;gap:6px}
select,#find {font-size:13px} #direction {font-size:17px;padding:0 10px}
input::placeholder {color:var(--muted)}
#find {width:182px;max-width:100%}
.bulk {display:flex}
.link {color:var(--active);border:0;background:transparent;min-height:24px;padding:4px 6px}
#groups {border:1px solid var(--line);border-radius:11px;overflow:clip}
details+details {border-top:1px solid var(--line)}
details[open] summary {background:linear-gradient(90deg,var(--soft),var(--paper) 55%)}
details[open] summary:hover {background:var(--soft)}
summary {display:grid;grid-template-columns:14px minmax(100px,1fr) minmax(350px,1.7fr);align-items:center;gap:10px;list-style:none;padding:14px 16px;color:var(--ink)}
.group-metrics {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:8px}
summary::-webkit-details-marker {display:none}
.chev {width:7px;height:7px;border:solid var(--muted);border-width:0 1.5px 1.5px 0;transform:rotate(-45deg)}
details[open] .chev {transform:rotate(45deg)}
.name {display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:620;overflow-wrap:anywhere}
.name:has(.group-actions) {flex-wrap:nowrap}
.name:has(.group-actions) > :first-child {min-width:0}
.group-actions {display:inline-flex;gap:4px;flex:none}
.group-actions button {font-size:11px;font-weight:400;min-height:22px;padding:1px 5px}
td[draggable=true] {cursor:grab}
td[draggable=true]::before {content:"⠿" / "";margin-inline-end:5px;color:var(--muted)}
#ungroup-drop {padding:8px 18px;border:1px dashed var(--muted)}
.drop-active > summary,#ungroup-drop.drop-active {background:var(--wash);outline:2px solid var(--active);outline-offset:-2px}
.count {font-size:12px;color:var(--muted);font-weight:400}
.count {background:var(--track);padding:1px 6px;border-radius:6px;font-size:11px;font-weight:550}
.metric {text-align:right;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.metric small {display:block;font-size:11px;font-weight:450}
details:not([open]) > summary {padding-block:4px;row-gap:2px;line-height:1.2}
details:not([open]) .group-metrics {row-gap:3px}
.scroll {overflow-x:auto} table {width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums}
/* Portfolio overview */
.band {
  display:grid;grid-template-columns:1.16fr 1fr 1fr 1.05fr;align-items:center;row-gap:18px;
  color:#fff;--positive:#67eac2;--negative:#ff9caa;--muted:#d2def6;
  background:radial-gradient(ellipse at 98% 130%,#156774 0,transparent 47%),
    radial-gradient(ellipse at 8% -50%,#385ac2,transparent 65%),linear-gradient(115deg,#182955,#152546 70%,#173759);
  border-radius:14px;padding:21px 0;
}
.band>div {padding:0 clamp(12px,2.2cqw,28px);min-width:0;overflow-wrap:anywhere}
.band>div+div {border-left:1px solid #ffffff29}
.band span {display:block;color:var(--muted);font-size:12px;font-weight:500}
.band strong {display:block;font-size:clamp(17px,2.15cqw,24px);line-height:34px;letter-spacing:-.6px;font-weight:640}
.band>div:first-child strong {font-size:clamp(18px,2.5cqw,28px)}
.band small {font-size:12px}
#breadth {display:flex;gap:2px;height:8px;margin:13px 0;background:#ffffff20;border-radius:8px;overflow:hidden}
#breadth i {background:currentColor}
.flat {color:#adbee1}
#coverage {padding:8px 12px 0}
#analytics {display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);gap:12px;margin-top:12px}
.charts,.concentration {border:1px solid var(--line);border-radius:12px;padding:13px 16px;min-width:0}
.chart-head {min-height:31px;flex-wrap:wrap}
#chart-type {min-height:30px;padding:4px 7px;font-size:12px;background:var(--wash)}
#more-bars {margin-right:auto;font-size:12px;padding:3px}
#chart-body {margin-top:8px;container-type:inline-size}
.chart-row.rank-gap {border-top:1px dashed var(--line);border-radius:0}
.charts:has(.chart-legend) {grid-column:1/-1}
#analytics:has(.chart-legend) .concentration {display:none}
#chart-body:has(.chart-legend) {max-height:360px;overflow:auto}
.chart-row {display:grid;width:100%;grid-template-columns:minmax(0,1fr) minmax(20px,1.3fr) minmax(135px,auto);gap:10px;align-items:center;font-size:12px;padding:6px 4px;min-height:29px;font-weight:500;border:0;text-align:left}
.chart-row span:first-child,#leaders span {overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chart-row span:last-child {text-align:right;display:flex;justify-content:flex-end;gap:6px;font-variant-numeric:tabular-nums}
.chart-row b {margin-right:auto;font-weight:620;color:var(--active)}
.chart-track {position:relative;height:8px;background:var(--track);border-radius:6px}
.chart-track i {position:absolute;height:100%;border-radius:6px}
.chart-track.signed::before {content:"";position:absolute;left:50%;height:14px;top:-3px;border-left:1px solid var(--muted)}
@container(max-width:430px) {
  .chart-row {grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding-block:5px}
  .chart-track {grid-column:1/-1;grid-row:2;height:5px}
}
.concentration {display:flex;flex-direction:column;max-height:260px}
.distribution {display:flex;align-items:center;justify-content:space-evenly;gap:6%;margin:9px 0;flex:1}
#ring {width:36%;max-width:125px;aspect-ratio:1;flex:none;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;isolation:isolate}
#ring::before {content:"";position:absolute;inset:12%;border-radius:50%;background:var(--paper);z-index:-1}
#ring strong {font-size:clamp(15px,2cqw,21px);letter-spacing:-.6px;font-weight:650}
#ring small {font-size:11px}
#leaders {flex:1;min-width:0;max-width:245px}
#leaders:empty {display:none}
#leaders button {display:flex;align-items:center;gap:7px;width:100%;min-height:25px;padding:3px;border:none;font-size:12px}
#leaders i {flex:none;width:8px;height:8px;border-radius:50%}
#leaders strong {margin-left:auto;font-weight:550}
.effective {border-top:1px solid var(--line);padding-top:9px;font-size:12px;color:var(--muted)}
.effective strong {font-size:13px;color:var(--ink);font-weight:600}
#explain {border-radius:50%;font-size:11px;width:17px;min-height:17px;line-height:15px;padding:0}
#formula {background:var(--paper);color:var(--ink);max-width:min(340px,90vw);padding:20px;border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 50px #0004}
#formula::backdrop {background:#0003}
.chart-legend {display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;margin:8px 0}
.chart-legend label {display:inline-flex;align-items:center;gap:3px}
#chart-body svg {width:100%;max-height:220px} #chart-body svg text {fill:var(--muted);font-size:11px}
th,td {padding:7px 10px;text-align:right;border-top:1px solid var(--line)}
th {font-size:11px;font-weight:550;color:var(--muted);background:var(--wash)}
.column-sort {width:100%;min-height:24px;padding:2px 0;text-align:inherit;font:inherit;color:inherit;border:0;background:transparent}
.column-sort:hover,th[aria-sort] .column-sort {color:var(--active)}
th[aria-sort=ascending] button::after {content:" ↑" / ""}
th[aria-sort=descending] button::after {content:" ↓" / ""}
caption {caption-side:bottom;text-align:right;padding:2px 12px}
.row-actions {display:inline-flex;gap:4px;align-items:center}
.row-actions button {font-size:11px;min-height:24px;min-width:24px;padding:2px 5px}
.row-actions [data-action=Buy] {color:var(--color-text-4,var(--active))}
.row-actions [data-action=Sell] {color:var(--color-text-7,var(--negative))}
th:first-child,td:first-child {text-align:left;padding-left:26px}td:first-child {font-weight:550}th:last-child,td:last-child {padding-right:18px}
.pos {color:var(--positive)} .neg {color:var(--negative)}
.notice,.empty {padding:12px 18px;color:var(--muted)}
dialog {color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:0;width:min(520px,94vw);max-height:85vh;box-shadow:0 5px 25px #0003}
dialog::backdrop {background:#0006} .edit-head,.edit-foot,.edit-tools {padding:14px 18px}
.edit-tools {border-top:1px solid var(--line);background:var(--wash);display:grid;gap:10px}
.edit-tools input[type=search] {width:100%}.edit-list {overflow:auto;max-height:34vh}
.pick {display:flex;align-items:center;gap:10px;padding:8px 18px;border-top:1px solid var(--line);cursor:pointer;overflow-wrap:anywhere}
.pick small {margin-left:auto;text-align:right} input[type=checkbox] {accent-color:var(--active)}
.edit-foot {border-top:1px solid var(--line);display:grid;gap:7px}.edit-foot input {width:100%}
.line {align-items:stretch}.primary {background:#345fd4;color:#fff;border-color:transparent}
.primary:hover {background:#284cb2}button:disabled {opacity:.5;cursor:default}
@container(max-width:700px) {
  #analytics {grid-template-columns:minmax(0,1fr)}
  .distribution {margin:5px 0;gap:8%;justify-content:center}
  .band {grid-template-columns:repeat(2,minmax(0,1fr))}
  .band>div:nth-child(3) {border:0}
  .band strong,.band>div:first-child strong {font-size:clamp(16px,4cqw,23px)}
  summary {grid-template-columns:12px 1fr}.group-metrics {grid-column:2}.metric {text-align:left}
}
@container(max-width:480px) {.group-metrics {grid-template-columns:repeat(2,minmax(0,1fr))}.top,.bar,summary {padding-left:10px;padding-right:10px}
  .top .actions {flex-direction:row-reverse;justify-content:space-between;width:100%}
  .seg button {padding-inline:7px}
  .band {row-gap:12px;padding:14px 0}
  .band small {font-size:11px}
  .actions {gap:5px}
  .bar .actions {width:100%}
  .field {font-size:0;gap:0}
  .bulk {margin-left:auto}
  .charts,.concentration {padding:12px}
  #find {flex:1;min-width:125px}
}
`;
