"use strict";

(() => {
  const model = holdingsModel;
  const currency = new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:2});
  const percent = new Intl.NumberFormat("en-IN", {style:"percent",minimumFractionDigits:2,maximumFractionDigits:2});
  const columns = [["symbol","Instrument"],["qty","Qty."],["avg","Avg. cost"],["ltp","LTP"],
    ["invested","Invested"],["value","Current value"],["pnl","P&L"],["net","Net chg."],["day","Day chg."]];
  const prefs = Object.create(null);
  const host = document.createElement("div");
  host.id = "kite-holdings-groups";
  const root = host.attachShadow({mode:"open"});
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(holdingsTheme);
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = `
    <section class="panel" aria-label="Grouped holdings">
      <div class="top"><div class="title">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
          <path d="m2 7 10-5 10 5-10 5Z" fill="currentColor" fill-opacity=".15"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg>
        <div><h2>Grouped holdings</h2><p class="sub" id="counts"></p></div></div>
        <div class="actions"><button class="link" id="toggle-charts" aria-controls="analytics"></button>
          <div class="seg" role="group" aria-label="Group holdings by">
            <button id="sector">Sectors</button><button id="custom">Custom groups</button>
          </div></div></div>
      <p class="notice" id="notice" role="status" hidden></p>
      <div id="overview">
        <div class="band">
          <div><span>Current value</span><strong id="capital"></strong><small id="cost"></small></div>
          <div><span>Total P&amp;L</span><strong id="overall"></strong><small id="return"></small></div>
          <div><span>Day’s P&amp;L</span><strong id="daily"></strong><small id="daily-rate"></small></div>
          <div><span>Today’s breadth</span><div id="breadth"></div><small id="moves"></small></div>
        </div>
        <p class="sub" id="coverage" hidden></p>
        <div id="analytics">
        <section class="charts"><div class="chart-head"><h3 id="chart-title"></h3>
          <button id="more-bars" class="link" aria-controls="chart-body" aria-expanded="false" hidden></button>
          <select id="chart-type" aria-label="Chart">
        <option value="value">Allocation</option><option value="dayPnl">Day’s P&amp;L (₹)</option>
        <option value="dayPercent">Day’s P&amp;L (%)</option>
        <option value="trend">Sector trends</option></select></div><div id="chart-body"></div></section>
        <section class="concentration">
          <div class="chart-head"><h3>Concentration</h3><small id="scope"></small></div>
          <div class="distribution">
            <div id="ring"><strong id="share"></strong><small id="top-label"></small></div>
            <div id="leaders"></div>
          </div>
          <div class="effective"><span>Effective holdings
            <button id="explain" popovertarget="formula" aria-label="About effective holdings">?</button></span>
            <strong id="effective"></strong></div>
          <div popover id="formula">The number of equal-sized holdings with the same concentration. Four equal positions score 4. A larger weight in one lowers that number. Calculated as 1 divided by the sum of squared portfolio weights.</div>
        </section>
        </div>
      </div>
      <div class="bar">
        <div class="actions"><input type="search" id="find" aria-label="Find a group or stock" placeholder="Find a group or stock">
          <button class="primary" id="manage">Edit sectors</button><button id="rename" hidden>Rename group</button></div>
        <div class="actions"><label class="field">Default sort <select id="sort">
          <option value="symbol">Name</option><option value="value">Current value</option>
          <option value="pnl">P&amp;L</option><option value="net">Net change %</option>
          <option value="day">Day change %</option></select></label><button id="direction"></button>
          <div class="bulk"><button class="link" id="bulk"></button></div></div>
      </div>
      <div id="groups"></div><div id="ungroup-drop" hidden>Move to Ungrouped</div></section>
    <dialog aria-labelledby="edit-title"><div class="edit-head"><h3 id="edit-title"></h3><button id="close">Close</button></div>
      <div class="edit-tools"><input type="search" id="search" aria-label="Find holdings" placeholder="Find holdings">
      <label><input type="checkbox" id="all"> Select all matches</label></div>
      <div class="edit-list" id="list"></div>
      <form class="edit-foot"><label for="label" id="label-title"></label><div class="line">
        <input type="text" id="label" list="labels" maxlength="80" autocomplete="off"><datalist id="labels"></datalist>
        <button class="primary" id="apply" type="submit">Apply</button></div>
        <small id="hint"></small><small role="status" id="selection"></small></form></dialog>
    <dialog id="rename-dialog" aria-labelledby="rename-title">
      <div class="edit-head"><h3 id="rename-title">Rename custom group</h3><button id="rename-close">Close</button></div>
      <form id="rename-form" class="edit-foot">
        <label for="rename-from">Group</label>
        <select id="rename-from" required></select>
        <label for="rename-to">New name</label>
        <input type="text" id="rename-to" maxlength="80" autocomplete="off" required>
        <small id="rename-error" role="alert" hidden></small>
        <button class="primary" id="rename-save" type="submit">Save name</button>
      </form>
    </dialog>`;
  const $ = id => root.getElementById(id);
  const dialog = root.querySelector("dialog");
  const renameDialog = $("rename-dialog");
  // Outside the shadow root, Kite sees the panel host instead of the focused input.
  for (const editor of [dialog, renameDialog, $("find")]) {
    for (const type of ["keydown", "keypress", "keyup"]) {
      editor.addEventListener(type, event => event.stopPropagation());
    }
  }
  let items = [], currentGroups = [], signature = null, timer, editorSymbols = [];
  const selection = new Set();
  $("chart-type").onchange = drawChart;
  $("more-bars").onclick = () => {
    $("more-bars").setAttribute("aria-expanded",String($("more-bars").getAttribute("aria-expanded") !== "true"));
    drawChart();
  };
  function drawChart() {
    const view = $("chart-type").value;
    $("chart-title").textContent = view === "trend" ? "Sector history" :
      mode() === "sector" ? "By sector" : "By group";
    const more = $("more-bars");
    const expanded = more.getAttribute("aria-expanded") === "true";
    const count = currentGroups.filter(group=>Number.isFinite(group[view])).length;
    more.hidden = count <= 6;
    more.textContent = expanded ? "Show less" : "Show all " + count;
    holdingsCharts.render($("chart-body"),view,currentGroups,prefs,fallback(mode()),jumpToGroup,expanded);
  }
  let editMode;
  let dragging = null;
  let editorSectors = new Map();
  const mode = () => prefs.mode === "custom" ? "custom" : "sector";
  const fallback = m => m === "sector" ? "Unclassified" : "Ungrouped";
  const sort = () => ["symbol","value","pnl","net","day"].includes(prefs.sort) ? prefs.sort : "symbol";
  const direction = () => prefs.direction === -1 ? -1 : 1;
  const foldKey = (label, groupMode = mode()) => "fold/" + groupMode + "/" + label;
  const amount = value => value === null ? "—" : currency.format(value);
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function tone(n) { return n > 0 ? "pos" : n < 0 ? "neg" : ""; }
  function notice(message) {
    $("notice").textContent = message;
    $("notice").hidden = !message;
  }
  async function save(changes) {
    try {
      await chrome.storage.local.set(changes);
      Object.assign(prefs, changes);
      notice("");
      render();
      return true;
    } catch {
      notice("Chrome could not save this change. Refresh Kite and try again.");
      return false;
    }
  }
  function assignments(groupMode) {
    return Object.entries(prefs).filter(([key,value]) =>
      key.startsWith(groupMode + "/") && typeof value === "string" && value.length);
  }
  function holdingsTable(group) {
    const wrap = el("div", undefined, "scroll");
    const table = el("table");
    table.setAttribute("aria-label", group.label || fallback(mode()));
    const heading = table.createTHead().insertRow();
    const storageKey = model.sortKey(mode(),group.label);
    if (group.override) {
      const reset = el("button","Use default sort","link");
      reset.onclick = () => save({[storageKey]:null});
      table.createCaption().append(reset);
    }
    for (const [key,label] of columns) {
      const th = el("th");
      th.scope = "col";
      const active = key === group.rowKey;
      const next = active ? -group.rowDirection : key === "symbol" ? 1 : -1;
      const button = el("button",label,"column-sort");
      button.dataset.column = key;
      button.title = "Sort " + label + (next === 1 ? " ascending" : " descending");
      if (active) th.setAttribute("aria-sort",group.rowDirection === 1 ? "ascending" : "descending");
      button.onclick = () => save({[storageKey]:{key,direction:next}});
      th.append(button);
      heading.append(th);
      if (key === "symbol") {
        const actions = el("th","Actions");
        actions.scope = "col";
        heading.append(actions);
      }
    }
    const body = table.createTBody();
    for (const item of group.members) {
      const row = body.insertRow();
      for (const [key] of columns) {
        const cell = row.insertCell();
        cell.textContent = item[key] || "—";
        if (["pnl","net","day"].includes(key)) cell.className = tone(model.number(item[key]));
        if (key === "symbol") {
          if (mode() === "custom") {
            cell.draggable = true;
            cell.title = "Drag to another custom group";
            cell.ondragstart = event => {
              dragging = {symbol:item.symbol, from:group.label};
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("application/x-kite-holding", "move");
              $("ungroup-drop").hidden = currentGroups.some(g => !g.label);
            };
            cell.ondragend = finishDrag;
          }
          row.insertCell().append(actionButtons(item));
        }
      }
    }
    wrap.append(table);
    return wrap;
  }
  function actionButtons(item) {
    const bar = el("div",undefined,"row-actions");
    for (const [action,text] of [["Chart","Chart"],["Buy","B"],["Sell","S"]]) {
      const button = el("button",text);
      button.dataset.action = action;
      button.dataset.symbol = item.symbol;
      button.disabled = !kiteHoldingActions.available(item,action);
      const label = action + " · " + item.symbol;
      button.title = button.disabled ? label + " unavailable in Kite" : label;
      button.setAttribute("aria-label",label);
      button.onclick = async event => {
        if (!event.isTrusted) return;
        notice("");
        if (!await kiteHoldingActions.open(item,action)) {
          notice("Could not open " + action + " for " + item.symbol + ". Check its actions in Kite’s holdings table.");
        }
      };
      bar.append(button);
    }
    return bar;
  }
  function metric(label, formatted, color, estimated = false) {
    const box = el("span",undefined,"metric");
    const approximate = estimated && formatted !== "—";
    if (approximate) box.title = "Estimated using Kite’s displayed day-change percentage.";
    box.append(el("small",label),el("span",(approximate ? "≈ " : "") + formatted,color));
    return box;
  }
  const weight = n => (n*100).toFixed(1) + "%";
  function drawOverview() {
    $("overview").hidden = $("toggle-charts").hidden = !items.length;
    if (!items.length) return;
    const stats = model.overview(items);
    const approx = stats.estimated && stats.dayPnl !== null ? "≈ " : "";
    $("capital").textContent = amount(stats.value);
    $("cost").textContent = "Invested " + amount(stats.invested);
    $("overall").textContent = amount(stats.pnl);
    $("overall").className = tone(stats.pnl);
    $("return").textContent = stats.invested > 0 && stats.pnl !== null ?
      percent.format(stats.pnl / stats.invested) + " on cost" : "Return unavailable";
    $("daily").textContent = approx + amount(stats.dayPnl);
    $("daily").className = tone(stats.dayPnl);
    $("daily-rate").textContent = stats.dayPercent === null ? "Change unavailable" :
      approx + percent.format(stats.dayPercent / 100) + " today";
    $("daily").title = approx ? "Estimated from rounded day changes" : "";
    const {up,down,flat} = stats;
    $("breadth").replaceChildren();
    for (const [count,color] of [[up,"pos"],[flat,"flat"],[down,"neg"]]) {
      if (!count) continue;
      const segment = el("i",undefined,color);
      segment.style.flex = count;
      $("breadth").append(segment);
    }
    $("moves").textContent = up+flat+down ? up+" up · "+flat+" flat · "+down+" down" : "No daily moves available";
    const omitted = stats.missing + stats.count - up - flat - down;
    $("coverage").hidden = !omitted;
    $("coverage").textContent = "Some figures are unavailable. Concentration uses priced positions. Breadth counts positions with a known daily move.";
    $("analytics").hidden = !!prefs.hideCharts;
    $("toggle-charts").textContent = prefs.hideCharts ? "Show charts" : "Hide charts";
    $("toggle-charts").setAttribute("aria-expanded",String(!prefs.hideCharts));
    if (prefs.hideCharts) return;
    drawChart();
    $("scope").textContent = stats.count + (stats.count === 1 ? " position" : " positions");
    $("effective").textContent = stats.count ? stats.effective.toFixed(1) + " of " + stats.count : "—";
    $("share").textContent = stats.count ? weight(stats.share) : "—";
    $("top-label").textContent = stats.count ? "Top " + stats.top.length : "No prices";
    const stops = [];
    let start = 0;
    const leaders = $("leaders");
    stats.top.forEach((p,i)=>{
      const end = start + 100*p.weight;
      const color = "var(--slice" + i + ")";
      stops.push(color+" "+start+"% "+end+"%");
      start = end;
      let button = leaders.children[i];
      if (!button) {
        button = el("button");
        button.append(el("i"),el("span"),el("strong"));
        button.firstChild.style.background = color;
        leaders.append(button);
      }
      button.children[1].textContent = p.symbol;
      button.lastChild.textContent = weight(p.weight);
      button.title = "Show " + p.symbol + " · " + amount(p.value);
      button.onclick = () => {
        const group = currentGroups.find(g=>g.members.some(row=>row.symbol === p.symbol));
        if (group) jumpToGroup(group.label,p.symbol);
      };
    });
    while (leaders.children.length > stats.top.length) leaders.lastChild.remove();
    stops.push("var(--track) "+start+"% 100%");
    $("ring").style.background = stats.count ? "conic-gradient("+stops.join(",")+")" : "var(--track)";
  }
  async function jumpToGroup(label,symbol) {
    $("find").value = "";
    if (prefs[foldKey(label)]) {
      if (!await save({[foldKey(label)]:false})) return;
    } else render();
    const group = [...$("groups").children].find(d=>d.dataset.label === label);
    if (!group) return;
    const target = symbol && [...group.querySelectorAll("tbody tr")].find(tr=>tr.cells[0].textContent === symbol);
    const node = target || group.querySelector("summary");
    if (target) target.tabIndex = -1;
    node.focus({preventScroll:true});
    node.scrollIntoView({block:"center",inline:"nearest"});
  }
  function matchingGroups() {
    const term = $("find").value.trim().toLowerCase();
    return currentGroups.filter(group=>!term || (group.label || fallback(mode())).toLowerCase().includes(term) ||
      group.members.some(row=>row.symbol.toLowerCase().includes(term)));
  }
  function render() {
    if (dragging) return; // Keep the source cell mounted as Kite refreshes prices.
    const m = mode(), key = sort();
    currentGroups = model.groups(items,m,key,direction(),prefs);
    drawOverview();
    const groups = $("groups");
    const previous = root.activeElement;
    const focused = previous?.closest("details")?.dataset.label;
    const offsets = new Map(Array.from(groups.querySelectorAll(".scroll"), scroll =>
      [scroll.closest("details").dataset.label, scroll.scrollLeft]));
    const fragment = document.createDocumentFragment();
    $("counts").textContent = items.length + (items.length === 1 ? " holding" : " holdings") + " in view · " +
      currentGroups.length + (currentGroups.length === 1 ? " group" : " groups");
    $("sector").setAttribute("aria-pressed",String(m === "sector"));
    $("custom").setAttribute("aria-pressed",String(m === "custom"));
    $("manage").textContent = m === "sector" ? "Edit sectors" : "Manage groups";
    $("manage").disabled = !items.length;
    $("rename").hidden = m !== "custom" || !assignments("custom").length;
    $("sort").value = key;
    const order = direction() === 1 ? "Ascending" : "Descending";
    $("direction").textContent = direction() === 1 ? "↑" : "↓";
    $("direction").title = order + " · Reverse sort";
    $("direction").setAttribute("aria-label", $("direction").title);
    const visible = matchingGroups();
    const allOpen = visible.every(group => !prefs[foldKey(group.label)]);
    $("bulk").textContent = allOpen ? "Collapse all" : "Expand all";
    $("bulk").parentElement.hidden = !visible.length;
    let restoreFocus;
    for (const group of visible) {
      const details = el("details"), summary = el("summary");
      details.dataset.label = group.label;
      details.open = !prefs[foldKey(group.label)];
      const name = el("span",undefined,"name");
      name.append(el("span",group.label || fallback(m)),el("span",group.members.length,"count"));
      if (m === "custom") {
        enableDrop(details,group.label);
        if (group.label) {
          const actions = el("span",undefined,"group-actions");
          for (const action of ["Rename","Delete"]) {
            const button = el("button",action);
            button.dataset.groupAction = action;
            button.setAttribute("aria-label",action + " " + group.label);
            button.onclick = event => {
              event.preventDefault();
              event.stopPropagation();
              if (action === "Rename") openRename(group.label);
              else deleteGroup(group.label);
            };
            actions.append(button);
          }
          name.append(actions);
        }
      }
      const metrics = el("span",undefined,"group-metrics");
      metrics.append(metric("Current value",amount(group.value)),
        metric("Total P&L",amount(group.pnl),tone(group.pnl)),
        metric("Day’s change",group.dayPercent === null ? "—" : percent.format(group.dayPercent / 100),tone(group.dayPercent),group.estimated),
        metric("Day’s P&L",amount(group.dayPnl),tone(group.dayPnl),group.estimated));
      summary.append(el("span",undefined,"chev"),name,metrics);
      details.append(summary);
      if (details.open) details.append(holdingsTable(group));
      summary.addEventListener("click", event => {
        event.preventDefault();
        save({[foldKey(group.label)]:details.open});
      });
      if (focused === group.label) {
        restoreFocus = Array.from(details.querySelectorAll("button")).find(button =>
          (previous.dataset.groupAction && button.dataset.groupAction === previous.dataset.groupAction) ||
          (previous.dataset.column && button.dataset.column === previous.dataset.column) ||
          (previous.dataset.action && button.dataset.action === previous.dataset.action &&
            button.dataset.symbol === previous.dataset.symbol)) || summary;
      }
      fragment.append(details);
    }
    if (!items.length) fragment.append(el("p","No visible holding rows. Check Kite’s holdings list or filters.","empty"));
    else if (!visible.length) fragment.append(el("p","No matching groups or stocks.","empty"));
    groups.replaceChildren(fragment);
    for (const scroll of groups.querySelectorAll(".scroll")) {
      scroll.scrollLeft = offsets.get(scroll.closest("details").dataset.label) || 0;
    }
    restoreFocus?.focus({preventScroll:true});
  }
  $("toggle-charts").onclick = () => save({hideCharts:!prefs.hideCharts});
  $("find").oninput = render;
  $("find").onkeydown = event => {
    if (event.key !== "Enter") return;
    const term = $("find").value.trim().toLowerCase();
    if (!term) return;
    const matches = matchingGroups();
    const group = matches.find(g=>g.members.some(row=>row.symbol.toLowerCase() === term)) || matches[0];
    if (!group) return;
    const row = group.members.find(r=>r.symbol.toLowerCase() === term) ||
      group.members.find(r=>r.symbol.toLowerCase().includes(term));
    jumpToGroup(group.label,row?.symbol);
  };
  for (const value of ["sector","custom"]) $(value).onclick = () => save({mode:value});
  $("sort").onchange = () => save({sort:$("sort").value, direction:$("sort").value === "symbol" ? 1 : -1});
  $("direction").onclick = () => save({direction:-direction()});
  $("bulk").onclick = () => {
    const visible = matchingGroups();
    const collapse = visible.every(group => !prefs[foldKey(group.label)]);
    save(Object.fromEntries(visible.map(group => [foldKey(group.label),collapse])));
  };

  function matches() {
    const term = $("search").value.toLowerCase().trim();
    return editorSymbols.filter(symbol => symbol.toLowerCase().includes(term) ||
      (model.tag(editMode,symbol,prefs,editorSectors.get(symbol)) || fallback(editMode)).toLowerCase().includes(term));
  }
  function selectionStatus() {
    const visible = matches();
    const checked = visible.filter(symbol => selection.has(symbol)).length;
    $("all").disabled = !visible.length;
    $("all").checked = checked > 0 && checked === visible.length;
    $("all").indeterminate = checked > 0 && checked < visible.length;
    $("selection").textContent = selection.size + " selected";
    $("apply").disabled = !selection.size;
  }
  function showList() {
    const list = $("list");
    list.replaceChildren();
    for (const symbol of matches()) {
      const label = el("label",undefined,"pick"), box = el("input");
      box.type = "checkbox";
      box.checked = selection.has(symbol);
      box.onchange = () => {
        if (box.checked) selection.add(symbol); else selection.delete(symbol);
        selectionStatus();
      };
      label.append(box,el("span",symbol),el("small",model.tag(editMode,symbol,prefs,editorSectors.get(symbol)) || fallback(editMode)));
      list.append(label);
    }
    if (!list.childElementCount) list.append(el("p","No matching holdings.","empty"));
    selectionStatus();
  }
  $("manage").onclick = () => {
    editMode = mode();
    editorSectors = new Map(items.map(item => [item.symbol, item.sector]));
    editorSymbols = [...editorSectors.keys()].sort(model.collator.compare);
    selection.clear();
    $("edit-title").textContent = editMode === "sector" ? "Edit sectors" : "Manage custom groups";
    $("search").value = $("label").value = "";
    $("label-title").textContent = editMode === "sector" ? "Sector for selected holdings" : "Group for selected holdings";
    $("label").placeholder = editMode === "sector" ? "Choose or enter a sector" : "Choose or enter a group name";
    $("hint").textContent = editMode === "sector" ? "Apply an empty name to restore automatic classification." :
      "Apply an empty name to move the selection to Ungrouped.";
    const labels = new Set(editMode === "sector" ? [...Object.values(kiteSectors), "Mutual funds"] : []);
    for (const [,value] of assignments(editMode)) labels.add(value);
    $("labels").replaceChildren(...[...labels].sort(model.collator.compare).map(label => new Option(label,label)));
    showList();
    dialog.showModal();
    $("search").focus();
  };
  $("close").onclick = () => dialog.close();
  $("search").oninput = showList;
  $("all").onchange = () => {
    for (const symbol of matches()) {
      if ($("all").checked) selection.add(symbol); else selection.delete(symbol);
    }
    showList();
  };
  dialog.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    if (!selection.size) return;
    const label = $("label").value.trim();
    const changes = Object.fromEntries([...selection].map(symbol => [editMode + "/" + model.symbolKey(symbol),label]));
    if (await save(changes)) dialog.close();
    else $("selection").textContent = $("notice").textContent;
  };

  function renameError(message = "") {
    $("rename-error").textContent = message;
    $("rename-error").hidden = !message;
  }
  $("rename").onclick = () => openRename();
  function openRename(label) {
    const names = [...new Set(assignments("custom").map(([,name]) => name))].sort(model.collator.compare);
    if (!names.length) return;
    $("rename-from").replaceChildren(...names.map(name => new Option(name,name)));
    if (label) $("rename-from").value = label;
    $("rename-to").value = $("rename-from").value;
    renameError();
    renameDialog.showModal();
    if (label) $("rename-to").select();
    else $("rename-from").focus();
  }
  function deleteGroup(label) {
    if (!window.confirm('Delete “' + label + '” and move all its holdings to Ungrouped?')) return;
    const changes = Object.fromEntries(assignments("custom").filter(([,name]) => name === label).map(([key]) => [key,""]));
    changes[foldKey(label,"custom")] = null;
    changes[model.sortKey("custom",label)] = null;
    save(changes);
  }
  function finishDrag() {
    if (!dragging) return;
    dragging = null;
    $("ungroup-drop").hidden = true;
    $("ungroup-drop").classList.remove("drop-active");
    render();
  }
  function enableDrop(target,label) {
    target.ondragover = event => {
      if (!dragging || dragging.from === label) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      target.classList.add("drop-active");
    };
    target.ondragleave = event => {
      if (!target.contains(event.relatedTarget)) target.classList.remove("drop-active");
    };
    target.ondrop = event => {
      if (!dragging || dragging.from === label) return;
      event.preventDefault();
      const key = "custom/" + model.symbolKey(dragging.symbol);
      const from = dragging.from;
      finishDrag();
      if (mode() === "custom" && (prefs[key] || "") === from &&
          (!label || assignments("custom").some(([,name]) => name === label))) save({[key]:label});
    };
  }
  enableDrop($("ungroup-drop"),"");
  $("rename-close").onclick = () => renameDialog.close();
  $("rename-from").onchange = () => {
    $("rename-to").value = $("rename-from").value;
    renameError();
  };
  $("rename-to").oninput = () => renameError();
  $("rename-form").onsubmit = async event => {
    event.preventDefault();
    if ($("rename-save").disabled) return;
    const from = $("rename-from").value;
    const to = $("rename-to").value.trim();
    if (!to) { renameError("Enter a group name."); return; }
    if (from === to) { renameDialog.close(); return; }
    const assigned = assignments("custom");
    if (assigned.some(([,name]) => name !== from && name.toLowerCase() === to.toLowerCase()) ||
        to.toLowerCase() === fallback("custom").toLowerCase()) {
      renameError("That name is already in use. Choose a different name.");
      return;
    }
    const changes = Object.fromEntries(assigned.filter(([,name]) => name === from).map(([key]) => [key,to]));
    if (!Object.keys(changes).length) {
      renameError("This group is no longer available. Close and reopen Rename group.");
      return;
    }
    const oldFold = foldKey(from,"custom"), newFold = foldKey(to,"custom");
    const oldSort = model.sortKey("custom",from), newSort = model.sortKey("custom",to);
    Object.assign(changes, {[newFold]:Boolean(prefs[oldFold]),[newSort]:prefs[oldSort] ?? null,
      [oldFold]:null,[oldSort]:null});
    $("rename-save").disabled = true;
    const saved = await save(changes);
    $("rename-save").disabled = false;
    if (saved) renameDialog.close();
    else renameError($("notice").textContent);
  };

  const groupedHash = "#grouped-holdings";
  let nativeView = null;
  function navigation(active) {
    const nav = document.querySelector(".app-nav, nav[aria-label=Main]");
    const holdingsLink = nav?.querySelector('a[href^="/holdings"]:not(.kho-nav)') ||
      Array.from(nav?.querySelectorAll("a") || []).find(a=>a.textContent.trim() === "Holdings");
    const sibling = holdingsLink?.closest("li") || holdingsLink;
    const parent = sibling?.parentElement || document.querySelector(".header .current-nav")?.parentElement;
    if (!parent) return;
    let link = parent.querySelector("a.kho-nav");
    if (!link) {
      link = el("a","Grouped holdings","kho-nav");
      link.href = "/holdings/equity" + groupedHash;
      const entry = sibling?.matches("li") ? el("li") : link;
      if (entry !== link) entry.append(link);
      if (sibling) sibling.after(entry);
      else parent.append(entry);
    }
    if (active) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  function scan() {
    if (document.hidden) return;
    const onHoldings = /^\/holdings(?:\/|$)/.test(location.pathname);
    const active = onHoldings && location.hash === groupedHash;
    navigation(active);
    const source = onHoldings && model.source();
    const anchor = source?.table?.closest(".holdings-table") || source?.table;
    const container = anchor
      ? anchor.closest(".holdings") || anchor.closest("main") || anchor.parentElement
      : onHoldings && document.querySelector(".holdings");
    if (nativeView && (!active || nativeView !== container)) {
      nativeView.classList.remove("kho-source");
      nativeView.inert = false;
      nativeView = null;
    }
    const next = source ? model.rows(source) : [];
    holdingNotes.sync(active ? [] : next,prefs);
    if (location.pathname === "/holdings/equity" && next.length &&
        !anchor?.querySelector("input")?.value && !source.table.querySelector("tbody tr[hidden]") &&
        !Array.from(source.table.tBodies).some(body=>Array.from(body.rows).some(row=>!row.getClientRects().length))) {
      if (!Array.from(anchor.querySelectorAll("a")).some(a=>a.textContent.trim().startsWith("Show all holdings"))) {
        holdingsCharts.capture(next,prefs);
      }
    }
    if (!active || !container || (!anchor && !container.getClientRects().length)) {
      dragging = null;
      $("ungroup-drop").hidden = true;
      if (dialog.open) dialog.close();
      if (renameDialog.open) renameDialog.close();
      host.remove();
      items = [];
      signature = null;
      return;
    }
    if (!container.matches("main,body") && container.previousElementSibling !== host) {
      container.before(host);
    } else if (!host.isConnected) {
      container.prepend(host);
    }
    if (!container.contains(host) && !nativeView) {
      nativeView = container;
      nativeView.classList.add("kho-source");
      nativeView.inert = true;
    }
    host.toggleAttribute("data-dark", Boolean(host.closest('[data-theme="dark"], .theme-dark, .dark-theme, body.dark, html.dark')));
    const fingerprint = JSON.stringify(next);
    if (signature !== fingerprint || next.some((item,index) => item.sourceRow !== items[index]?.sourceRow ||
        item.symbolNode !== items[index]?.symbolNode)) {
      signature = fingerprint;
      items = next;
      render();
    }
  }
  async function start() {
    try {
      Object.assign(prefs, await chrome.storage.local.get(null));
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;
        for (const [key,{newValue}] of Object.entries(changes)) prefs[key] = newValue;
        if (host.isConnected) render();
      });
    } catch {
      notice("Chrome storage is unavailable. Refresh Kite to load your saved groups.");
    }
    scan();
    timer = setInterval(scan,1000);
  }
  window.addEventListener("pagehide",() => clearInterval(timer));
  window.addEventListener("pageshow",event => {
    if (event.persisted) { scan(); timer = setInterval(scan,1000); }
  });
  document.addEventListener("visibilitychange",scan);
  window.addEventListener("hashchange",scan);
  window.addEventListener("popstate",scan);
  start();
})();
