// Hotfix in Overtime: game loop, input, modes, leaderboard, operator menu.
(() => {
  const $ = id => document.getElementById(id);
  const R = window.HotfixRules, CFG = window.HOTFIX_CONFIG, ALL = window.SNIPPETS, hl = window.highlight;
  const END_IDLE = 25, KEY = "hotfix.scores.v1", OPKEY = "hotfix.operator.v1", PROKEY = "hotfix.procurve.v1";
  const LANG = { js: "JavaScript", ts: "TypeScript", kotlin: "Kotlin", python: "Python", csharp: "C#" };
  const ICON = { js: "JS", ts: "TS", kotlin: "K", python: "Py", csharp: "C#" };
  const DIR = { js: "web", ts: "web", kotlin: "server", python: "tools", csharp: "client" };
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
  const proCurve = () => { const c = store.get(PROKEY, null); return R.isCurve(c) ? c : CFG.pro.curve; };
  const deckSource = () => R.deckFor(ALL, op.langs);

  // ---------- audio ----------
  let ac = null;
  const audio = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) {} };
  function tone(f, d, type = "triangle", vol = .09, delay = 0) {
    if (!ac || !op.sound) return;
    try {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + delay;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d);
    } catch (e) {}
  }
  function cheer(size = 1) { // filtered noise burst, like a crowd roar
    if (!ac || !op.sound) return;
    try {
      const len = 1.4 * size, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.min(1, x * 8) * (1 - x) ** 2; }
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = .6; g.gain.value = .22 * size;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
    } catch (e) {}
  }

  // ---------- leaderboard ----------
  const loadBoard = () => store.get(KEY, []);
  function board(hi = -1) {
    const a = loadBoard().slice(0, 8);
    $("board").innerHTML = a.length
      ? a.map((s, i) => `<li class="${i === hi ? "me" : ""}"><b>${esc(s.n)}</b><span>${s.s}</span></li>`).join("")
      : '<li class="none">No scores yet today. Be the first.</li>';
  }

  // ---------- arena ----------
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  (() => {
    let d = "M20 18H460M20 26H460M20 18";
    for (let x = 20; x < 460; x += 8) d += `L${x + 4} 26L${x + 8} 18`;
    mk("path", { d }, $("truss"));
  })();
  const monitors = { sky: [], volt: [] };
  (() => {
    const g = $("booths");
    [["sky", 22, "#2ea8ff"], ["volt", 262, "#ffd21f"]].forEach(([name, x0, col]) => {
      for (let i = 0; i < 5; i++) {
        const cx = x0 + 18 + i * 36;
        mk("circle", { cx, cy: 150, r: 7, fill: "#16243b" }, g);
        mk("path", { d: `M${cx - 11} 168 Q${cx} 154 ${cx + 11} 168Z`, fill: "#16243b" }, g);
        monitors[name].push(mk("rect", { x: cx - 10, y: 154, width: 20, height: 12, fill: col, opacity: .25 }, g));
      }
      mk("rect", { x: x0, y: 166, width: 196, height: 16, fill: "#0e1a2e", stroke: "#22375a" }, g);
      mk("rect", { x: x0, y: 166, width: 196, height: 3, fill: col }, g);
      const t = mk("text", { x: x0 + 98, y: 178, "text-anchor": "middle", class: "nm" }, g); t.textContent = name.toUpperCase();
    });
  })();
  const crowd = [];
  (() => {
    const g = $("crowd");
    const rows = [{ y: 214, n: 17, s: .8, f: "#15253e" }, { y: 236, n: 14, s: .95, f: "#0d182b" }, { y: 262, n: 11, s: 1.15, f: "#060c18" }];
    rows.forEach((r, ri) => {
      const step = 480 / r.n;
      for (let i = 0; i < r.n; i++) {
        const x = step * (i + .5) + (ri % 2 ? step / 3 : 0) + Math.sin(i * 7.3 + ri) * step * .15, y = r.y, k = r.s;
        const p = mk("g", {}, g);
        const arms = mk("path", { d: `M${x - 9 * k} ${y - 6 * k} L${x - 13 * k} ${y - 30 * k} M${x + 9 * k} ${y - 6 * k} L${x + 13 * k} ${y - 30 * k}`, stroke: r.f, "stroke-width": 5 * k, "stroke-linecap": "round", opacity: 0 }, p);
        mk("path", { d: `M${x - 15 * k} ${y + 14 * k} Q${x - 15 * k} ${y - 8 * k} ${x} ${y - 8 * k} Q${x + 15 * k} ${y - 8 * k} ${x + 15 * k} ${y + 14 * k}Z`, fill: r.f, stroke: "#22375a", "stroke-width": .6 }, p);
        mk("circle", { cx: x, cy: y - 16 * k, r: 8 * k, fill: r.f, stroke: "#22375a", "stroke-width": .6 }, p);
        const light = mk("rect", { x: x + 11 * k, y: y - 36 * k, width: 3 * k, height: 5 * k, fill: "#fff", opacity: 0 }, p);
        crowd.push({ g: p, arms, light, thr: 30 + ((i * 37 + ri * 53) % 70), ph: Math.random() * 6.28 });
      }
    });
  })();
  $("hype").innerHTML = "<i></i>".repeat(24);

  // ---------- editor panes ----------
  const SEV = { 1: "Major", 2: "Critical", 3: "Blocker" };
  const ticketNo = f => { let h = 7; for (const c of f) h = (h * 31 + c.charCodeAt(0)) % 9000; return 1000 + h; };
  function Pane(team) {
    const root = $("paneTpl").content.firstElementChild.cloneNode(true);
    const q = c => root.querySelector(c);
    const p = { root, team, code: q(".code"), probs: q(".probs"), hintBtn: q(".hint"), cd: q(".cd") };
    p.set = (snip, tier) => {
      q(".fname").textContent = snip.file; q(".lang").textContent = LANG[snip.lang] || snip.lang;
      const fi = q(".fi"); fi.textContent = ICON[snip.lang] || "?"; fi.className = "fi " + snip.lang;
      q(".crumbs").textContent = "arena-client › " + (DIR[snip.lang] || "src") + " › " + snip.file;
      q(".tier").textContent = "Hotfix level " + tier;
      q(".tid").textContent = "BUG-" + ticketNo(snip.file);
      q(".sev").textContent = SEV[snip.tier] || "Critical";
      q(".symptom").textContent = snip.bug || "Something is broken";
      const tk = q(".ticket"); tk.classList.remove("in"); void tk.offsetWidth; tk.classList.add("in");
      p.code.innerHTML = snip.code.map((l, i) =>
        `<div class="ln${l.trim() ? "" : " empty"}" data-i="${i}" role="option"><span class="n">${i + 1}</span><span class="c">${hl(l, snip.lang) || " "}</span></div>`).join("");
      p.code.scrollTop = 0; root.classList.remove("won");
    };
    p.line = i => p.code.children[i];
    p.cursor = (i, on) => [...p.code.children].forEach((el, n) => el.classList.toggle("cur", on && n === i));
    p.fixLine = (i, text, lang) => { const el = p.line(i); el.classList.add("ok"); el.classList.remove("hinted"); el.querySelector(".c").innerHTML = hl(text, lang); };
    p.bad = i => { const el = p.line(i); el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); };
    p.problems = n => { p.probs.innerHTML = "<i></i>" + (n ? n + (n === 1 ? " problem" : " problems") : "clean"); p.probs.classList.toggle("clear", !n); };
    p.who = (txt, keys) => { const w = q(".who"); w.textContent = txt; w.className = "who " + team; q(".keys2").innerHTML = keys || ""; };
    return p;
  }
  const panes = [Pane("sky"), Pane("volt")];
  panes.forEach(p => $("editors").appendChild(p.root));

  // ---------- state ----------
  let mode = store.get("hotfix.mode.v1", "solo"), state = "title";
  if (!["solo", "pro", "duel"].includes(mode)) mode = "solo";
  let t, score, combo, bestCombo, fixedN, wrongN, shipped, hype, hintCd, snip, deck, idle = 0, count = 0, lateSaid, roundLen;
  let rounds, players, recordArmed = false, rec = null, proSaid = 0;

  const say = line => { const p = $("ticker"); p.textContent = line; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); };
  const fill = (line, team) => line.replace(/\{t\}/g, TEAM[team]);
  function pop(el, txt, neg) {
    const r = el.getBoundingClientRect(), p = document.createElement("div");
    p.className = "pop" + (neg ? " neg" : ""); p.textContent = txt;
    p.style.left = (r.left + Math.max(40, Math.min(r.width - 90, 300))) + "px"; p.style.top = (r.top - 4) + "px";
    document.body.appendChild(p); setTimeout(() => p.remove(), 900);
  }
  function setScreen(live) {
    $("ledText").textContent = live ? "LIVE" : "TECHNICAL PAUSE";
    $("ledText").classList.toggle("live", live);
    $("ledSub").textContent = live ? "ROUND RESUMES" : "PLEASE STAND BY";
    $("ledBar").setAttribute("fill", live ? "#2bea8f" : "#ff3b45");
    $("matchState").textContent = live ? "Live" : "Technical pause";
    $("matchState").className = "state " + (live ? "live" : "paused");
    [...monitors.sky, ...monitors.volt].forEach(m => m.setAttribute("opacity", live ? .9 : .25));
  }
  function bumpTeam(team) {
    rounds[team]++;
    const el = $(team === "sky" ? "skyScore" : "voltScore");
    el.textContent = rounds[team]; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    monitors[team].forEach(m => m.setAttribute("opacity", 1));
  }
  function setMode(m) {
    mode = m; store.set("hotfix.mode.v1", m);
    document.body.classList.toggle("duel", m === "duel");
    [...$("modes").children].forEach(b => b.setAttribute("aria-checked", b.dataset.mode === m));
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
    setScreen(false); paint(); updateHud();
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
      tone(660, .08, "square", .06); tone(990, .12, "square", .06, .07);
      if (mode === "duel") { pop(el, "Fixed"); if (!pl.left.size) duelRound(pl); }
      else {
        combo++; bestCombo = Math.max(bestCombo, combo);
        const pts = R.points(combo, i === pl.hinted); if (i === pl.hinted) pl.hinted = -1;
        score += pts; record(); pop(el, "+" + pts); say(pick(LINES.fix));
        if (!pl.left.size) ship();
      }
    } else {
      wrongN++; hype = Math.max(0, hype - 8);
      pl.pane.bad(i); tone(160, .25, "sawtooth", .05);
      if (mode === "duel") { pl.frozen = R.FREEZE; pl.pane.root.classList.add("frozen"); say(fill(pick(LINES.duelWrong), pl.pane.team)); }
      else { combo = 0; t = Math.max(0, t - R.WRONG_PENALTY); pop(el, "−" + R.WRONG_PENALTY + "s", true); say(pick(LINES.wrong)); }
    }
    updateHud();
  }
  function ship() {
    shipped++; score += R.SHIP_BONUS; hype = Math.min(100, hype + 14); record();
    players.forEach(pl => pl.pane.root.classList.add("won"));
    setScreen(true); say(pick(LINES.ship)); bumpTeam(Math.random() < .5 ? "sky" : "volt");
    tone(523, .12, "triangle", .08); tone(659, .12, "triangle", .08, .1); tone(784, .2, "triangle", .08, .2); cheer(.8);
    state = "ship";
    setTimeout(() => { if (state === "ship") { state = "play"; loadSnippet(nextSnippet()); } }, 700);
  }
  function duelRound(pl) {
    shipped++; hype = Math.min(100, hype + 12);
    pl.pane.root.classList.add("won");
    setScreen(true); bumpTeam(pl.pane.team); say(fill(pick(LINES.duelRound), pl.pane.team));
    tone(523, .12, "triangle", .08); tone(784, .2, "triangle", .08, .12); cheer(1);
    state = "ship";
    setTimeout(() => { if (state === "ship") { state = "play"; loadSnippet(nextSnippet()); } }, 900);
  }
  function hint() {
    const pl = players[0];
    if (mode === "duel" || state !== "play" || hintCd > 0 || !pl.left.size) return;
    pl.hinted = [...pl.left][Math.floor(Math.random() * pl.left.size)];
    pl.pane.line(pl.hinted).classList.add("hinted");
    hintCd = R.HINT_COOLDOWN; say(pick(LINES.hint)); tone(880, .1, "sine", .06);
    updateHud();
  }
  function move(pl, d) {
    if (!snip || (mode === "duel" && pl.frozen > 0)) return;
    let i = pl.cursor;
    for (let n = 0; n < snip.code.length; n++) { i = (i + d + snip.code.length) % snip.code.length; if (snip.code[i].trim()) break; }
    pl.cursor = i; paint(); pl.pane.line(i).scrollIntoView({ block: "nearest" });
  }
  function updateHud() {
    $("score").textContent = score; $("combo").textContent = "x" + Math.max(1, combo);
    $("shippedN").textContent = shipped;
    players.forEach(pl => pl.pane.problems(pl.left ? pl.left.size : 0));
    const on = Math.round(hype / 100 * 24), segs = $("hype");
    [...segs.children].forEach((c, i) => c.classList.toggle("on", i < on));
    segs.className = "segs " + (hype < 30 ? "low" : hype < 65 ? "mid" : "high");
    $("hypeTxt").textContent = Math.round(hype) + "%";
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
    audio();
    roundLen = +op.round || 60;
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
    state = "over"; idle = 0;
    tone(784, .15); tone(523, .35, "triangle", .09, .15); cheer(1.2);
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
  function endButtons() { $("againBtn").onclick = start; $("menuBtn").onclick = () => toTitle(); $("againBtn").focus(); }
  function toTitle(hi = -1) {
    state = "title"; $("endOv").classList.remove("on"); $("titleOv").classList.add("on");
    board(hi); refreshProLine(); setMode(mode); $("startBtn").focus();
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
    if (!pl.left.size) { setScreen(true); setTimeout(() => state === "title" && demoStart(), 600); demoT = -0.6; }
  }

  // ---------- operator menu ----------
  function opOpen() {
    $("opRound").value = String(op.round); $("opLangs").value = op.langs; $("opPro").value = op.proName; $("opSound").checked = !!op.sound;
    $("opNote").textContent = "Changes save on this machine. Close with Esc.";
    $("opOv").classList.add("on"); $("opRound").focus();
  }
  function opSave() {
    op.round = +$("opRound").value || 60; op.langs = $("opLangs").value; op.proName = $("opPro").value.trim().slice(0, 16) || CFG.pro.name; op.sound = $("opSound").checked;
    store.set(OPKEY, op); demoDeck = []; refreshProLine();
  }
  function opClose() { opSave(); $("opOv").classList.remove("on"); if (state === "title") { demoStart(); $("startBtn").focus(); } }
  const toggleFull = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
  ["opRound", "opLangs", "opPro", "opSound"].forEach(id => $(id).addEventListener("change", opSave));
  $("opClose").onclick = opClose;
  $("opFull").onclick = toggleFull;
  let clearArmed = false;
  $("opResetBoard").onclick = () => {
    if (!clearArmed) { clearArmed = true; $("opNote").textContent = "Press Clear leaderboard again to delete every score."; return; }
    clearArmed = false; store.del(KEY); board(); $("opNote").textContent = "Leaderboard cleared.";
  };
  $("opResetPro").onclick = () => { store.del(PROKEY); refreshProLine(); $("opNote").textContent = "Default pro run restored."; };

  // ---------- input ----------
  $("startBtn").onclick = start;
  [...$("modes").children].forEach(b => b.addEventListener("click", () => { audio(); setMode(b.dataset.mode); demoStart(); }));
  panes[0].hintBtn.onclick = hint;
  panes.forEach((p, k) => p.code.addEventListener("click", e => {
    const ln = e.target.closest(".ln"); if (!ln) return;
    audio(); const pl = players[k]; if (pl) choose(pl, +ln.dataset.i);
  }));
  addEventListener("keydown", e => {
    audio(); idle = 0;
    const k = e.key;
    if (e.ctrlKey && e.shiftKey && (k === "O" || k === "o")) { e.preventDefault(); $("opOv").classList.contains("on") ? opClose() : opOpen(); return; }
    if ($("opOv").classList.contains("on")) { if (k === "Escape") opClose(); return; }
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
      $("countTxt").textContent = count > 0 ? Math.ceil(count) : "Fix it";
      $("countTxt").classList.toggle("go2", count <= 0);
      if (Math.ceil(count) !== before && count > 0) tone(440, .1);
      if (count <= -0.5) { $("countOv").classList.remove("on"); state = "play"; paint(); tone(880, .2); updateHud(); }
    } else if (state === "play" || state === "ship") {
      const before = Math.ceil(t);
      t -= dt; hype = Math.max(0, hype - dt * 2.4);
      if (hintCd > 0) hintCd = Math.max(0, hintCd - dt);
      players.forEach(pl => { if (pl.frozen > 0) { pl.frozen -= dt; if (pl.frozen <= 0) { pl.frozen = 0; pl.pane.root.classList.remove("frozen"); } } });
      if (t <= 10 && !lateSaid) { lateSaid = true; say(pick(LINES.late)); }
      if (mode === "pro" && roundLen - t > 15 * (proSaid + 1) && t > 10) {
        proSaid++; say(pick(score >= R.ghostAt(proCurve(), roundLen - t) ? LINES.proAhead : LINES.proBehind));
      }
      if (t <= 10 && Math.ceil(t) !== before && t > 0) tone(700, .05, "square", .04);
      if (t <= 0) { t = 0; finish(); }
      else updateHud();
    } else if (state === "over") {
      idle += dt; if (idle > END_IDLE) toTitle();
    } else if (state === "title") demoStep(dt);
    $("time").textContent = R.fmt(state === "title" ? +op.round || 60 : t);
    $("clockBox").classList.toggle("urgent", state === "play" && t <= 10);
    crowdT += dt;
    const h = state === "title" ? 70 : hype;
    crowd.forEach(c => {
      const y = Math.max(0, Math.sin(crowdT * (3 + h / 22) + c.ph)) * (h / 12);
      c.g.setAttribute("transform", `translate(0 ${(-y).toFixed(1)})`);
      c.arms.setAttribute("opacity", h > c.thr ? 1 : 0);
      c.light.setAttribute("opacity", h > 55 && Math.sin(crowdT * 1.3 + c.ph * 3) > .6 ? .9 : 0);
    });
    $("recDot").setAttribute("opacity", Math.sin(crowdT * 4) > 0 ? 1 : .2);
    requestAnimationFrame(frame);
  }
  score = 0; combo = 0; shipped = 0; hype = 60; hintCd = 0; t = +op.round || 60; roundLen = t; rounds = { sky: 12, volt: 12 }; deck = {};
  players = [{ pane: panes[0], frozen: 0 }];
  toTitle();
  requestAnimationFrame(frame);
})();
