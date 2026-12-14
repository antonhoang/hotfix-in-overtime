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
