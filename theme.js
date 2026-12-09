const holdingsTheme = `
:host {
  all:initial; display:block; min-width:0; width:100%; margin:16px 0 24px;
  font:inherit; color-scheme:light; --paper:var(--color-bg-default,#fff);
  --ink:var(--color-text-default,#444); --muted:var(--color-text-1,#777);
  --line:var(--color-border-default,#eee); --wash:var(--color-bg-1,#f8f8f8);
  --active:var(--color-text-4,#4184f3); --tab:var(--color-text-5,#ff5722);
  --positive:var(--color-text-8,#4caf50); --negative:var(--color-text-7,#ff5722);
  color:var(--ink); text-align:left;
}
:host([data-dark]) {
  color-scheme:dark; --paper:var(--color-bg-default,#1b1b1b);
  --ink:var(--color-text-default,#ddd); --muted:var(--color-text-1,#999);
  --line:var(--color-border-default,#333); --wash:var(--color-bg-1,#242424);
}
* {box-sizing:border-box}
[hidden] {display:none!important}
.panel {background:var(--paper);border-bottom:1px solid var(--line);container-type:inline-size}
.top,.bar,.line,.actions,.edit-head,.edit-foot {display:flex; align-items:center; gap:12px}
.top,.edit-head {justify-content:space-between}
.top {padding:12px 0; flex-wrap:wrap}
h2,h3,p {margin:0} h2 {font-size:20px; font-weight:400}
h3 {font-size:17px; font-weight:500}
.sub,small,.field {color:var(--muted);font-size:12px}
button,select,input {font:inherit;color:var(--ink)}
button,select,input[type=text],input[type=search] {background:var(--paper);border:1px solid var(--color-border-3,var(--line));border-radius:3px;padding:6px 10px;min-height:32px}
button,select,summary {cursor:pointer}
button {font-weight:550;font-size:13px} button:hover,summary:hover {background:var(--wash)}
:focus-visible {outline:2px solid var(--active);outline-offset:-2px}
.bar {border-bottom:1px solid var(--line);padding:4px 0;flex-wrap:wrap;justify-content:space-between}
.seg {display:inline-flex;gap:8px}
.seg button {background:transparent;border:0;border-bottom:2px solid transparent;border-radius:0;min-height:32px;padding:4px 8px;font-weight:400}
.seg button[aria-pressed=true] {color:var(--tab);border-bottom-color:var(--tab)}
.actions {gap:6px;flex-wrap:wrap} .field {display:inline-flex;align-items:center;gap:6px}
select {font-size:13px} #direction {font-size:17px;padding:0 9px}
.bulk {padding:7px 18px;display:flex;justify-content:flex-end}
.link {color:var(--active);border:0;background:transparent;min-height:24px;padding:2px 4px}
details {border-top:1px solid var(--line)}
summary {display:grid;grid-template-columns:14px minmax(100px,1fr) minmax(350px,1.7fr);align-items:center;gap:10px;list-style:none;padding:13px 18px;color:var(--ink)}
.group-metrics {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:8px}
summary::-webkit-details-marker {display:none}
.chev {width:7px;height:7px;border:solid var(--muted);border-width:0 1.5px 1.5px 0;transform:rotate(-45deg)}
details[open] .chev {transform:rotate(45deg)}
.name {display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:500;overflow-wrap:anywhere}
.name:has(.group-actions) {flex-wrap:nowrap}
.name:has(.group-actions) > :first-child {min-width:0}
.group-actions {display:inline-flex;gap:4px;flex:none}
.group-actions button {font-size:11px;font-weight:400;min-height:22px;padding:1px 5px}
td[draggable=true] {cursor:grab}
td[draggable=true]::before {content:"⠿" / "";margin-inline-end:5px;color:var(--muted)}
#ungroup-drop {padding:8px 18px;border:1px dashed var(--muted)}
.drop-active > summary,#ungroup-drop.drop-active {background:var(--wash);outline:2px solid var(--active);outline-offset:-2px}
.count {font-size:12px;color:var(--muted);font-weight:400}
.count::before {content:"("}.count::after {content:")"}
.metric {text-align:right;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums}
.metric small {display:block;font-size:10px;font-weight:500}
details:not([open]) > summary {padding-block:3px;row-gap:2px;line-height:1.2}
details:not([open]) .group-metrics {row-gap:3px}
.scroll {overflow-x:auto} table {width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums}
.charts {margin:12px 0;padding:10px 12px;border:1px solid var(--line);border-radius:3px}
#chart-body {margin-top:8px;max-height:330px;overflow:auto}
.chart-row {display:grid;grid-template-columns:minmax(75px,1fr) minmax(30px,2fr) auto;gap:10px;align-items:center;font-size:12px;padding:3px 0}
.chart-row span:last-child {text-align:right;font-variant-numeric:tabular-nums}
.chart-track {position:relative;height:8px;background:var(--wash)}
.chart-track i {position:absolute;height:100%}
.chart-track.signed::before {content:"";position:absolute;left:50%;height:100%;border-left:1px solid var(--muted)}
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
dialog {color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:3px;padding:0;width:min(520px,94vw);max-height:85vh;box-shadow:0 5px 25px #0003}
dialog::backdrop {background:#0006} .edit-head,.edit-foot,.edit-tools {padding:14px 18px}
.edit-tools {border-top:1px solid var(--line);background:var(--wash);display:grid;gap:10px}
.edit-tools input[type=search] {width:100%}.edit-list {overflow:auto;max-height:34vh}
.pick {display:flex;align-items:center;gap:10px;padding:8px 18px;border-top:1px solid var(--line);cursor:pointer;overflow-wrap:anywhere}
.pick small {margin-left:auto;text-align:right} input[type=checkbox] {accent-color:var(--active)}
.edit-foot {border-top:1px solid var(--line);display:grid;gap:7px}.edit-foot input {width:100%}
.line {align-items:stretch}.primary {background:var(--color-bg-5,var(--active));color:var(--color-solid-white,#fff);border-color:transparent}
.primary:hover {background:var(--color-bg-5,var(--active));filter:brightness(.94)}button:disabled {opacity:.5;cursor:default}
@container(max-width:700px) {summary {grid-template-columns:12px 1fr}.group-metrics {grid-column:2}.metric {text-align:left}}
@container(max-width:480px) {.group-metrics {grid-template-columns:repeat(2,minmax(0,1fr))}.top,.bar,summary {padding-left:10px;padding-right:10px}}
`;
