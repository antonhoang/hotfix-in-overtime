# Mac setup: WebStorm, Junie and the five Junie tasks

For the Claude Code session on Anton's MacBook. Anton asked for this on 2026-12-14 ("install everything": install WebStorm and Junie via Claude Code with the project and run the Junie tasks). The project is a static HTML/JS booth game for the Cloud9 x JetBrains hackathon (deadline 12 Jan 2027 11:00 PT). The rules judge real use of a JetBrains tool, so the remaining work is done with Junie and logged in docs/AI-LOG.md.

## 1. Check the project
- You are in `~/Projects/hotfix-in-overtime` (cloned from the private repo antonhoang/hotfix-in-overtime).
- Node 18+: if `node -v` fails, `brew install node`. Then `npm test` (expect 109 pass, 0 fail).

## 2. Installs (Anton said yes to these two)
- WebStorm: `brew install --cask webstorm` (if Homebrew is missing, stop and report). Then `open -a WebStorm .`
- Junie CLI: `curl -fsSL https://junie.jetbrains.com/install.sh | bash` (official JetBrains installer, docs: https://junie.jetbrains.com/docs/junie-headless.html).

## 3. Sign-in (Anton's step)
Signing in to his JetBrains account, the WebStorm licence choice and any paid AI plan are his. Ask him to run `junie` once in Terminal in this folder and pick "Continue with JetBrains account". Never ask for, read or store a token, key or password. If headless runs then need a token, stop and report.

## 4. The Junie work
Run tasks 1 to 5 from docs/JUNIE-TASKS.md through Junie, one at a time, in order (task 0 is already done). After each: `npm test`, fix only what Junie broke, commit, and check that docs/AI-LOG.md has an entry (tool: Junie CLI, prompt, what it did, what was fixed by hand). Keep `.junie` (and `.idea` minus what .gitignore leaves out) in git.
Use only the free Junie Lite model (free in every JetBrains account, no card; JetBrains says the offer runs until 31 Dec 2026), so finish all five tasks before then. Never buy credits or pick a paid model. Stop and report if Junie asks for payment, runs out of quota, or a task fails twice.

## Anton's rules
- Tests and lint run locally on the Mac only. No GitHub Actions, no CI or Pages workflow.
- Push commits to the private repo when a task is done. Never make the repo public, never publish anywhere, no payments, no new accounts, nothing outside this folder except the two installs.
