// For a few JavaScript snippets, run the fixed code and check that it does what the comment says.
const test = require("node:test"), assert = require("node:assert/strict");
const vm = require("node:vm");
const load = require("./load");
const { SNIPPETS } = load("src/snippets.js");
const run = (file, expr, extra = {}) => {
  const s = SNIPPETS.find(x => x.file === file);
  const src = s.code.map((l, i) => (i in s.fix ? s.fix[i] : l)).join("\n");
  const ctx = vm.createContext({ ...extra });
  vm.runInContext(src, ctx);
  return JSON.parse(JSON.stringify(vm.runInContext(expr, ctx)));
};

test("damage.js lowers hp", () => assert.equal(run("damage.js", "applyDamage({ hp: 100, alive: true }, 30).hp"), 70));
test("kda.js rounds to 2 decimals", () => assert.equal(run("kda.js", "kda({ kills: 5, deaths: 3, assists: 2 })"), 2.33));
test("kda.js handles zero deaths", () => assert.equal(run("kda.js", "kda({ kills: 4, deaths: 0, assists: 1 })"), 5));
test("cooldown.js blocks a second use", () => {
  assert.deepEqual(run("cooldown.js", "[use({ id: 'q', cooldown: 5 }, 0), use({ id: 'q', cooldown: 5 }, 3), use({ id: 'q', cooldown: 5 }, 6)]"), [true, false, true]);
});
test("matchmaking.js keeps teams close", () => {
  const r = run("matchmaking.js", "split([1000,1200,1400,1600,1800,2000,1500,1300,1100,1700].map(mmr => ({ mmr })))");
  const sum = t => t.reduce((a, p) => a + p.mmr, 0);
  assert.equal(r.sky.length + r.volt.length, 10);
  assert.ok(Math.abs(sum(r.sky) - sum(r.volt)) <= 400);
});
test("killfeed.js keeps 5 newest rows", () => {
  const r = run("killfeed.js", "let f = []; for (let i = 0; i < 7; i++) addKill(f, { id: i }, i * 1000); [f.map(k => k.id), visible(f, 9000).map(k => k.id)]");
  assert.deepEqual(r[0], [6, 5, 4, 3, 2]);
  assert.deepEqual(r[1], [6, 5, 4]);
});
