"use strict";

(() => {
  const prefix = "watchNote/";
  const saved = new Map();
  const controls = new WeakMap();
  let editing;
  let timer;

  function today() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  }

  function button(label, text) {
    const b = document.createElement("button");
    b.type = "button";
    b.title = label;
    b.setAttribute("aria-label", label);
    b.textContent = text;
    return b;
  }

  const host = document.createElement("div");
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `
    <style>
      dialog {width:min(320px,80vw);padding:20px;border:1px solid var(--color-border-default,#ccc);
        border-radius:6px;background:var(--color-bg-default,#fff);color:var(--color-text-default,#444);font:inherit}
      dialog::backdrop {background:#0006}
      h3 {font-size:1.1em;margin:0 0 14px} label {display:grid;gap:5px;margin-bottom:12px}
      textarea,input,button {font:inherit;color:inherit;background:inherit;border:1px solid var(--color-border-default,#aaa);padding:6px;border-radius:3px}
      textarea {resize:vertical} footer {display:flex;gap:8px;justify-content:flex-end} button {cursor:pointer}
      button[type=submit] {background:#387ed1;color:white} [role=alert]:empty {display:none}
    </style>
    <dialog aria-labelledby="stock"><form>
      <h3 id="stock"></h3><label>Note<textarea rows="3" maxlength="2000"></textarea></label>
      <label>Reminder date<input type="date"></label><p role="alert"></p>
      <footer><button type="button" id="done">Mark done</button><button type="button" id="cancel">Cancel</button>
      <button type="submit">Save</button></footer></form></dialog>`;
  const dialog = root.querySelector("dialog");
  const note = root.querySelector("textarea");
  const date = root.querySelector("input");
  const done = root.querySelector("#done");
  const error = root.querySelector("[role=alert]");

  function openNote(key, symbol) {
    if (!host.isConnected) document.body.append(host);
    editing = key;
    const record = saved.get(key) || {};
    root.querySelector("h3").textContent = symbol;
    note.value = record.text || "";
    date.value = record.date || "";
    done.hidden = !date.value;
    error.textContent = "";
    dialog.showModal();
    note.focus();
  }

  async function persist(key, value) {
    if (value) await chrome.storage.local.set({[key]:value});
    else await chrome.storage.local.remove(key);
  }
  root.querySelector("#cancel").onclick = () => dialog.close();
  root.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    const text = note.value.trim();
    try {
      await persist(editing, text || date.value ? {text,date:date.value} : null);
      dialog.close();
    } catch {
      error.textContent = "Could not save this note. Refresh Kite and try again.";
    }
  };
  done.onclick = () => { date.value = ""; root.querySelector("form").requestSubmit(); };
  for (const type of ["keydown","keyup","keypress"]) dialog.addEventListener(type,e=>e.stopPropagation());

  function attach(row, key, symbol) {
    const old = controls.get(row);
    if (old?.key === key && old.bar.parentNode === row) return old;
    old?.bar.remove();
    const bar = document.createElement("span");
    bar.className = "kho-watch-tools";
    const star = button("Star " + symbol,"☆");
    const edit = button("Note for " + symbol,"✎");
    for (const type of ["click","dblclick","mousedown","pointerdown","keydown","keypress","keyup"]) {
      bar.addEventListener(type,e=>e.stopPropagation());
    }
    star.onclick = async () => {
      star.disabled = true;
      try { await persist(key+"/star", saved.has(key+"/star") ? null : true); }
      catch { openNote(key,symbol); error.textContent = "Could not save the star. Refresh Kite and try again."; }
      finally { star.disabled = false; }
    };
    edit.onclick = () => openNote(key,symbol);
    bar.append(star,edit);
    // Reserve the leading column so Kite's hover toolbar stays inside the stock column.
    row.prepend(bar);
    const result = {key,bar,star,edit};
    controls.set(row,result);
    return result;
  }

  function scan() {
    if (document.hidden) return;
    const day = today();
    for (const watch of document.querySelectorAll(".marketwatch")) {
      const watchName = watch.querySelector(".watch-selector-trigger .watch-name")?.textContent.trim();
      if (!watchName) continue;
      for (const group of watch.querySelectorAll(".marketwatch-content .group-wrapper")) {
        const groupId = Array.from(group.classList).find(name=>name.startsWith("id-"));
        if (!groupId) continue;
        const groupKey = prefix + JSON.stringify([watchName,groupId]) + "/";
        const rows = group.querySelectorAll(".item-wrapper[data-id]");
        let count = 0;
        for (const row of rows) {
          const anchor = row.querySelector(".symbol-wrapper");
          const symbol = anchor?.querySelector(".symbol .name")?.textContent.trim();
          if (!symbol) continue;
          const key = groupKey + encodeURIComponent(row.dataset.id);
          const {star,edit} = attach(row,key,symbol);
          const record = saved.get(key);
          const starred = saved.has(key+"/star");
          const status = record?.date === day ? "Due today" : record?.date && record.date < day ? "Overdue" : "";
          if (status) count++;
          const glyph = starred ? "★" : "☆";
          if (star.textContent !== glyph) star.textContent = glyph;
          star.setAttribute("aria-pressed",String(starred));
          star.classList.toggle("kho-due",status === "Due today");
          const caption = status || "✎";
          if (edit.textContent !== caption) edit.textContent = caption;
          edit.classList.toggle("kho-marked",Boolean(record));
          edit.title = [status,record?.text,record?.date].filter(Boolean).join(" · ") || "Add a note";
          edit.setAttribute("aria-label", ["Note for "+symbol,status].filter(Boolean).join(", "));
        }
        if (!rows.length) {
          for (const [key,record] of saved) {
            if (key.startsWith(groupKey) && record?.date && record.date <= day) count++;
          }
        }
        const label = group.querySelector(".group-name");
        if (!label) continue;
        let badge = label.querySelector(".kho-watch-count");
        if (count) {
          if (!badge) { badge = document.createElement("small"); badge.className="kho-watch-count"; label.append(badge); }
          const text = count + " due";
          if (badge.textContent !== text) badge.textContent = text;
        } else badge?.remove();
      }
    }
  }

  async function start() {
    chrome.storage.onChanged.addListener((changes,area) => {
      if (area !== "local") return;
      for (const [key,change] of Object.entries(changes)) {
        if (!key.startsWith(prefix)) continue;
        if (change.newValue === undefined) saved.delete(key);
        else saved.set(key,change.newValue);
      }
      scan();
    });
    for (const [key,value] of Object.entries(await chrome.storage.local.get(null))) {
      if (key.startsWith(prefix)) saved.set(key,value);
    }
    scan();
    timer = setInterval(scan,1500);
  }
  window.addEventListener("pagehide",()=>clearInterval(timer));
  window.addEventListener("pageshow",e=>{if (e.persisted) {scan(); timer=setInterval(scan,1500);}});
  document.addEventListener("visibilitychange",scan);
  start();
})();
