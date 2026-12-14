const test = require("node:test"), assert = require("node:assert/strict");
const load = require("./load");
const w = load("src/snippets.js", "src/config.js", "src/rules.js");
const R = w.HotfixRules;

test("points grow with combo up to a cap, and Inspect halves them", () => {
  assert.equal(R.points(1, false), 100);
  assert.equal(R.points(3, false), 150);
  assert.equal(R.points(9, false), 300);
  assert.equal(R.points(40, false), 300);
  assert.equal(R.points(3, true), 75);
});
test("hotfix level follows patches shipped", () => {
  assert.deepEqual([0, 2, 3, 5, 6, 20].map(R.tierFor), [1, 1, 2, 2, 3, 3]);
});
test("crowd bonus and accuracy", () => {
  assert.equal(R.crowdBonus(61.6), 310);
  assert.equal(R.crowdBonus(-5), 0);
  assert.equal(R.accuracy(9, 1), 90);
  assert.equal(R.accuracy(0, 0), 0);
});
test("clock format", () => assert.deepEqual([60, 59.2, 9.01, 0, -1].map(R.fmt), ["1:00", "1:00", "0:10", "0:00", "0:00"]));
test("ghost score interpolates and clamps", () => {
  const c = [[0, 0], [10, 1000], [20, 1000], [60, 3000]];
  assert.equal(R.ghostAt(c, -1), 0);
  assert.equal(R.ghostAt(c, 5), 500);
  assert.equal(R.ghostAt(c, 15), 1000);
  assert.equal(R.ghostAt(c, 40), 2000);
  assert.equal(R.ghostAt(c, 99), 3000);
  assert.equal(R.ghostAt([], 10), 0);
});
test("the default pro curve is valid", () => assert.ok(R.isCurve(w.HOTFIX_CONFIG.pro.curve)));
test("curve check rejects bad data", () => {
  assert.ok(!R.isCurve([[0, 0]]));
  assert.ok(!R.isCurve([[5, 0], [2, 10]]));
  assert.ok(!R.isCurve([[0, "x"], [2, 10]]));
});
test("every language set keeps at least two snippets per level", () => {
  for (const k of Object.keys(R.LANG_SETS)) {
    const d = R.deckFor(w.SNIPPETS, k);
    for (const t of [1, 2, 3]) assert.ok(d.filter(s => s.tier === t).length >= 2, `${k} tier ${t}`);
    if (R.LANG_SETS[k]) assert.ok(d.every(s => R.LANG_SETS[k].includes(s.lang)), k);
  }
});
test("duel winner", () => {
  assert.equal(R.duelWinner(15, 13), "sky");
  assert.equal(R.duelWinner(12, 14), "volt");
  assert.equal(R.duelWinner(13, 13), "draw");
});
