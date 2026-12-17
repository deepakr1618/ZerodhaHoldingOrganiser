"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const model = readFileSync(require.resolve("../holdings.js"), "utf8");
const overview = runInNewContext(model + "\nholdingsModel.overview");

function row(symbol, value, dayPnl = 0) {
  return {symbol, value:String(value), invested:"100", pnl:"10", dayPnl};
}

test("daily return uses the combined previous close and includes estimated moves", () => {
  const stats = overview([row("A",120,20), {...row("B",90,-10),estimated:true}]);
  assert.equal(stats.value,210);
  assert.equal(stats.dayPnl,10);
  assert.equal(stats.dayPercent,5);
  assert.equal(stats.estimated,true);
  assert.equal(stats.up,1);
  assert.equal(stats.down,1);
});

test("equal weights, split positions and zero-value rows", () => {
  const stats = overview([row("A",30,5),row("a",70,-5),row("B",100),row("Sold",0)]);
  assert.equal(stats.count,2);
  assert.equal(stats.effective,2);
  assert.equal(stats.share,1);
  assert.equal(stats.flat,2);
});

test("top five and effective count include the full priced denominator", () => {
  const stats = overview([row("A",500), ...Array.from("BCDEF",s=>row(s,100))]);
  assert.equal(stats.top.length,5);
  assert.equal(stats.top[0].weight,0.5);
  assert.ok(Math.abs(stats.share - 0.9) < 1e-10);
  assert.ok(Math.abs(stats.effective - 1/0.30) < 1e-10);
});

test("missing prices leave totals unavailable and sold-only portfolios have no weights", () => {
  const stats = overview([row("A",100),row("B","•••",null)]);
  assert.equal(stats.value,null);
  assert.equal(stats.dayPnl,null);
  assert.equal(stats.dayPercent,null);
  assert.equal(stats.missing,1);
  assert.equal(stats.count,1);
  assert.equal(stats.effective,1);
  assert.equal(overview([row("Sold",0)]).effective,null);
});
