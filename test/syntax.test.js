// Every JavaScript and Python snippet must parse, both as shown and with all fixes applied,
// so a player never sees a syntax error that is not the bug.
const test = require("node:test"), assert = require("node:assert/strict");
const vm = require("node:vm"), { spawnSync } = require("node:child_process");
const load = require("./load");
const { SNIPPETS } = load("src/snippets.js");
const fixed = s => s.code.map((l, i) => (i in s.fix ? s.fix[i] : l)).join("\n");

for (const s of SNIPPETS.filter(s => s.lang === "js")) {
  test(`${s.file} parses`, () => {
    for (const src of [s.code.join("\n"), fixed(s)]) assert.doesNotThrow(() => new vm.Script(src, { filename: s.file }));
  });
}

const py = spawnSync("python3", ["--version"]).status === 0;
for (const s of SNIPPETS.filter(s => s.lang === "python")) {
  test(`${s.file} compiles`, { skip: !py && "python3 not found" }, () => {
    for (const src of [s.code.join("\n"), fixed(s)]) {
      const r = spawnSync("python3", ["-c", "import sys; compile(sys.stdin.read(), 'snippet', 'exec')"], { input: src });
      assert.equal(r.status, 0, r.stderr.toString());
    }
  });
}
