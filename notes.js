"use strict";

const holdingNotes = (() => {
  let expanded = null;
  const mounted = new Map();
  const defaultRange = 1;
  const indiaDate = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"});

  function close(restoreFocus=false) {
    if (!expanded) return;
    const {row,entry} = expanded;
    row.remove();
    entry.button.setAttribute("aria-expanded","false");
    expanded = null;
    if (restoreFocus) entry.button.focus();
  }

  function open(entry, prefs) {
    const same = expanded?.entry === entry;
    close();
    if (same) return;
    const record = prefs[entry.key] || {};
    const row = document.createElement("tr");
    row.className = "kho-note-detail";
    const cell = row.insertCell();
    cell.colSpan = entry.row.cells.length;
    const host = document.createElement("div");
    const root = host.attachShadow({mode:"open"});
    root.innerHTML = `
      <style>
        form{display:flex;align-items:end;flex-wrap:wrap;gap:10px;padding:10px 16px;text-align:left;
          background:var(--color-bg-1,#f8f8f8);color:var(--color-text-default,#444);font:inherit}
        label{display:grid;gap:4px;font-size:12px} label:first-child{flex:1 1 200px}
        textarea,input,button{font:inherit;color:inherit;background:var(--color-bg-default,#fff);
          border:1px solid var(--color-border-default,#ccc);border-radius:3px;padding:5px 7px}
        textarea{resize:vertical;min-width:0} input{width:90px} input[type=date]{width:auto} button{cursor:pointer}
        [type=submit]{background:#387ed1;color:white} [role=alert]:empty{display:none}
      </style>
      <form><label>Holding note<textarea rows="2" maxlength="4000"></textarea></label>
        <label>Price level (₹)<input name="level" type="number" min="0" step="any" placeholder="Optional"></label>
        <label>Within (±%)<input name="range" type="number" min="0" max="100" step="any"></label>
        <label>Reminder date (IST)<input name="reminder" type="date"></label>
        <button type="submit">Save</button><button type="button">Cancel</button><span role="alert"></span>
      </form>`;
    const form=root.querySelector("form"), note=form.querySelector("textarea");
    const level=form.elements.level, range=form.elements.range, submit=form.querySelector("[type=submit]");
    note.value=record.text || "";
    level.value=record.level ?? "";
    range.value=record.range ?? defaultRange;
    form.elements.reminder.value=record.date || "";
    cell.append(host);
    entry.row.after(row);
    expanded={entry,row};
    entry.button.setAttribute("aria-expanded","true");
    note.focus();
    for (const type of ["keydown","keyup","keypress","click","pointerdown"]) {
      row.addEventListener(type,event=>{
        event.stopPropagation();
        if (type==="keydown" && event.key==="Escape") {event.preventDefault();close(true);}
      });
    }
    form.querySelector("[type=button]").onclick=()=>close(true);
    level.oninput=()=>level.setCustomValidity("");
    form.onsubmit=async event=>{
      event.preventDefault();
      if (submit.disabled || expanded?.row!==row) return;
      const target=level.value==="" ? null : level.valueAsNumber;
      if (target!==null && !(target>0)) {
        level.setCustomValidity("Enter a price level greater than zero.");level.reportValidity();return;
      }
      const record={text:note.value.trim(),level:target,range:range.value===""?defaultRange:range.valueAsNumber,date:form.elements.reminder.value};
      submit.disabled=true;
      try {
        if (record.text || target!==null || record.date) await chrome.storage.local.set({[entry.key]:record});
        else await chrome.storage.local.remove(entry.key);
        if (expanded?.row===row) close(true);
      } catch {
        root.querySelector("[role=alert]").textContent="Could not save. Refresh Kite and try again.";
      } finally {submit.disabled=false;}
    };
  }

  function release(entry) {
    if (expanded?.entry===entry) close();
    entry.button.remove();
    entry.row.classList.remove("kho-holding-alert");
    mounted.delete(entry.row);
  }

  function sync(items,prefs) {
    const account=document.querySelector(".header .user-id")?.textContent.trim();
    const seen=new Set();
    const today=indiaDate.format(new Date());
    if (account) for (const item of items) {
      const row=item.sourceRow, cell=item.symbolNode?.closest("td");
      if (!cell) continue;
      const key="holdingNote/"+JSON.stringify([account,item.uid || holdingsModel.symbolKey(item.symbol)]);
      let entry=mounted.get(row);
      if (entry && entry.key!==key) {release(entry);entry=null;}
      if (!entry) {
        const button=document.createElement("button");
        button.type="button";button.className="kho-note-toggle";button.setAttribute("aria-expanded","false");
        button.setAttribute("aria-label","Note and reminders for "+item.symbol);
        entry={key,row,button};
        button.onclick=event=>{event.preventDefault();event.stopPropagation();open(entry,prefs);};
        for (const type of ["keydown","keyup","keypress","pointerdown","dblclick"]) button.addEventListener(type,e=>e.stopPropagation());
        cell.prepend(button);
        mounted.set(row,entry);
      }
      if (entry.button.parentNode!==cell) cell.prepend(entry.button);
      if (expanded && expanded.entry.key===key && !expanded.entry.row.isConnected) {
        expanded.entry=entry;
        entry.button.setAttribute("aria-expanded","true");
      }
      seen.add(row);
      const record=prefs[key];
      const price=holdingsModel.number(item.ltp);
      const level=record?.level, range=record?.range ?? defaultRange;
      const near=price>0 && level>0 && Math.abs(price-level)<=level*range/100+Number.EPSILON*Math.max(price,level);
      const due=record?.date===today;
      row.classList.toggle("kho-holding-alert",near || due);
      entry.button.classList.toggle("kho-has-note",Boolean(record));
      const reasons=[];
      if (due) reasons.push("Reminder due today (IST)");
      if (near) reasons.push("Near saved price level ₹"+level+" (±"+range+"%)");
      entry.button.title=reasons.join(" · ") || "Holding note and reminders";
      if (expanded?.entry===entry && row.nextElementSibling!==expanded.row) {
        if (row.parentNode.moveBefore && expanded.row.isConnected) row.parentNode.moveBefore(expanded.row,row.nextSibling);
        else row.after(expanded.row);
      }
    }
    for (const entry of mounted.values()) if (!seen.has(entry.row)) release(entry);
  }
  return {sync};
})();
