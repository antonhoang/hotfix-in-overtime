const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");

const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const html = read("index.html"), css = read("style.css"), main = read("src/main.js");

test("editor lines are touch-sized and keyboard focus is visible", () => {
  assert.match(html, /class="code"[^>]*role="listbox"[^>]*tabindex="0"/);
  assert.match(css, /\.ln\{[^}]*min-height:\s*44px/);
  assert.match(css, /:focus-visible\{outline:\s*3px solid/);
  assert.match(css, /\.who\.sky kbd\{color:var\(--skyink\)\}\.who\.volt kbd\{color:var\(--voltink\)\}/);
  assert.match(css, /\.modes button:not\(\[aria-checked="true"\]\):hover\{background:var\(--panel2\)\}/);
});

test("score and time announcements are polite and throttled", () => {
  assert.match(html, /id="scoreAnnouncement" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /id="timeAnnouncement" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /id="score" aria-hidden="true"/);
  assert.match(html, /id="time" aria-hidden="true"/);
  assert.match(main, /if \(scoreDisplay\.textContent !== shownScore\)/);
  assert.match(main, /seconds !== roundLen && seconds % 10 !== 0 && seconds !== 5/);
  assert.match(main, /if \(timeDisplay\.textContent !== shownTime\)/);
});