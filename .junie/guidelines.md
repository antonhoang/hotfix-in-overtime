# Guidelines for Junie: Hotfix in Overtime

## What this project is
A 60-second browser game for an esports event booth (Cloud9 x JetBrains "Sky's The Limit" hackathon, Category 3: Event Mini Game).
The player clicks the buggy lines in short code snippets while a tied grand final waits for a hotfix.

## Hard rules
- No build step and no runtime dependencies. `index.html` must keep working when opened straight from disk (file://) on an offline booth laptop.
- Plain ES2020 JavaScript loaded with `<script>` tags; globals stay on `window` (`window.SNIPPETS`, `window.highlight`, `window.HotfixRules`, `window.HOTFIX_CONFIG`). No bundler, no framework.
- Game rules that can be tested go in `src/rules.js` as pure functions, with tests in `test/rules.test.js`.
- Dev-only tooling (tests) may use Node 20+ built-ins only: `node:test`, `node:assert`, `node:vm`, `node:fs`. Do not add npm packages unless asked.
- Keep the game learnable in one sentence and a round at exactly 60 seconds.
- All team names, player names and art are original. Do not use real team or player names, logos or brand art.
- English for all code, comments, UI text and docs in this repo.

## Bug bank format (`src/snippets.js`)
Each entry: `{ lang, file, tier, code: [lines], fix: { lineIndex: "corrected line" } }`
- `lang`: one of `js`, `ts`, `kotlin`, `python`, `csharp`.
- `tier`: 1 = one bug, short file; 2 = one or two bugs, longer; 3 = two or three bugs.
- Every key in `fix` is a bug the player must click. Every other line must be correct code, so a click on it is a fair mistake.
- A bug must be visible in the snippet alone, without outside context, and fixable by changing that one line.
- No trick bugs that are only style, naming or formatting. Prefer real logic slips: wrong operator, off-by-one, inverted condition, wrong variable, missing return, wrong unit.
- Theme every file around esports or game clients: damage, rounds, economy, matchmaking, ratings, map veto, replays, anti-cheat, tournaments.

## Before you finish any task
- Run `npm test` and make sure it passes.
- Open the game and play at least one full round if the task touched gameplay.
- Add a short entry to `docs/AI-LOG.md`: what you were asked, what you changed, what you got wrong and fixed.
