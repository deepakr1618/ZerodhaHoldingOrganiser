"use strict";

// Kite mounts the row menu on hover and may place its content outside the table.
// Always follow this row's trigger to its own menu.
const kiteHoldingActions = (() => {
  let latest = 0;
  function direct(item, action) {
    if (action === "Chart") return item.sourceRow.querySelector(".table-row-action button:is([title='Chart'], [data-tooltip-content='Chart'])");
    if (action === "Sell" && item.symbolNode?.matches("a.initial[aria-label$='opens the sell order window']")) {
      return item.symbolNode;
    }
    return null;
  }
  function available(item, action) {
    if (item.isFund && action === "Chart") return false;
    return Boolean(direct(item,action) || item.sourceRow.querySelector("td.col-menu"));
  }
  function menuAction(menu, action) {
    if (action === "Chart") {
      return Array.from(menu.querySelectorAll("button[role=menuitem]")).find(button =>
        (button.getAttribute("aria-label") || button.textContent).trim() === "Chart");
    }
    const selector = action === "Buy" ? '[data-label="Add"]' : '[data-label="Exit"], [data-label="Exit MTF"]';
    return menu.querySelector(".table-menu-toolbar")?.querySelector(selector);
  }
  async function open(item, action) {
    const request = ++latest;
    const row = item.sourceRow;
    const route = location.href;
    const valid = () => request === latest && route === location.href && row.getClientRects().length &&
      row.contains(item.symbolNode) && (row.dataset.uid || "") === item.uid &&
      item.symbolNode.innerText.trim().replace(/\s+/g, " ") === item.symbol;
    const deadline = performance.now() + 1200;
    async function find(get) {
      while (valid()) {
        const found = get();
        if (found || performance.now() >= deadline) return found;
        await new Promise(resolve => setTimeout(resolve, 25));
      }
    }
    if (!valid() || !available(item,action)) return false;
    const quick = direct(item,action);
    if (quick) {
      if (quick.matches(':disabled, [aria-disabled=true]')) return false;
      quick.click();
      return true;
    }
    row.dispatchEvent(new MouseEvent("mouseenter", {view:window}));
    const trigger = await find(() => row.querySelector(".col-menu button.table-menu-button[aria-controls]"));
    if (!trigger || !valid() || trigger.disabled) return false;
    const openedHere = trigger.getAttribute("aria-expanded") !== "true";
    if (openedHere) trigger.click();
    const target = await find(() => {
      if (!row.contains(trigger) || trigger.getAttribute("aria-expanded") !== "true") return null;
      const menu = document.getElementById(trigger.getAttribute("aria-controls"));
      return menu?.matches('[role=menu]') && menu.getClientRects().length && menuAction(menu, action);
    });
    if (target && valid() && row.contains(trigger) && target.isConnected &&
        !target.matches(':disabled, [aria-disabled=true]') && target.getClientRects().length) {
      target.click();
      return true;
    }
    if (valid() && openedHere && row.contains(trigger) && trigger.getAttribute("aria-expanded") === "true") trigger.click();
    return false;
  }
  return {available, open};
})();
