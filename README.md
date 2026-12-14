# Hotfix in Overtime

A 60-second booth game for esports events. The grand final is tied 12 to 12 in overtime on map 5, and the game client has just crashed. You are on the hotfix desk: click the buggy lines in short JavaScript, TypeScript, Kotlin, C# and Python files, ship the patch, and get the match back on air before the crowd loses patience.

Entry for the Cloud9 x JetBrains "Sky's The Limit" hackathon, Category 3: Event Mini Game.

## Modes
- **Solo:** fix as much as you can in 60 seconds. Correct lines build a combo; a wrong line costs 3 seconds. Inspect (Alt+Enter or H) underlines one bug, like an IDE inspection, but halves its points.
- **Beat the pro:** the same round, racing a recorded run from a pro player shown as a second bar. Staff can record a new run on site.
- **Duel:** two players at one laptop, same file, side by side. Player 1 plays for Sky (W, S, Space), player 2 for Volt (↑, ↓, Enter), or each taps their own editor. The first clean patch wins the round for that team; a wrong line freezes that player for 1.5 seconds. Most rounds after 60 seconds takes the final.

Every file opens with a bug report: the symptom players see, in big type, so you know what to look for. Each shipped patch raises the hotfix level: more bugs per file and longer files. The bug bank has 84 files across five languages and three levels.

## Built for a booth
- Fixed rounds, so the queue moves at a known pace. Learnable in one sentence.
- Mouse, touch or keyboard. Sized for a 1920×1080 booth screen and works on a 1280×800 laptop. F toggles fullscreen on the title screen.
- Attract mode: code fixes itself behind the title screen while nobody is playing.
- Local leaderboard with initials; the result screen returns to the title by itself.
- Runs offline from disk: no build step, no network, fonts bundled.

## Booth operator
- **Ctrl+Shift+O** opens the operator menu: round length (45, 60 or 90 seconds), language set, pro name, sound, clear the leaderboard, restore the default pro run, fullscreen. Settings are kept on the booth machine.
- **Shift+R** on the title screen records the next Solo or Beat the pro round as the new pro run. The curve is also printed to the browser console so it can be pasted into `src/config.js`.

## Run
Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Tests and lint
Node 20 or newer. The game has no runtime dependencies; ESLint is used for development checks.

```
npm test
npm run lint
```

The 141 tests check all 84 bug files (valid bug lines, one to three bugs by level, and line length for the booth screen), parse every JavaScript and Python file both as shown and with fixes applied, run several fixed JavaScript files to prove the fixes work, and cover scoring, ghost and duel rules. They also check keyboard focus, touch-sized editor lines, announcements and WCAG AA text contrast. `npm run lint` runs ESLint on the source, tests and config.

## Screenshots
Captured by the operator in headless Chrome at 1920×1080.

| Title screen | Solo |
| --- | --- |
| ![Title screen showing the game title and mode choices](docs/screen-title.png) | ![Solo mode with a bug report and code editor](docs/screen-solo.png) |
| **Title screen** — Choose a mode before the round. | **Solo** — Find the buggy line before time runs out. |

| Beat the pro | Duel |
| --- | --- |
| ![Beat the pro mode with the player's score racing a pro run](docs/screen-pro.png) | ![Duel mode with Sky and Volt playing side by side](docs/screen-duel.png) |
| **Beat the pro** — Race the recorded pro score. | **Duel** — Two players patch the same file. |

![Result screen showing the completed round score](docs/screen-result.png)

**Result screen** — Review the round after the clock runs out.

## How JetBrains tools were used
Junie CLI with the Junie Lite model assisted five recorded tasks: splitting the game scripts, addressing inspection findings and adding local lint, adding 21 bug snippets, accessibility and contrast updates, and this release documentation.

WebStorm 2026.3.1 Project Default code inspections ran headlessly with `bin/inspect.sh`; the reports are in `docs/inspections/`. Junie fixed the reported source issues (no findings are left in `src/`) and documented why each remaining CSS and Node/CommonJS finding is intentional.

The operator reviewed every task: they asked Junie for language-specific snippet filenames and an unambiguous check-in bug, and, after comparing before/after screenshots, to keep white text and darken backgrounds instead. They checked all three modes in a headless browser and captured the screenshots above in headless Chrome.

## Project layout
- `index.html`, `style.css`: page and look
- `src/config.js`: booth defaults and the default pro run
- `src/rules.js`: pure game rules (points, levels, ghost score, duel result), shared with the tests
- `src/snippets.js`: the bug bank; `bug` is the symptom shown in the bug report, and every key in `fix` is a bug
- `src/highlight.js`: small syntax highlighter
- `src/main.js`: game loop, modes, input, leaderboard, operator menu
- `test/`: Node tests
- `fonts/`: Barlow, Barlow Condensed and JetBrains Mono (SIL Open Font License, see `fonts/OFL.txt`)

## License
MIT, see `LICENSE`. All names, teams and art are original. Fonts are under the SIL Open Font License 1.1.
