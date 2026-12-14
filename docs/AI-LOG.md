# AI workflow log

Notes for the Devpost write-up and the "AI-powered workflow" bonus.
One entry per task. Keep it honest: which tool did what, and what needed a human fix.

## Template
### YYYY-MM-DD: task name
- Tool: (Junie in WebStorm, Ask or Code mode; or another tool)
- Prompt: (paste or summarize)
- What the tool did:
- What I fixed or changed by hand:
- Time spent:

## Entries
### 2026-12-13: versions 1 and 1.1 (before the IDE)
- Tool: an AI assistant outside the JetBrains IDE, in a browser sandbox.
- Built: the playable prototype, the broadcast look, three modes (Solo, Beat the pro, Duel), 63 bug files, the operator menu, bundled fonts and the Node tests.
- Checked: 109 automated tests; every mode played through a full round in a headless browser simulation.
- Not yet checked on real hardware: the look on a 1920×1080 booth screen and on touch screens.

### 2026-12-13: version 1.2 (before the IDE)
- Tool: an AI assistant outside the JetBrains IDE, in a browser sandbox.
- Feedback from playtest: players could not tell what was broken, and the broadcast look felt generic.
- Built: a bug report header above the code in each pane (ticket number, severity, and the symptom in big type, crossed out once fixed); a `bug` title for all 63 files; a new esports team look (team crests, angled score plates, italic condensed type, stripes, hard edges).
- Checked: 109 automated tests (now also checking every bug title); every mode played through again in the headless simulation.

### 2026-12-14: split game scripts
- Tool: Junie CLI with the Junie Lite model.
- Prompt: Review and split `src/main.js` into `src/audio.js`, `src/arena.js`, `src/pane.js`, and `src/main.js` without changing behavior; update `index.html`, test, and review all three modes.
- What the tool did: Extracted audio, arena/crowd, and editor-pane code into plain scripts exposed on `window`, and updated script loading order.
- Bugs found during the review of `src/main.js`: None.
- What I fixed or changed by hand: The operator stopped the GUI play-through and checked Solo, Beat the pro, and Duel to the end in a headless browser; all worked without console errors.
- Time spent: About 10 minutes.

### 2026-12-14: WebStorm inspections and local ESLint
- Tool: WebStorm inspections + Junie CLI with the Junie Lite model.
- Prompt: Review the supplied WebStorm inspection report, fix real warnings in `src/`, account for CSS and HTML findings, and add local flat-config ESLint without CI or runtime dependencies.
- What the tool did: Fixed the reported source issues by caching repeated DOM references, converting SVG opacity values to strings, safely accessing the prefixed audio constructor, and correcting the regex and snippet comment. Added ESLint 9 as a dev dependency, a flat config and `npm run lint`.
- What I fixed or changed by hand: Added `console` to the browser globals after the first lint run caught it; used ESLint 9 to support the declared Node `>=20` range. No `src/` warnings remain from the supplied report.
- Left CssNoGenericFontName at `style.css:21`: `--disp` includes `system-ui` and `sans-serif` fallbacks; the inspection does not resolve the custom property.
- Left CssNoGenericFontName at `style.css:29`: `--disp` includes `system-ui` and `sans-serif` fallbacks; the inspection does not resolve the custom property.
- Left CssNoGenericFontName at `style.css:33`: `--disp` includes `system-ui` and `sans-serif` fallbacks; the inspection does not resolve the custom property.
- Left CssNoGenericFontName at `style.css:210`: `--disp` includes `system-ui` and `sans-serif` fallbacks; the inspection does not resolve the custom property.
- Left CssNonIntegerLengthInPixels at `style.css:156`: the 1.5px wavy hint underline is intentional subpixel styling, not a layout or compatibility defect.
- Left CssUnusedSymbol at `style.css:40` (`bump`): `src/main.js` applies this class when a score changes.
- Left CssUnusedSymbol at `style.css:47` (`live`): `src/arena.js` toggles this state class.
- Left CssUnusedSymbol at `style.css:48` (`live`): the live-state pseudo-element is activated by `src/arena.js`.
- Left CssUnusedSymbol at `style.css:53` (`urgent`): `src/main.js` toggles the class for the final ten seconds.
- Left CssUnusedSymbol at `style.css:63` (`live`): `src/arena.js` toggles this class on the generated arena LED.
- Left CssUnusedSymbol at `style.css:66` (`nm`): `src/arena.js` assigns this class to generated SVG booth labels.
- Left CssUnusedSymbol at `style.css:114` (`ts`): `src/pane.js` adds the language class when creating an editor pane.
- Left CssUnusedSymbol at `style.css:114` (`kotlin`): `src/pane.js` adds the language class when creating an editor pane.
- Left CssUnusedSymbol at `style.css:115` (`csharp`): `src/pane.js` adds the language class when creating an editor pane.
- Left CssUnusedSymbol at `style.css:118` (`clear`): `src/pane.js` toggles this class as problem counts change.
- Left CssUnusedSymbol at `style.css:143` (`ln`): `src/pane.js` creates code-line elements dynamically.
- Left CssUnusedSymbol at `style.css:144` (`ln`): the hover rule styles the code-line elements created by `src/pane.js`.
- Left CssUnusedSymbol at `style.css:145` (`n`): `src/pane.js` creates the line-number spans dynamically.
- Left CssUnusedSymbol at `style.css:146` (`n`): the line-number pseudo-element belongs to generated code-line markup.
- Left CssUnusedSymbol at `style.css:147` (`ln`): `src/pane.js` marks the active generated code line.
- Left CssUnusedSymbol at `style.css:147` (`cur`): `src/pane.js` toggles the active-line class as the cursor moves.
- Left CssUnusedSymbol at `style.css:148` (`n`): the active line-number style applies to generated code-line markup.
- Left CssUnusedSymbol at `style.css:149` (`ln`): the active-line outline styles generated code-line markup.
- Left CssUnusedSymbol at `style.css:149` (`cur`): `src/pane.js` toggles the active-line class as the cursor moves.
- Left CssUnusedSymbol at `style.css:150` (`ln`): `src/pane.js` marks fixed generated code lines.
- Left CssUnusedSymbol at `style.css:150` (`ok`): `src/pane.js` adds this class when a line is fixed.
- Left CssUnusedSymbol at `style.css:151` (`n`): the success marker styles the number span in generated lines.
- Left CssUnusedSymbol at `style.css:154` (`ln`): `src/pane.js` applies this error animation to generated code lines.
- Left CssUnusedSymbol at `style.css:154` (`bad`): `src/pane.js` adds this class after a wrong-line click.
- Left CssUnusedSymbol at `style.css:155` (`n`): the error marker styles the number span in generated lines.
- Left CssUnusedSymbol at `style.css:157` (`n`): the hint marker styles the number span in generated lines.
- Left CssUnusedSymbol at `style.css:158` (`ln`): `src/pane.js` generates blank code-line elements for empty snippet lines.
- Left CssUnusedSymbol at `style.css:158` (`empty`): `src/pane.js` adds this class to blank snippet lines.
- Left CssUnusedSymbol at `style.css:158` (`ln`): the blank-line hover rule targets generated code-line elements.
- Left CssUnusedSymbol at `style.css:158` (`empty`): `src/pane.js` adds this class to blank snippet lines.
- Left CssUnusedSymbol at `style.css:165` (`pop`): `src/main.js` creates score pop-ups dynamically.
- Left CssUnusedSymbol at `style.css:166` (`pop`): `src/main.js` creates score pop-ups dynamically.
- Left CssUnusedSymbol at `style.css:166` (`neg`): `src/main.js` adds this class for wrong-answer pop-ups.
- Left CssUnusedSymbol at `style.css:208` (`ok`): `src/main.js` generates the successful-result marker dynamically.
- Left CssUnusedSymbol at `style.css:209` (`ok`): `src/main.js` generates the successful-result marker dynamically.
- Left CssUnusedSymbol at `style.css:236` (`me`): `src/main.js` adds this class to the player's generated leaderboard row.
- Left CssUnusedSymbol at `style.css:236` (`me`): the player's generated leaderboard row also uses the nested span and pseudo-element rule.
- Left CssUnusedSymbol at `style.css:241` (`go2`): `src/main.js` toggles this class during the countdown.
- Left CssUnusedSymbol at `style.css:244` (`go2`): `src/main.js` toggles this class during the countdown.
- Left CssUnusedSymbol at `style.css:248` (`tot`): `src/main.js` generates the results total dynamically.
- Left JSUnresolvedReference at `test/behaviour.test.js:2` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/behaviour.test.js:3` (`require()`): this is a Node CommonJS import.
- Left JSUnresolvedReference at `test/behaviour.test.js:4` (`require()`): this is a Node CommonJS import.
- Left JSUnresolvedReference at `test/rules.test.js:1` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/rules.test.js:2` (`require()`): this is a Node CommonJS import.
- Left JSUnresolvedReference at `test/load.js:2` (all three `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/load.js:3` (`module`): this is the standard Node CommonJS module object.
- Left JSUnresolvedReference at `test/load.js:6` (`__dirname`): this is the standard Node CommonJS directory global.
- Left JSUnresolvedReference at `test/syntax.test.js:3` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/syntax.test.js:4` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/syntax.test.js:5` (`require()`): this is a Node CommonJS import.
- Left JSUnresolvedReference at `test/highlight.test.js:1` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/highlight.test.js:2` (`require()`): this is a Node CommonJS import.
- Left JSUnresolvedReference at `test/snippets.test.js:1` (both `require()` calls): these are Node CommonJS imports.
- Left JSUnresolvedReference at `test/snippets.test.js:2` (`require()`): this is a Node CommonJS import.
- Left GrazieInspection at `.junie/guidelines.md:28`: this is unrelated project-instruction prose, not a source-code issue.
- Left GrazieStyle at `README.md:39`: this is a subjective documentation style suggestion outside the requested source scope.
- `index.html`: no findings for this file appear in the supplied inspection report; left unchanged.
- Re-check by hand: WebStorm inspections run again on a clean copy (`docs/inspections/webstorm-after-task2.txt`): 0 findings left in `src/`; `npm run lint` 0 errors, `npm test` 109 pass, all three modes played to the end in headless Chrome.
- Time spent: About 10 minutes.

### 2026-12-14: 21 new bug snippets
- Tool: Junie CLI with the Junie Lite model.
- Prompt: Add 21 distinct snippets, seven per tier, using the spectator camera, tournament check-in, voice chat, crosshair settings, hit registration, map pool, and replay upload themes; test after each batch and lint at the end.
- What the tool did: Added tier 1 files `spectator.js`, `checkin.py`, `voiceChat.ts`, `Crosshair.kt`, `HitRegister.cs`, `mappool.js`, `replayupload.py`; tier 2 files `SpectatorTarget.kt`, `TournamentCheckin.cs`, `voicepackets.js`, `crosshairscale.py`, `hitPacket.ts`, `MapRotation.kt`, `ReplayChunks.cs`; tier 3 files `SpectatorFocus.cs`, `tournamentregister.js`, `VoicePlayback.kt`, `crosshairReticle.ts`, `hitapply.py`, `MapVote.cs`, `ReplayProgress.kt`.
- Bugs found during review: Two initial Python tier-1 snippets needed guard lines to meet the minimum length. Tier-3 tests caught overlong lines and a shifted fix index; these were corrected.
- What I fixed or changed by hand: Operator review requested language-specific file-name casing and an unambiguous tournament check-in bug. Renamed all 21 files to match their language conventions; kept the already-checked-in return as correct, leaving only the incorrect success result on new check-ins as the tier-2 bug and updating its title.
- Time spent: About 15 minutes.

### 2026-12-14: touch and contrast accessibility
- Tool: Junie CLI with the Junie Lite model.
- Prompt: Make editor targets at least 44px high, show keyboard focus, add restrained live score/time announcements, and test all stylesheet text colors for WCAG AA contrast.
- What the tool did: Made editor lines 44px high and the code list keyboard-focusable; added a global focus-visible outline and polite score/time live regions, with score-on-change and time checkpoint announcements. Added built-in Node tests for accessibility and CSS contrast; preserved the 60-second default and `file://` loading.
- Contrast pairs changed (before → after):
  - `.state.paused`, `.clock.urgent small`, `.sev`, `.title/.end .kick`: `#03101f` on `#ff3b45`, 5.43:1 → `#fff` on `#de333c`, 4.52:1 (white on the original red was 3.52:1).
  - `.fi.ts`: `#03101f` on `#3d8fe0`, 5.65:1 → `#fff` on `#3479be`, 4.54:1 (white on the original blue was 3.39:1).
  - `.fi.python`: `#ffd84a` on `#3d7ab3`, 3.27:1 → `#ffd84a` on `#28618d`, 4.76:1.
  - Editor gutter `.ln .n`: `#4b5059` on `#26282e`, 1.82:1 → `#9299a5` on `#26282e`, 5.14:1.
  - Code comments `.t-com`: `#7a7e85` on `#26282e`, 3.61:1 → `#969ba3` on `#26282e`, 5.27:1.
  - Countdown `.count b`: `#03101f` on `#2ea8ff`, 7.43:1 → `#fff` on `#2997e8`, 3.14:1 (white on the original blue was 2.57:1); `.count b.go2`: `#03101f` on `#2bea8f`, 12.09:1 → `#fff` on `#1fa968`, 3.03:1 (white on the original green was 1.58:1). White on the dark overlay is 19.78:1.
  - Duel key hints `.who.sky kbd` and `.who.volt kbd`: `#fff` on `#2ea8ff`, 2.57:1 and on `#ffd21f`, 1.45:1 → `#03101f` on `#2ea8ff`, 7.43:1 and `#1a1400` on `#ffd21f`, 12.67:1.
  - Selected mode card on hover: `#0c3460` and `#03101f` on `#132a4c`, 1.15:1 and 1.33:1 → unchanged foregrounds on `#2ea8ff`, 4.87:1 and 7.43:1.
- Bugs found during review: The contrast test initially identified ten failing selector/background combinations across the seven palette pairs above. Further review found low-contrast duel key hints and a selected-mode hover background conflict. Operator screenshot review then caught the white-text regressions; tests now assert the specified white foregrounds and cover both countdown slash colors and its dark overlay.
- What I fixed or changed by hand: Operator review asked to keep white text and darken backgrounds instead, so dedicated deeper red and countdown shades were added without changing `--stop`, `--sky`, or `--live`. No browser was opened; the operator will play rounds and capture headless Chrome screenshots.
- Time spent: About 20 minutes.

### 2026-12-14: public-release README
- Tool: Junie CLI with the Junie Lite model; screenshots by the operator in headless Chrome.
- Prompt: Prepare the README for public release with the supplied screenshots, an evidence-based JetBrains tools section, current bug-file and test counts, and the lint command; do not add CI or Pages workflows.
- What the tool did: Added all five screenshots with captions and alt text, updated the README's bug-bank count from 63 to 84, documented the 141 tests and `npm run lint`, and summarized the recorded JetBrains workflow.
- What I fixed or changed by hand: The operator captured the five 1920×1080 screenshots and supplied them; no image edits were needed.
- Time spent: Not recorded.
