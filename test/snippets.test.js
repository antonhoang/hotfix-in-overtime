const test = require("node:test"), assert = require("node:assert/strict");
const load = require("./load");
const { SNIPPETS } = load("src/snippets.js");
const LANGS = ["js", "ts", "kotlin", "python", "csharp"];

test("bug bank is large enough and balanced", () => {
  assert.ok(SNIPPETS.length >= 60, `only ${SNIPPETS.length} snippets`);
  for (const tier of [1, 2, 3]) assert.ok(SNIPPETS.filter(s => s.tier === tier).length >= 18, `tier ${tier} too small`);
  for (const lang of LANGS) assert.ok(SNIPPETS.filter(s => s.lang === lang).length >= 10, `too few ${lang}`);
});

test("file names are unique", () => {
  const seen = new Set();
  for (const s of SNIPPETS) { assert.ok(!seen.has(s.file), `duplicate ${s.file}`); seen.add(s.file); }
});

for (const s of SNIPPETS) {
  test(`snippet ${s.file}`, () => {
    assert.ok(LANGS.includes(s.lang), "unknown lang");
    assert.ok([1, 2, 3].includes(s.tier), "bad tier");
    assert.ok(Array.isArray(s.code) && s.code.length >= 3 && s.code.length <= 16, "code must be 3 to 16 lines");
    const keys = Object.keys(s.fix).map(Number);
    if (s.tier === 1) assert.equal(keys.length, 1, "tier 1 has exactly one bug");
    if (s.tier === 2) assert.ok(keys.length >= 1 && keys.length <= 2, "tier 2 has one or two bugs");
    if (s.tier === 3) assert.ok(keys.length >= 2 && keys.length <= 3, "tier 3 has two or three bugs");
    for (const i of keys) {
      assert.ok(Number.isInteger(i) && i >= 0 && i < s.code.length, `fix index ${i} out of range`);
      assert.ok(s.code[i].trim(), `fix index ${i} points at an empty line`);
      assert.notEqual(s.fix[i], s.code[i], `fix for line ${i} is unchanged`);
      const ind = l => l.match(/^\s*/)[0];
      assert.equal(ind(s.fix[i]), ind(s.code[i]), `fix for line ${i} changes indentation`);
    }
    for (const l of s.code) assert.ok(l.length <= 64, `line too long for the booth screen: ${l}`);
    assert.equal(typeof s.bug, "string", "every snippet needs a bug title that says what players see");
    assert.ok(s.bug.length >= 10 && s.bug.length <= 60, `bug title must be 10 to 60 characters: ${s.bug}`);
  });
}
