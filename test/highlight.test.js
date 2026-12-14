const test = require("node:test"), assert = require("node:assert/strict");
const load = require("./load");
const { highlight } = load("src/highlight.js");

test("escapes HTML", () => {
  const out = highlight('if (a < b && c > d) s = "<b>";', "js");
  assert.ok(!/<b>/.test(out.replace(/<\/?span[^>]*>/g, "")), out);
  assert.ok(out.includes("&lt;") && out.includes("&amp;"));
});

test("marks keywords, strings, numbers and comments", () => {
  const out = highlight('const x = 42; // "hi"', "js");
  assert.match(out, /t-kw">const/);
  assert.match(out, /t-num">42/);
  assert.match(out, /t-com/);
});

test("python # is a comment, C# # is not", () => {
  assert.match(highlight("x = 1  # note", "python"), /t-com/);
  assert.doesNotMatch(highlight("#region Stats", "csharp"), /t-com/);
});
