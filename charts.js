"use strict";

const holdingsCharts = (() => {
  const palette = ["#387ed1","#d48616","#269478","#b9568b","#8565cf","#ae6344","#5893a9","#798037"];
  const dateFormat = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"});
  const money = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
  const pct = n => n.toFixed(2) + "%";
  const dayMs = 86400000;
  const ns = "http://www.w3.org/2000/svg";
  const hidden = new Set();
  let nextWrite = 0, lastFeed = "", writing = false, historyError = "";
  let renderedHistory = null;
  function accountPrefix() {
    const id = document.querySelector(".header .user-id")?.textContent.trim();
    return id ? "sectorHistory/" + encodeURIComponent(id) + "/" : "";
  }
  function today() { return dateFormat.format(new Date()); }
  function capture(items,prefs) {
    const prefix = accountPrefix();
    if (!prefix || writing || !items.length) return;
    const date = today();
    const feed = prefix + date;
    if (feed === lastFeed && Date.now() < nextWrite) return;
    const groups = holdingsModel.groups(items,"sector","symbol",1,prefs);
    const points = groups.filter(g=>Number.isFinite(g.dayPercent)).map(g=>[g.label || "Unclassified",g.dayPercent]);
    if (!points.length) return;
    nextWrite = Date.now()+60000;
    lastFeed = feed;
    const expired = Object.keys(prefs).filter(k=>k.startsWith(prefix) && Date.parse(k.slice(prefix.length)) < Date.parse(date)-89*dayMs);
    const key = prefix + date;
    if (!expired.length && JSON.stringify(points) === JSON.stringify(prefs[key])) return;
    writing = true;
    (async () => {
      try {
        await chrome.storage.local.set({[key]:points});
        if (expired.length) await chrome.storage.local.remove(expired);
        historyError = "";
      } catch { historyError = "Chrome could not save sector history."; }
      finally { writing = false; }
    })();
  }
  function element(tag,text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent=text;
    return node;
  }
  function svg(tag,attrs,text) {
    const node=document.createElementNS(ns,tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if (text !== undefined) node.textContent=text;
    return node;
  }
  function bars(box,groups,field,jump,expanded) {
    const allocation = field === "value";
    const known = groups.filter(g=>Number.isFinite(g[field])).sort((a,b)=>b[field]-a[field]);
    if (!known.length) { box.append(element("p","No values available for this view.")); return; }
    const total = known.reduce((n,g)=>n+g[field],0);
    const max = Math.max(...known.map(g=>Math.abs(g[field]))) || 1;
    if (known.length<groups.length) box.append(element("small","Only groups with available values are included."));
    // Keep both ends of a long daily ranking visible at the same time.
    const compact = !expanded && known.length > 6;
    const visible = !compact ? known : allocation ? known.slice(0,6) : [...known.slice(0,3),...known.slice(-3)];
    for (const [index,g] of visible.entries()) {
      const row=element("button"), track=element("div"), fill=element("i");
      row.dataset.label=g.label;
      row.title="Open "+(g.label || g.fallback);
      row.onclick=()=>jump(g.label);
      row.className="chart-row"; track.className=allocation?"chart-track":"chart-track signed";
      if (compact && !allocation && index===3) row.classList.add("rank-gap");
      const width=Math.abs(g[field])/max*(allocation?100:50);
      fill.style.width=width+"%";
      fill.style.left=(allocation?0:g[field]<0?50-width:50)+"%";
      fill.style.background=allocation?"var(--allocation)":g[field]<0?"var(--negative)":"var(--positive)";
      track.append(fill);
      let value=field==="dayPercent" ? pct(g.dayPercent) : money.format(g[field]);
      const number=element("span",(!allocation && g.estimated?"≈ ":"")+value);
      if (allocation && total>0) number.prepend(element("b",pct(100*g.value/total)));
      if (!allocation) number.className=g[field]>0?"pos":g[field]<0?"neg":"";
      row.append(element("span",g.label || g.fallback),track,number);
      box.append(row);
    }
  }
  function trend(box,prefs) {
    const prefix=accountPrefix();
    if (!prefix) { box.append(element("p","Sector history requires a visible Kite account ID.")); return; }
    const days=Object.keys(prefs).filter(k=>k.startsWith(prefix) && Array.isArray(prefs[k]) &&
      Date.parse(k.slice(prefix.length))>=Date.parse(today())-89*dayMs).sort().map(k=>({date:k.slice(prefix.length),values:new Map(prefs[k])}));
    box.append(element("small","Daily change in your sector holdings (%) · latest observation on each recorded date, India time."));
    if (historyError) box.append(element("p",historyError));
    if (!days.length) { box.append(element("p","History starts with an unfiltered Equity holdings view containing daily changes.")); return; }
    const names=[...new Set(days.flatMap(d=>[...d.values.keys()]))].sort();
    const legend=element("div"), plot=element("div");
    legend.className="chart-legend";
    function draw() {
      plot.replaceChildren();
      const visible=names.filter(n=>!hidden.has(n));
      if (!visible.length) { plot.append(element("p","Select a sector to plot.")); return; }
      const values=days.flatMap(d=>visible.map(n=>d.values.get(n)).filter(Number.isFinite));
      const low=Math.min(0,...values), high=Math.max(0,...values);
      const bottom=low===high?-1:low, top=low===high?1:high;
      const first=Date.parse(days[0].date), last=Date.parse(days.at(-1).date);
      const x=d=>first===last?354:56+596*(Date.parse(d)-first)/(last-first);
      const y=v=>150-130*(v-bottom)/(top-bottom);
      const graph=svg("svg",{viewBox:"0 0 710 180",role:"img","aria-label":"Overlaid sector daily percentage changes"});
      for (const v of new Set([bottom,0,top])) {
        graph.append(svg("line",{x1:56,x2:652,y1:y(v),y2:y(v),stroke:"var(--line)"}),
          svg("text",{x:50,y:y(v)+4,"text-anchor":"end"},pct(v)));
      }
      for (const date of new Set([days[0].date,days.at(-1).date])) graph.append(svg("text",{x:x(date),y:173,"text-anchor":"middle"},date));
      names.forEach((name,i)=>{
        if (hidden.has(name)) return;
        const color=palette[i%palette.length];
        let prev;
        for (const day of days) {
          const value=day.values.get(name);
          if (!Number.isFinite(value)) {prev=null;continue;}
          const point={x:x(day.date),y:y(value)};
          if (prev) graph.append(svg("line",{x1:prev.x,y1:prev.y,x2:point.x,y2:point.y,stroke:color,"stroke-width":2,
            "stroke-dasharray":Date.parse(day.date)-Date.parse(prev.date)>dayMs?"4 4":"none"}));
          const dot=svg("circle",{cx:point.x,cy:point.y,r:3.5,fill:color});
          dot.append(svg("title",{},name+" · "+day.date+" · "+pct(value))); graph.append(dot);
          prev={...point,date:day.date};
        }
      });
      plot.append(graph);
    }
    names.forEach((name,i)=>{
      const label=element("label"), check=element("input");
      check.type="checkbox";check.checked=!hidden.has(name);check.style.accentColor=palette[i%palette.length];
      check.onchange=()=>{if(check.checked)hidden.delete(name);else hidden.add(name);draw();};
      label.append(check,document.createTextNode(name));legend.append(label);
    });
    box.append(legend,plot);
    draw();
    if (days.length===1) box.append(element("small","One date recorded. Overlaid lines appear as more dates are saved."));
  }
  function render(box,view,groups,prefs,fallback,jump,expanded) {
    // Price ticks re-render the holdings table. Keep focused legend controls in place.
    if (view==="trend") {
      const prefix = accountPrefix();
      const records = prefix ? Object.entries(prefs).filter(([key])=>key.startsWith(prefix)) : [];
      const signature = JSON.stringify([prefix,today(),records,historyError]);
      if (signature===renderedHistory) return;
      renderedHistory=signature;
    } else renderedHistory=null;
    const focused=box.querySelector(".chart-row:focus")?.dataset.label;
    box.replaceChildren();
    if (view==="trend") trend(box,prefs);
    else {
      bars(box,groups.map(g=>({...g,fallback})),view,jump,expanded);
      if (focused!==undefined) [...box.children].find(node=>node.dataset.label===focused)?.focus({preventScroll:true});
    }
  }
  return {capture,render};
})();
