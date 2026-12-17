# Zerodha Holding Organiser

Zerodha Holding Organiser is a Chrome extension for the Holdings page on Zerodha Kite web. Open **Grouped holdings** beside **Holdings** in Kite’s navigation bar. It shows how much of your portfolio is in a sector or strategy, which groups moved today, and which holdings contributed to that move.

![Grouped holdings dashboard showing daily sector gains and losses and the five largest positions, using sample data](docs/dashboard.png)

**Sectors** automatically groups recognised holdings by business sector, with separate categories for supported funds and trusts. **Custom groups** lets you organise the same portfolio around how you invest, with labels such as **Long-term**, **Swing trades**, or **Dividend holdings**. Switch between the two views whenever you like.

Each group header shows its holding count, current value, total P&L, Day’s change (%), and Day’s P&L (₹). Expand a group to see its holdings, sort by a column, or open a chart or order ticket in Kite. Collapse it to keep the group totals visible while you review the rest of the portfolio. The panel follows Kite’s light and dark themes.

## Install

1. [Download the extension ZIP](https://github.com/deepakr1618/ZerodhaHoldingOrganiser/raw/refs/heads/main/ZerodhaHoldingOrganiser-v1.7.0.zip) and extract it.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted `extension` folder containing `manifest.json`.
4. Refresh [Kite](https://kite.zerodha.com/) and open **Grouped holdings** from the navigation bar.

To update an existing installation, copy the files from the new `extension` folder into the folder Chrome already uses, click **Reload** on the extension card, then refresh Kite. Keeping the same installation folder preserves its settings.

## Example

Open **Sectors** to compare the current value and daily move of Financial Services and Information Technology. Expand Information Technology and click **Day chg.** to see which stocks moved the most in percentage terms. For a separate strategy view, switch to **Custom groups**, choose **Manage groups**, and assign selected holdings to **Long-term** or **Swing trades**.

## Portfolio overview

The summary shows current value, investment, total and daily P&L, and **Today’s breadth**. Breadth counts open, priced positions with a known daily move as up, flat or down. The daily percentage uses the combined previous-close value. A dash means a required figure is unavailable.

**Concentration** shows the five largest holdings and their combined share of current value. Select a symbol to open its group and jump to the row. **Effective holdings** expresses concentration as an equivalent number of equal-sized positions. For example, two holdings weighted 75% and 25% give 1.6 effective holdings. The calculation uses `1 / sum(weight²)` across all positive, priced positions, combining rows with the same symbol. It measures position size only and ignores correlations. Sold and unpriced positions are excluded.

Type a name or symbol in **Find a group or stock** to narrow the list. Each matching group keeps all its rows. Press Enter to jump to a match. Search leaves the overview and charts unchanged. **Hide charts** saves space and Chrome remembers the setting.

## Portfolio charts

**Allocation** shows the value and percentage weight of each visible sector or custom group. **Day’s P&L** shows gains and losses in rupees on opposite sides of zero. **Day’s P&L (%)** ranks sectors or custom groups by daily P&L divided by the group’s previous-close value. Groups with missing values are excluded from the chart and its allocation denominator.

Select a chart bar to open the corresponding group. For more than six groups, allocation starts with the six largest. Daily rankings show the three highest and three lowest values, with a dashed divider between them. Click **Show all** to see the entire ranking.

**Sector trends** overlays each sector’s daily percentage change on a shared scale. Use the legend to choose sectors and hover over a point for its date and value. Dotted segments connect observations separated by unrecorded dates. These are the moves in your own holdings as classified on each date.

History builds locally while an unfiltered Equity Holdings or Grouped holdings tab is visible. The extension samples at most once per minute and keeps the latest observed daily move per sector for up to 90 calendar days, using India time and the account ID displayed by Kite. A single date appears as points. Earlier dates and official closing prices are not backfilled.

## Holding notes and price levels

On Kite’s regular **Holdings** page, expand the chevron beside an instrument to read or edit its note. Enter an optional price level in rupees and choose the percentage range on either side (default ±1%). Click **Save**. Set an optional **Reminder date (IST)** to pulse the row for that calendar day, even with no price level or note. Either the date or the price range can trigger the pulse. Clear a reminder field and save to disable that trigger. Clear the note, price level and reminder date to remove the entry.

While this table is open, a holding row pulses when its displayed LTP is within the saved range, including either boundary. For a ₹100 level at 1%, prices from ₹99 through ₹101 qualify. The price alert clears when the price leaves that range or becomes unavailable. Reduced-motion users see a steady highlight. Notes start collapsed and are saved locally by Kite account and instrument.

## Controls

- In **Custom groups**, drag a stock by its instrument name onto another group, including a collapsed header. Drop it on **Ungrouped** to clear its assignment. If every stock has a group, a **Move to Ungrouped** target appears below the list during the drag. **Manage groups** also supports moving stocks by keyboard or touch.
- Use **Rename** or **Delete** beside a custom group’s name. Deleting a group moves all its holdings to **Ungrouped**, including those hidden by a filter.

- Switch between **Sectors** and **Custom groups**. Use **Edit sectors** to override a classification or **Manage groups** to assign selected holdings to a group.
- In **Custom groups**, click **Rename group**, select an existing group, enter its new name, and click **Save name**. This updates all of the group’s assignments, including holdings hidden by a filter, and preserves its sort and collapse settings.
- Click a group header to expand or collapse it. Current value, total P&L, Day’s change and Day’s P&L remain visible when collapsed.
- Click any data column to sort holdings in that group. Click it again to reverse the order. Each group remembers its sort. **Use default sort** returns that group to the toolbar setting.
- **Chart**, **B**, and **S** open the holding’s native Kite chart, buy or sell flow when available. Order review and submission happen in Kite. For mutual funds, Kite can open the corresponding flow in Coin.
- The panel follows the Holdings table’s filters and visible rows. If Kite displays **Show all holdings**, click it to include the remaining rows.

**Total P&L** shows the gain or loss since purchase. **Day’s P&L** sums the rupee change since the previous close, while **Day’s change** expresses that move as a percentage of the group’s previous-close value. **≈** marks an estimate derived from Kite’s rounded day-change percentage. A dash indicates an unavailable or masked figure. [How Kite calculates Day’s P&L](https://support.zerodha.com/category/trading-and-markets/general-kite/kite-holdings/articles/day-s-p-l-mentioned-in-the-holdings)

Fully sold holdings with zero shares contribute ₹0 to current value. The group uses Kite’s reported daily P&L when available and counts ₹0 for a fully sold row with no reported daily P&L. A group with no previous-close value shows a dash for Day’s change because its percentage is undefined.

## Sector data

The public build uses a CC0 snapshot covering 5,000+ NSE and BSE listings, supplemented with a small set of ETFs, REITs and InvITs. The catalog matches trading symbols and supports exchange prefixes and common series suffixes. Unmatched symbols appear under **Unclassified**. Use **Edit sectors** to assign a classification locally. [CC0 company metadata](https://huggingface.co/datasets/kjhq/India-Stock-Symbols-and-Metadata) · [Nippon India ETF listings](https://etf.nipponindiaim.com/Home) · [REIT ticker reference](https://www.embassyofficeparks.com/wp-content/uploads/2026/07/india_reit_primer_august_2026.pdf#page=8)

## Privacy

The extension runs on `kite.zerodha.com` and reads the Holdings table rendered by Kite. It stores group assignments, sector overrides, sort order and collapse settings in the current Chrome profile. It sends no holdings data to an external service and requires no API key. Group settings are shared across Kite accounts using the same Chrome profile. Historical sector percentages are stored separately for each visible Kite account ID in that profile.

## Development

Load the repository folder containing `manifest.json` in Chrome as an unpacked extension. The runtime uses plain JavaScript and requires no build or dependencies. After editing, reload the extension and refresh Kite.

Run `node tests/overview.test.cjs` with Node.js 18 or newer to check the portfolio calculations.

Open a GitHub issue for bugs or suggestions. Browser and extension versions plus steps to reproduce are helpful. Redact account identifiers and holdings from screenshots and logs before posting.

## License

The extension code is released under the [MIT License](LICENSE). The upstream company metadata is [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). This is an independent project and is unaffiliated with Zerodha.
