// Hotfix in Overtime: SVG stage, booths, and crowd.
window.HotfixArena = (() => {
  const $ = id => document.getElementById(id);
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
  const hype = $("hype");
  const ledText = $("ledText"), ledSub = $("ledSub"), ledBar = $("ledBar"), matchState = $("matchState");
  const recDot = $("recDot"), hypeTxt = $("hypeTxt");
  hype.innerHTML = "<i></i>".repeat(24);
  function setScreen(live) {
    ledText.textContent = live ? "LIVE" : "TECHNICAL PAUSE";
    ledText.classList.toggle("live", live);
    ledSub.textContent = live ? "ROUND RESUMES" : "PLEASE STAND BY";
    ledBar.setAttribute("fill", live ? "#2bea8f" : "#ff3b45");
    matchState.textContent = live ? "Live" : "Technical pause";
    matchState.className = "state " + (live ? "live" : "paused");
    [...monitors.sky, ...monitors.volt].forEach(m => m.setAttribute("opacity", live ? .9 : .25));
  }
  function bumpTeam(team) { monitors[team].forEach(m => m.setAttribute("opacity", 1)); }
  function animate(crowdT, hype, title) {
    const h = title ? 70 : hype;
    crowd.forEach(c => {
      const y = Math.max(0, Math.sin(crowdT * (3 + h / 22) + c.ph)) * (h / 12);
      c.g.setAttribute("transform", `translate(0 ${(-y).toFixed(1)})`);
      c.arms.setAttribute("opacity", String(h > c.thr ? 1 : 0));
      c.light.setAttribute("opacity", String(h > 55 && Math.sin(crowdT * 1.3 + c.ph * 3) > .6 ? .9 : 0));
    });
    recDot.setAttribute("opacity", String(Math.sin(crowdT * 4) > 0 ? 1 : .2));
  }
  function setHype(value) {
    const on = Math.round(value / 100 * 24);
    [...hype.children].forEach((c, i) => c.classList.toggle("on", i < on));
    hype.className = "segs " + (value < 30 ? "low" : value < 65 ? "mid" : "high");
    hypeTxt.textContent = Math.round(value) + "%";
  }
  return { setScreen, bumpTeam, animate, setHype };
})();