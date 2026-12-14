# Junie tasks for Hotfix in Overtime

Version 1.1 already has the three modes, 63 bug files, tests and the operator menu.
The hackathon asks for at least one JetBrains tool and judges how thoroughly it was used, so the remaining work is meant to be done in WebStorm (or Rider) with Junie, and logged in `docs/AI-LOG.md`.

Run them in this order. Each block under "Prompt" can be pasted into Junie as is.
After each task: run the "test" npm script, play a round, commit, and check that Junie added its entry to `docs/AI-LOG.md`.

---

## 0. Setup (by hand, about 10 minutes)
1. Open this folder in WebStorm. `git init`, first commit "Version 1.1".
2. Create a GitHub repo and keep it private for now (it has to be public only at submission time).
3. Commit the `.idea` folder (minus what `.gitignore` leaves out) and the `.junie` folder. They show how JetBrains tools were used.
4. Add run configurations "Play" (opens `index.html`) and "Tests" (npm script `test`).

---

## 1. Code review and module split
Prompt:
> Review `src/main.js` and split it into smaller files without changing behaviour: `src/audio.js` (tone and cheer), `src/arena.js` (the SVG stage, booths and crowd), `src/pane.js` (editor pane) and `src/main.js` (state, modes, input, loop). Keep plain script tags and globals on `window`, no bundler. Update `index.html`. Run `npm test`, then play one round in each mode (Solo, Beat the pro, Duel) and fix anything that broke. List any bugs you found during the review in `docs/AI-LOG.md`.

## 2. Inspections pass
Prompt:
> Run WebStorm's code inspections on the whole project and fix every warning in `src/` that is a real problem. For each warning you leave, add one line to `docs/AI-LOG.md` saying why. Then add ESLint with a flat config as a dev dependency only and a `lint` npm script. Do not add any CI workflow: tests and lint run locally only.

## 3. Twenty more bug files
Prompt:
> Add 21 more snippets to `src/snippets.js` (7 per level) following `.junie/guidelines.md`. Read every existing snippet first and do not repeat a bug idea. Themes not used yet: spectator camera, tournament check-in, voice chat, crosshair settings, hit registration, map pool, replay upload. Run `npm test` after every 7.

## 4. Touch and accessibility
Prompt:
> Make the game comfortable on a touch screen and readable for everyone: tap targets at least 44px high in the code editor, visible keyboard focus everywhere, `aria-live` updates for score and time that do not spam screen readers, and a check that every text colour meets WCAG AA contrast on its background. Keep the look.

## 5. Ship prep
Prompt:
> Prepare the repo for public release: take screenshots of the title screen, each mode and the result screen at 1920×1080 into `docs/`, add them to README, and add a "How JetBrains tools were used" section built from `docs/AI-LOG.md`. Do not add any CI or Pages workflow. Do not make the repository public.

---

## What stays with you
- Making the repo public, turning on GitHub Pages, the YouTube video, Devpost registration and submission.
- The Devpost description, methodology and video script can be drafted from `docs/AI-LOG.md` once the game is done.
