// Booth settings. The operator menu (Ctrl+Shift+O) can override these on the booth machine.
window.HOTFIX_CONFIG = {
  roundSeconds: 60,
  // "all", "web" (JavaScript, TypeScript), "kotlin", "csharp" or "python"
  langs: "all",
  sound: true,
  // "Beat the pro" ghost: [seconds into the round, score]. Record a new one on site with Shift+R on the title screen.
  pro: {
    name: "Skylark",
    curve: [[0, 0], [4, 100], [7, 225], [9, 500], [14, 600], [17, 725], [19, 1000], [24, 1125], [28, 1275], [33, 1575],
      [37, 1700], [40, 1850], [43, 2025], [48, 2350], [52, 2475], [55, 2650], [58, 2800], [60, 3150]]
  }
};
