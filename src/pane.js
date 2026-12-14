// Hotfix in Overtime: code editor pane.
window.HotfixPane = (() => {
  const $ = id => document.getElementById(id);
  const hl = window.highlight;
  const LANG = { js: "JavaScript", ts: "TypeScript", kotlin: "Kotlin", python: "Python", csharp: "C#" };
  const ICON = { js: "JS", ts: "TS", kotlin: "K", python: "Py", csharp: "C#" };
  const DIR = { js: "web", ts: "web", kotlin: "server", python: "tools", csharp: "client" };
  const SEV = { 1: "Major", 2: "Critical", 3: "Blocker" };
  const ticketNo = f => { let h = 7; for (const c of f) h = (h * 31 + c.charCodeAt(0)) % 9000; return 1000 + h; };
  function create(team) {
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
  return { create };
})();