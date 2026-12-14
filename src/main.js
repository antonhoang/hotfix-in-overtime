// Hotfix in Overtime: game loop, input, modes, leaderboard, operator menu.
(() => {
  const $ = id => document.getElementById(id);
  const R = window.HotfixRules, CFG = window.HOTFIX_CONFIG, ALL = window.SNIPPETS;
  const sound = window.HotfixAudio, arena = window.HotfixArena, createPane = window.HotfixPane.create;
  const modes = $("modes"), startBtn = $("startBtn"), opOverlay = $("opOv"), countText = $("countTxt");
  const scoreDisplay = $("score"), scoreAnnouncement = $("scoreAnnouncement"), timeDisplay = $("time"), timeAnnouncement = $("timeAnnouncement");
  const opRound = $("opRound"), opLangs = $("opLangs"), opPro = $("opPro"), opSound = $("opSound"), opNote = $("opNote");
  const END_IDLE = 25, KEY = "hotfix.scores.v1", OPKEY = "hotfix.operator.v1", PROKEY = "hotfix.procurve.v1";
  const TEAM = { sky: "Sky", volt: "Volt" };
  const LINES = {
    start: ["The client crashed mid-round. The admins are looking at you.", "Map 5, overtime, and the server is down. Go."],
    fix: ["Clean fix. The crowd likes it.", "That's the one. Next bug.", "Sharp eyes on the hotfix desk.", "Another line patched."],
    wrong: ["That line was fine. The crowd groans.", "Not that one. Three seconds gone.", "False alarm, and the clock keeps running."],
    ship: ["Patch shipped. The round resumes.", "Server is back up. The crowd is on its feet.", "Shipped. Players back on the map."],
    hint: ["The inspection points at a suspicious line.", "The IDE has a hunch about this one."],
    late: ["Ten seconds left on the hotfix clock.", "The crowd is chanting. Hurry."],
    duelStart: ["Two engineers, one broken file. First clean patch takes the round.", "Sky and Volt each put an engineer on the hotfix desk."],
    duelRound: ["{t} patches first and takes the round.", "{t} ships it. That round goes to {t}.", "Faster hands on the {t} desk."],
    duelWrong: ["{t} clicked a clean line and is frozen.", "Wrong line from {t}. Frozen for a moment."],
    proAhead: ["You're ahead of the pro's pace.", "The pro run is behind you. Keep it up."],
    proBehind: ["The pro is pulling away.", "You're behind the pro's pace."]
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  // ---------- settings ----------
  const op = Object.assign({ round: CFG.roundSeconds, langs: CFG.langs, sound: CFG.sound, proName: CFG.pro.name }, store.get(OPKEY, {}));
  sound.configure(() => op.sound);
  const proCurve = () => { const c = store.get(PROKEY, null); return R.isCurve(c) ? c : CFG.pro.curve; };
  const deckSource = () => R.deckFor(ALL, op.langs);


  // ---------- leaderboard ----------
  const loadBoard = () => store.get(KEY, []);
  function board(hi = -1) {
    const a = loadBoard().slice(0, 8);
    $("board").innerHTML = a.length
      ? a.map((s, i) => `<li class="${i === hi ? "me" : ""}"><b>${esc(s.n)}</b><span>${s.s}</span></li>`).join("")
      : '<li class="none">No scores yet today. Be the first.</li>';
  }

  // ---------- editor panes ----------
  const panes = [createPane("sky"), createPane("volt")];
  panes.forEach(p => $("editors").appendChild(p.root));

  // ---------- state ----------
  let mode = store.get("hotfix.mode.v1", "solo"), state = "title";
  if (!["solo", "pro", "duel"].includes(mode)) mode = "solo";
  let t, score, combo, bestCombo, fixedN, wrongN, shipped, hype, hintCd, snip, deck, idle = 0, count = 0, lateSaid, roundLen, lastTimeAnnouncement;
  let rounds, players, recordArmed = false, rec = null, proSaid = 0;

  const say = line => { const p = $("ticker"); p.textContent = line; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); };
  function announceTime(seconds) {
    if (seconds !== roundLen && seconds % 10 !== 0 && seconds !== 5) return;
    if (seconds === lastTimeAnnouncement) return;
    timeAnnouncement.textContent = seconds ? `Time remaining: ${seconds} seconds.` : "Time is up.";
    lastTimeAnnouncement = seconds;
  }
  const fill = (line, team) => line.replace(/\{t}/g, TEAM[team]);
  function pop(el, txt, neg) {
    const r = el.getBoundingClientRect(), p = document.createElement("div");
    p.className = "pop" + (neg ? " neg" : ""); p.textContent = txt;
    p.style.left = (r.left + Math.max(40, Math.min(r.width - 90, 300))) + "px"; p.style.top = (r.top - 4) + "px";
    document.body.appendChild(p); setTimeout(() => p.remove(), 900);
  }
  function bumpTeam(team) {
    rounds[team]++;
    const el = $(team === "sky" ? "skyScore" : "voltScore");
    el.textContent = rounds[team]; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    arena.bumpTeam(team);
  }
  function setMode(m) {
    mode = m; store.set("hotfix.mode.v1", m);
    document.body.classList.toggle("duel", m === "duel");
    [...modes.children].forEach(b => b.setAttribute("aria-checked", b.dataset.mode === m));
    $("race").hidden = m !== "pro";
    $("titleKeys").innerHTML = m === "duel"
      ? "Player 1 (Sky): <kbd>W</kbd><kbd>S</kbd> then <kbd>Space</kbd> · Player 2 (Volt): <kbd>↑</kbd><kbd>↓</kbd> then <kbd>Enter</kbd> · Or tap your own editor · Mode <kbd>←</kbd><kbd>→</kbd>"
      : "Click or tap a line · <kbd>↑</kbd><kbd>↓</kbd> then <kbd>Enter</kbd> · Inspect <kbd>Alt</kbd><kbd>Enter</kbd> · Wrong line −3 s · Mode <kbd>←</kbd><kbd>→</kbd>";
    $("recNote").hidden = !(recordArmed && m !== "duel");
    panes[1].root.hidden = m !== "duel";
  }
  function refreshProLine() {
    const c = proCurve();
    $("proLine").textContent = `Race ${op.proName || "the pro"}: ${c[c.length - 1][1]} points to beat`;
    $("proName").textContent = op.proName || "Pro";
  }

  function nextSnippet() {
    const tier = R.tierFor(shipped);
    if (!deck[tier] || !deck[tier].length) deck[tier] = shuffle(deckSource().filter(s => s.tier === tier));
    return deck[tier].pop();
  }
  function loadSnippet(s) {
    snip = s;
    players.forEach(pl => {
      pl.left = new Set(Object.keys(s.fix).map(Number)); pl.hinted = -1;
      pl.cursor = s.code.findIndex(l => l.trim());
      pl.pane.set(s, R.tierFor(shipped));
    });
    arena.setScreen(false); paint(); updateHud();
  }
  function paint() { players.forEach(pl => pl.pane.cursor(pl.cursor, state === "play")); }
  function record() { if (rec) rec.push([+((roundLen - t).toFixed(1)), score]); }

  function choose(pl, i) {
    if (state !== "play" || !snip || i < 0 || i >= snip.code.length) return;
    const el = pl.pane.line(i);
    if (!snip.code[i].trim() || el.classList.contains("ok")) return;
    if (mode === "duel" && pl.frozen > 0) return;
    pl.cursor = i; paint();
    if (pl.left.has(i)) {
      pl.left.delete(i); fixedN++;
      pl.pane.fixLine(i, snip.fix[i], snip.lang);
      hype = Math.min(100, hype + (mode === "duel" ? 6 : 9));
      sound.tone(660, .08, "square", .06); sound.tone(990, .12, "square", .06, .07);
      if (mode === "duel") { pop(el, "Fixed"); if (!pl.left.size) duelRound(pl); }
      else {
        combo++; bestCombo = Math.max(bestCombo, combo);
        const pts = R.points(combo, i === pl.hinted); if (i === pl.hinted) pl.hinted = -1;
        score += pts; record(); pop(el, "+" + pts); say(pick(LINES.fix));
        if (!pl.left.size) ship();
      }
    } else {
      wrongN++; hype = Math.max(0, hype - 8);
      pl.pane.bad(i); sound.tone(160, .25, "sawtooth", .05);
      if (mode === "duel") { pl.frozen = R.FREEZE; pl.pane.root.classList.add("frozen"); say(fill(pick(LINES.duelWrong), pl.pane.team)); }
      else { combo = 0; t = Math.max(0, t - R.WRONG_PENALTY); pop(el, "−" + R.WRONG_PENALTY + "s", true); say(pick(LINES.wrong)); }
    }
    updateHud();
  }
  function ship() {
    shipped++; score += R.SHIP_BONUS; hype = Math.min(100, hype + 14); record();
    players.forEach(pl => pl.pane.root.classList.add("won"));
    arena.setScreen(true); say(pick(LINES.ship)); bumpTeam(Math.random() < .5 ? "sky" : "volt");
    sound.tone(523, .12, "triangle", .08); sound.tone(659, .12, "triangle", .08, .1); sound.tone(784, .2, "triangle", .08, .2); sound.cheer(.8);
    state = "ship";
    setTimeout(() => { if (state === "ship") { state = "play"; loadSnippet(nextSnippet()); } }, 700);
  }
  function duelRound(pl) {
    shipped++; hype = Math.min(100, hype + 12);
    pl.pane.root.classList.add("won");
    arena.setScreen(true); bumpTeam(pl.pane.team); say(fill(pick(LINES.duelRound), pl.pane.team));
    sound.tone(523, .12, "triangle", .08); sound.tone(784, .2, "triangle", .08, .12); sound.cheer(1);
    state = "ship";
    setTimeout(() => { if (state === "ship") { state = "play"; loadSnippet(nextSnippet()); } }, 900);
  }
  function hint() {
    const pl = players[0];
    if (mode === "duel" || state !== "play" || hintCd > 0 || !pl.left.size) return;
    pl.hinted = [...pl.left][Math.floor(Math.random() * pl.left.size)];
    pl.pane.line(pl.hinted).classList.add("hinted");
    hintCd = R.HINT_COOLDOWN; say(pick(LINES.hint)); sound.tone(880, .1, "sine", .06);
    updateHud();
  }
  function move(pl, d) {
    if (!snip || (mode === "duel" && pl.frozen > 0)) return;
    let i = pl.cursor;
    for (let n = 0; n < snip.code.length; n++) { i = (i + d + snip.code.length) % snip.code.length; if (snip.code[i].trim()) break; }
    pl.cursor = i; paint(); pl.pane.line(i).scrollIntoView({ block: "nearest" });
  }
  function updateHud() {
    const shownScore = String(score);
    if (scoreDisplay.textContent !== shownScore) {
      scoreDisplay.textContent = shownScore; scoreAnnouncement.textContent = "Score: " + shownScore;
    }
    $("combo").textContent = "x" + Math.max(1, combo);
    $("shippedN").textContent = shipped;
    players.forEach(pl => pl.pane.problems(pl.left ? pl.left.size : 0));
    arena.setHype(hype);
    panes[0].hintBtn.disabled = state !== "play" || hintCd > 0;
    panes[0].cd.textContent = hintCd > 0 ? Math.ceil(hintCd) + "s" : "";
    if (mode === "pro") {
      const c = proCurve(), ghost = state === "title" ? 0 : R.ghostAt(c, roundLen - t), top = Math.max(c[c.length - 1][1], score, 1);
      $("youPts").textContent = score; $("proPts").textContent = ghost;
      $("youBar").style.width = (100 * score / top) + "%"; $("proBar").style.width = (100 * ghost / top) + "%";
    }
  }

  // ---------- flow ----------
  function start() {
    sound.audio();
    roundLen = +op.round || 60;
    lastTimeAnnouncement = null; timeAnnouncement.textContent = "";
    t = roundLen; score = 0; combo = 0; bestCombo = 0; fixedN = 0; wrongN = 0; shipped = 0; hype = 60; hintCd = 0; deck = {}; lateSaid = false; proSaid = 0;
    rounds = { sky: 12, volt: 12 }; $("skyScore").textContent = 12; $("voltScore").textContent = 12;
    players = mode === "duel"
      ? [{ pane: panes[0], frozen: 0 }, { pane: panes[1], frozen: 0 }]
      : [{ pane: panes[0], frozen: 0 }];
    if (mode === "duel") {
      panes[0].who("P1 · Sky", "<kbd>W</kbd><kbd>S</kbd><kbd>Space</kbd>"); panes[1].who("P2 · Volt", "<kbd>↑</kbd><kbd>↓</kbd><kbd>Enter</kbd>");
    } else panes[0].who("", "");
    panes.forEach(p => p.root.classList.remove("frozen", "won"));
    rec = recordArmed && mode !== "duel" ? [[0, 0]] : null;
    $("titleOv").classList.remove("on"); $("endOv").classList.remove("on");
    state = "count"; count = 3.4; $("countOv").classList.add("on");
    $("countLbl").textContent = mode === "duel" ? "Sky vs Volt in" : mode === "pro" ? "Racing " + (op.proName || "the pro") + " in" : "Back on air in";
    loadSnippet(nextSnippet()); say(pick(mode === "duel" ? LINES.duelStart : LINES.start));
  }
  function finish() {
    state = "over"; idle = 0; announceTime(0);
    sound.tone(784, .15); sound.tone(523, .35, "triangle", .09, .15); sound.cheer(1.2);
    players.forEach(pl => { pl.frozen = 0; pl.pane.root.classList.remove("frozen"); });
    if (mode === "duel") return finishDuel();
    const bonus = R.crowdBonus(hype), total = score + bonus, acc = R.accuracy(fixedN, wrongN);
    let proHtml = "";
    if (rec) {
      rec.push([roundLen, total]);
      const curve = rec.filter((p, i) => i === 0 || p[0] >= rec[i - 1][0]);
      store.set(PROKEY, curve); recordArmed = false;
      console.log("Hotfix in Overtime: new pro curve for src/config.js\n" + JSON.stringify(curve));
      proHtml = `<p class="lead">Saved as the new pro run on this machine: ${total} points to beat.</p>`;
      refreshProLine();
    } else if (mode === "pro") {
      const c = proCurve(), target = c[c.length - 1][1], diff = total - target, who = esc(op.proName || "the pro");
      proHtml = `<p class="lead">${diff > 0 ? `You beat ${who} by ${diff} points.` : diff === 0 ? `Dead even with ${who}.` : `${who} wins by ${-diff} points.`}</p>`;
    }
    const a = loadBoard(), rank = a.filter(s => s.s > total).length, top = rank < 8 && total > 0;
    $("endCard").innerHTML = `<p class="kick"><span class="dot${shipped ? " ok" : ""}"></span>${shipped ? "Match back on air" : "Still in technical pause"}</p>
      <h2>${shipped ? (shipped === 1 ? "1 patch shipped" : shipped + " patches shipped") : "No patch shipped"}</h2>
      <div class="tot"><b>${total}</b><small>points</small></div>
      <div class="facts">
        <div><small>Bugs fixed</small><b>${fixedN}</b></div>
        <div><small>Accuracy</small><b>${acc}%</b></div>
        <div><small>Best combo</small><b>x${Math.max(1, bestCombo)}</b></div>
        <div><small>Crowd bonus</small><b>+${bonus}</b></div>
      </div>${proHtml}` +
      (top ? `<div class="save"><p>You're number ${rank + 1} today. Your initials:</p><input id="nm" maxlength="3" autocomplete="off" spellcheck="false" aria-label="Your initials"><button class="go" id="saveBtn">Save<span>Enter</span></button></div>`
           : `<div class="row"><button class="go" id="againBtn">Play again<span>Enter</span></button><button class="ghost" id="menuBtn">Menu</button></div>`);
    $("endOv").classList.add("on"); paint(); updateHud();
    if (top) {
      const nm = $("nm"); nm.focus();
      const done = () => {
        const n = (nm.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "???";
        const b = loadBoard(); b.push({ n, s: total, at: Date.now() }); b.sort((x, y) => y.s - x.s);
        store.set(KEY, b.slice(0, 50)); toTitle(b.findIndex(s => s.n === n && s.s === total));
      };
      $("saveBtn").onclick = done;
      nm.onkeydown = e => { e.stopPropagation(); idle = 0; if (e.key === "Enter") done(); };
    } else endButtons();
  }
  function finishDuel() {
    const w = R.duelWinner(rounds.sky, rounds.volt);
    $("endCard").innerHTML = `<p class="kick"><span class="dot ok"></span>Final result</p>
      <h2>${w === "draw" ? "Still tied" : TEAM[w] + " takes the final"}</h2>
      <div class="tot duel"><b class="sky">${rounds.sky}</b><small>to</small><b class="volt">${rounds.volt}</b></div>
      <div class="facts">
        <div><small>Rounds to Sky</small><b>${rounds.sky - 12}</b></div>
        <div><small>Rounds to Volt</small><b>${rounds.volt - 12}</b></div>
        <div><small>Bugs fixed</small><b>${fixedN}</b></div>
        <div><small>Wrong lines</small><b>${wrongN}</b></div>
      </div>
      <p class="lead">${w === "draw" ? "Nobody broke the tie. Play again to settle it." : `Well played, player ${w === "sky" ? 1 : 2}.`}</p>
      <div class="row"><button class="go" id="againBtn">Rematch<span>Enter</span></button><button class="ghost" id="menuBtn">Menu</button></div>`;
    $("endOv").classList.add("on"); paint(); updateHud(); endButtons();
  }
  function endButtons() {
    const againBtn = $("againBtn"), menuBtn = $("menuBtn");
    againBtn.onclick = start; menuBtn.onclick = () => toTitle(); againBtn.focus();
  }
  function toTitle(hi = -1) {
    state = "title"; $("endOv").classList.remove("on"); $("titleOv").classList.add("on");
    board(hi); refreshProLine(); setMode(mode); startBtn.focus();
    demoStart();
  }

  // attract mode: a snippet fixes itself behind the title screen
  let demoT = 0, demoDeck = [];
  function demoStart() {
    demoT = 0; shipped = 0; score = 0; combo = 0; hype = 60;
    if (!demoDeck.length) demoDeck = shuffle([...deckSource()]);
    players = mode === "duel" ? [{ pane: panes[0], frozen: 0 }, { pane: panes[1], frozen: 0 }] : [{ pane: panes[0], frozen: 0 }];
    if (mode === "duel") { panes[0].who("P1 · Sky", ""); panes[1].who("P2 · Volt", ""); }
    loadSnippet(demoDeck.pop());
  }
  function demoStep(dt) {
    demoT += dt;
    if (demoT < 1.4) return;
    demoT = 0;
    const pl = players[Math.floor(Math.random() * players.length)];
    if (pl.left.size) { const i = [...pl.left][0]; pl.left.delete(i); pl.pane.fixLine(i, snip.fix[i], snip.lang); updateHud(); }
    if (!pl.left.size) { arena.setScreen(true); setTimeout(() => state === "title" && demoStart(), 600); demoT = -0.6; }
  }

  // ---------- operator menu ----------
  function opOpen() {
    opRound.value = String(op.round); opLangs.value = op.langs; opPro.value = op.proName; opSound.checked = !!op.sound;
    opNote.textContent = "Changes save on this machine. Close with Esc.";
    opOverlay.classList.add("on"); opRound.focus();
  }
  function opSave() {
    op.round = +opRound.value || 60; op.langs = opLangs.value; op.proName = opPro.value.trim().slice(0, 16) || CFG.pro.name; op.sound = opSound.checked;
    store.set(OPKEY, op); demoDeck = []; refreshProLine();
  }
  function opClose() { opSave(); opOverlay.classList.remove("on"); if (state === "title") { demoStart(); startBtn.focus(); } }
  const toggleFull = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
  [opRound, opLangs, opPro, opSound].forEach(el => el.addEventListener("change", opSave));
  $("opClose").onclick = opClose;
  $("opFull").onclick = toggleFull;
  let clearArmed = false;
  $("opResetBoard").onclick = () => {
    if (!clearArmed) { clearArmed = true; opNote.textContent = "Press Clear leaderboard again to delete every score."; return; }
    clearArmed = false; store.del(KEY); board(); opNote.textContent = "Leaderboard cleared.";
  };
  $("opResetPro").onclick = () => { store.del(PROKEY); refreshProLine(); opNote.textContent = "Default pro run restored."; };

  // ---------- input ----------
  startBtn.onclick = start;
  [...modes.children].forEach(b => b.addEventListener("click", () => { sound.audio(); setMode(b.dataset.mode); demoStart(); }));
  panes[0].hintBtn.onclick = hint;
  panes.forEach((p, k) => p.code.addEventListener("click", e => {
    const ln = e.target.closest(".ln"); if (!ln) return;
    sound.audio(); const pl = players[k]; if (pl) choose(pl, +ln.dataset.i);
  }));
  addEventListener("keydown", e => {
    sound.audio(); idle = 0;
    const k = e.key;
    if (e.ctrlKey && e.shiftKey && (k === "O" || k === "o")) { e.preventDefault(); opOverlay.classList.contains("on") ? opClose() : opOpen(); return; }
    if (opOverlay.classList.contains("on")) { if (k === "Escape") opClose(); return; }
    if (state === "title") {
      if (k === "Enter" || k === " ") { e.preventDefault(); const b = document.activeElement && document.activeElement.closest("#modes button"); if (b) setMode(b.dataset.mode); start(); }
      else if (k === "ArrowLeft" || k === "ArrowRight") {
        const order = ["solo", "pro", "duel"], i = order.indexOf(mode);
        setMode(order[(i + (k === "ArrowRight" ? 1 : 2)) % 3]); demoStart(); e.preventDefault();
      } else if (k === "f" || k === "F") toggleFull();
      else if (k === "R" && e.shiftKey) { recordArmed = !recordArmed; setMode(mode); }
      return;
    }
    if (state !== "play") return;
    if (mode === "duel") {
      const [p1, p2] = players;
      if (k === "w" || k === "W") { e.preventDefault(); move(p1, -1); }
      else if (k === "s" || k === "S") { e.preventDefault(); move(p1, 1); }
      else if (k === " ") { e.preventDefault(); choose(p1, p1.cursor); }
      else if (k === "ArrowUp") { e.preventDefault(); move(p2, -1); }
      else if (k === "ArrowDown") { e.preventDefault(); move(p2, 1); }
      else if (k === "Enter") { e.preventDefault(); choose(p2, p2.cursor); }
      return;
    }
    const pl = players[0];
    if ((k === "Enter" && e.altKey) || k === "h" || k === "H") { e.preventDefault(); hint(); return; }
    if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); move(pl, -1); }
    else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); move(pl, 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); choose(pl, pl.cursor); }
  });

  // ---------- loop ----------
  let last = performance.now(), crowdT = 0;
  function frame(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (state === "count") {
      const before = Math.ceil(count); count -= dt;
      countText.textContent = count > 0 ? Math.ceil(count) : "Fix it";
      countText.classList.toggle("go2", count <= 0);
      if (Math.ceil(count) !== before && count > 0) sound.tone(440, .1);
      if (count <= -0.5) { $("countOv").classList.remove("on"); state = "play"; paint(); sound.tone(880, .2); updateHud(); }
    } else if (state === "play" || state === "ship") {
      const before = Math.ceil(t);
      t -= dt; hype = Math.max(0, hype - dt * 2.4);
      if (hintCd > 0) hintCd = Math.max(0, hintCd - dt);
      players.forEach(pl => { if (pl.frozen > 0) { pl.frozen -= dt; if (pl.frozen <= 0) { pl.frozen = 0; pl.pane.root.classList.remove("frozen"); } } });
      if (t <= 10 && !lateSaid) { lateSaid = true; say(pick(LINES.late)); }
      if (mode === "pro" && roundLen - t > 15 * (proSaid + 1) && t > 10) {
        proSaid++; say(pick(score >= R.ghostAt(proCurve(), roundLen - t) ? LINES.proAhead : LINES.proBehind));
      }
      if (t <= 10 && Math.ceil(t) !== before && t > 0) sound.tone(700, .05, "square", .04);
      if (t <= 0) { t = 0; finish(); }
      else updateHud();
    } else if (state === "over") {
      idle += dt; if (idle > END_IDLE) toTitle();
    } else if (state === "title") demoStep(dt);
    const shownTime = R.fmt(state === "title" ? +op.round || 60 : t);
    if (timeDisplay.textContent !== shownTime) timeDisplay.textContent = shownTime;
    if (state === "play" || state === "ship") announceTime(Math.ceil(t));
    $("clockBox").classList.toggle("urgent", state === "play" && t <= 10);
    crowdT += dt;
    arena.animate(crowdT, hype, state === "title");
    requestAnimationFrame(frame);
  }
  score = 0; combo = 0; shipped = 0; hype = 60; hintCd = 0; t = +op.round || 60; roundLen = t; rounds = { sky: 12, volt: 12 }; deck = {};
  players = [{ pane: panes[0], frozen: 0 }];
  toTitle();
  requestAnimationFrame(frame);
})();
