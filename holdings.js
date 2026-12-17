"use strict";

const holdingsModel = (() => {
  const fields = {
    symbol: ["instrument", "symbol", "tradingsymbol"],
    qty: ["qty", "quantity"], avg: ["avgcost", "averagecost", "avgprice"],
    ltp: ["ltp", "lastprice"], invested: ["invested", "investedvalue"],
    value: ["curval", "currval", "currentvalue", "curvalue"],
    pnl: ["pl", "pnl", "profitloss"], net: ["netchg", "netchange"],
    day: ["daychg", "daychange"]
  };
  const classes = {symbol:"instrument", qty:"quantity", avg:"average-price",
    ltp:"last-price", invested:"invested", value:"current-value",
    pnl:"pnl", net:"net-change", day:"day-change"};
  const collator = new Intl.Collator("en-IN", {numeric:true, sensitivity:"base"});
  const normal = text => text.toLowerCase().replace(/[^a-z]/g, "");
  const clean = node => (node?.innerText ?? node?.textContent ?? "").trim().replace(/\s+/g, " ");

  function indexes(table) {
    const header = table.tHead?.rows[table.tHead.rows.length - 1] || table.querySelector("tr:has(th)");
    const cells = Array.from(header?.cells || []);
    return Object.fromEntries(Object.entries(fields).map(([key, names]) =>
      [key, cells.findIndex(cell => cell.classList.contains(classes[key]) || names.includes(normal(clean(cell))))]));
  }

  function source() {
    for (const table of document.querySelectorAll(".holdings-table table, table.holdings-table, table[aria-label='Holdings'], table")) {
      if (!table.getClientRects().length) continue;
      const index = indexes(table);
      if (index.symbol >= 0 && index.qty >= 0 && (index.value >= 0 || index.pnl >= 0)) return {table, index};
      if (table.closest(".holdings-table") && table.querySelector("td.instrument")) return {table, index};
    }
    return null;
  }

  function rows({table, index}) {
    const result = [];
    for (const body of table.tBodies) {
      for (const tr of body.rows) {
        if (!tr.getClientRects().length || tr.cells.length < 3 || tr.querySelector("th")) continue;
        const row = {};
        for (const [key, css] of Object.entries(classes)) {
          const cell = tr.querySelector("td." + css) || tr.cells[index[key]];
          if (key === "symbol") {
            const instrument = cell?.querySelector("a.initial, .tradingsymbol, .trading-symbol");
            row.symbol = clean(instrument || cell);
            const isin = tr.dataset.isin || cell?.dataset.isin || tr.dataset.uid || "";
            row.isFund = Boolean(instrument?.getAttribute("aria-label")?.startsWith("View fund overview for "));
            row.sector = row.isFund ? "Mutual funds" : automatic(row.symbol, isin);
            row.uid = tr.dataset.uid || "";
            Object.defineProperties(row, {sourceRow:{value:tr}, symbolNode:{value:instrument || cell}});
          } else {
            row[key] = clean(cell);
            // Kite can render sold positions' value and invested amount as N/A. Use the whole quantity cell:
            // a zero settled quantity can still have T1, pledged or MTF shares.
            if ((key === "value" || key === "invested") && row[key] === "N/A" && number(row.qty) === 0) row[key] = "0.00";
            if (key === "day") Object.assign(row, dailyMove(cell, row));
            if (key === "qty") {
              const main = Array.from(cell?.childNodes || []).filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.textContent).join("").trim();
              row.quantity = number(main) ?? number(row.qty);
            }
          }
        }
        if (row.symbol && !/^total(s)?$/i.test(row.symbol)) result.push(row);
      }
    }
    return result;
  }

  function number(text) {
    let value = (text || "").replace(/[₹,%\s]/g, "").replace(/−/g, "-");
    if (/^\([\d.]+\)$/.test(value)) value = "-" + value.slice(1,-1);
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : null;
  }
  function dailyMove(cell, row) {
    const value = number(row.value);
    const unavailable = {dayPnl:null, estimated:false};
    if (value === null) return unavailable;
    // Kite's day-change tooltip contains the holding's rupee move followed by its percentage.
    const tip = cell?.querySelector("[data-tooltip-content], [data-balloon], [title]") || cell;
    const tooltip = tip?.getAttribute("data-tooltip-content") || tip?.getAttribute("data-balloon") || tip?.title || "";
    const parts = tooltip.match(/^(.+?)\s*\([+-−]?[\d,.]+\s*%\)\s*$/);
    const reported = parts && number(parts[1]);
    if (reported != null) return {dayPnl:reported, estimated:false};
    if (value === 0 && number(row.qty) === 0) return {dayPnl:0, estimated:false};
    const rate = row.day.includes("%") ? number(row.day) : null;
    if (rate === null || rate <= -100) return unavailable;
    return {dayPnl:value * rate / (100 + rate), estimated:true};
  }
  function sum(items, field) {
    const values = items.map(item => number(item[field]));
    return values.includes(null) ? null : values.reduce((total, n) => total + n, 0);
  }
  function symbolKey(symbol) {
    return symbol.trim().toUpperCase();
  }
  function automatic(symbol, isin = "") {
    const lookup = key => Object.hasOwn(kiteSectors, key) ? kiteSectors[key] : "";
    if (isin && lookup(isin.toUpperCase())) return lookup(isin.toUpperCase());
    let key = symbolKey(symbol).replace(/[\u200B-\u200D\uFEFF]/g, "");
    const exchange = key.match(/^(NSE|BSE)\s*:\s*/);
    if (exchange) key = key.slice(exchange[0].length);
    const badge = key.match(/\s+\(?(NSE|BSE)\)?$/);
    if (badge) key = key.slice(0, -badge[0].length);
    const market = exchange?.[1] || badge?.[1];
    const match = name => (market && lookup(market + ":" + name)) || lookup(name);
    return match(key) || match(key.replace(/-(EQ|BE|BZ|SM|ST|RR|IV|GB)$/, ""));
  }
  function tag(mode, symbol, prefs, sector) {
    return prefs[mode + "/" + symbolKey(symbol)] || (mode === "sector" ? sector : "");
  }
  function compare(a, b, direction) {
    if (a === null || b === null) return Number(a === null) - Number(b === null);
    return (a - b) * direction;
  }
  const sortKey = (mode, label) => "rowSort/" + mode + "/" + label;
  const numericValue = (row, key) => key === "qty" ? row.quantity : number(row[key]);
  function totals(members) {
    const value = sum(members,"value");
    const dayPnl = members.some(item => item.dayPnl == null) ? null :
      members.reduce((total,item) => total + item.dayPnl,0);
    const previous = value !== null && dayPnl !== null ? value - dayPnl : null;
    const dayPercent = previous > 0 ? 100 * dayPnl / previous : null;
    return {value, pnl:sum(members,"pnl"), dayPnl, dayPercent, estimated:members.some(item => item.estimated)};
  }
  function overview(items) {
    const positions = new Map();
    let missing = 0;
    for (const row of items) {
      const value = number(row.value);
      if (value === null) missing++;
      if (!(value > 0)) continue;
      const key = symbolKey(row.symbol);
      const position = positions.get(key) || {symbol:row.symbol,value:0,move:0};
      position.value += value;
      position.move = position.move === null || row.dayPnl == null ? null : position.move + row.dayPnl;
      positions.set(key,position);
    }
    const ranked = [...positions.values()].sort((a,b)=>b.value-a.value || collator.compare(a.symbol,b.symbol));
    const capital = ranked.reduce((n,p)=>n+p.value,0);
    let squares = 0, up = 0, down = 0, flat = 0;
    for (const p of ranked) {
      p.weight = p.value / capital;
      squares += p.weight ** 2;
      if (p.move > 0) up++;
      else if (p.move < 0) down++;
      else if (p.move === 0) flat++;
    }
    const top = ranked.slice(0,5);
    return {...totals(items), invested:sum(items,"invested"), missing, up, down, flat,
      count:ranked.length, effective:squares ? 1/squares : null, top,
      share:top.reduce((n,p)=>n+p.weight,0)};
  }
  function groups(items, mode, sort, direction, prefs) {
    const grouped = new Map();
    for (const item of items) {
      const label = tag(mode, item.symbol, prefs, item.sector);
      if (!grouped.has(label)) grouped.set(label, []);
      grouped.get(label).push(item);
    }
    const sorted = Array.from(grouped, ([label, members]) => {
      const saved = prefs[sortKey(mode,label)];
      const override = saved && Object.hasOwn(fields, saved.key) && [1,-1].includes(saved.direction);
      const rowKey = override ? saved.key : sort;
      const rowDirection = override ? saved.direction : direction;
      members.sort((a,b) => {
        const byName = collator.compare(a.symbol,b.symbol);
        return rowKey === "symbol" ? byName * rowDirection :
          compare(numericValue(a,rowKey), numericValue(b,rowKey), rowDirection) || byName;
      });
      return {label, members, rowKey, rowDirection, override, ...totals(members)};
    });
    return sorted.sort((a,b) => {
      if (!a.label || !b.label) return Number(!a.label) - Number(!b.label);
      const byName = collator.compare(a.label,b.label);
      return ["value","pnl"].includes(sort) ? compare(a[sort], b[sort], direction) || byName :
        byName * (sort === "symbol" ? direction : 1);
    });
  }
  return {source, rows, groups, overview, tag, automatic, number, sortKey, symbolKey, collator};
})();
