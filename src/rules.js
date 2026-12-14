// Pure game rules, shared by the game and the tests.
window.HotfixRules = (() => {
  const WRONG_PENALTY = 3, HINT_COOLDOWN = 15, SHIP_BONUS = 150, FREEZE = 1.5;
  const LANG_SETS = { all: null, web: ["js", "ts"], kotlin: ["kotlin"], csharp: ["csharp"], python: ["python"] };

  // Points for a correct line: grows with the combo, halved when Inspect pointed at it.
  const points = (combo, hinted) => {
    const p = 100 + Math.min(Math.max(combo, 1) - 1, 8) * 25;
    return hinted ? Math.round(p / 2) : p;
  };
  const tierFor = shipped => (shipped < 3 ? 1 : shipped < 6 ? 2 : 3);
  const crowdBonus = hype => Math.round(Math.max(0, Math.min(100, hype))) * 5;
  const accuracy = (fixed, wrong) => (fixed + wrong ? Math.round((100 * fixed) / (fixed + wrong)) : 0);
  const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // Snippets for a language set; falls back to every snippet if a tier would run dry.
  const deckFor = (snips, langs) => {
    const set = LANG_SETS[langs];
    if (!set) return snips;
    const f = snips.filter(s => set.includes(s.lang));
    return [1, 2, 3].every(t => f.filter(s => s.tier === t).length >= 2) ? f : snips;
  };

  // Ghost score at time t (seconds into the round), straight lines between recorded points.
  const ghostAt = (curve, t) => {
    if (!curve || !curve.length) return 0;
    if (t <= curve[0][0]) return curve[0][1];
    for (let i = 1; i < curve.length; i++) {
      const [t1, s1] = curve[i];
      if (t <= t1) { const [t0, s0] = curve[i - 1]; return Math.round(s0 + ((s1 - s0) * (t - t0)) / (t1 - t0 || 1)); }
    }
    return curve[curve.length - 1][1];
  };
  const isCurve = c => Array.isArray(c) && c.length >= 2 && c.every((p, i) =>
    Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && (i === 0 || p[0] >= c[i - 1][0]));

  // Duel: who leads, and how a round of the duel ends.
  const duelWinner = (sky, volt) => (sky > volt ? "sky" : volt > sky ? "volt" : "draw");

  return { WRONG_PENALTY, HINT_COOLDOWN, SHIP_BONUS, FREEZE, LANG_SETS, points, tierFor, crowdBonus, accuracy, fmt, deckFor, ghostAt, isCurve, duelWinner };
})();
