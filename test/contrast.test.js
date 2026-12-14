const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selectors: selector.trim().split(",").map(s => s.trim()),
  declarations: Object.fromEntries(body.split(";").map(part => {
    const colon = part.indexOf(":");
    return colon < 0 ? [] : [part.slice(0, colon).trim(), part.slice(colon + 1).trim()];
  }).filter(pair => pair.length))
}));
const root = rules.find(rule => rule.selectors.includes(":root")).declarations;
const ruleFor = selector => {
  const selectors = selector.split(",").map(s => s.trim());
  return rules.find(rule => selectors.length === rule.selectors.length && selectors.every(s => rule.selectors.includes(s)));
};
const valueFor = (selector, property) => {
  const value = ruleFor(selector)?.declarations[property];
  assert.ok(value, `Missing ${property} declaration for ${selector}`);
  return value;
};
const resolve = value => {
  let result = value;
  while (/var\(/.test(result)) {
    result = result.replace(/var\((--[\w-]+)\)/g, (_, name) => {
      assert.ok(root[name], `Missing CSS variable ${name}`);
      return root[name];
    });
  }
  return result;
};
const color = value => {
  const resolved = resolve(value);
  const hex = resolved.match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map(c => c + c).join("") : hex[1];
    return [...digits.match(/../g)].map(c => parseInt(c, 16) / 255);
  }
  const rgb = resolved.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  assert.ok(rgb, `Unsupported CSS text/background color: ${resolved}`);
  return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255, rgb[4] == null ? 1 : Number(rgb[4])];
};
const composite = (foreground, background) => foreground.length === 4
  ? foreground.slice(0, 3).map((channel, i) => channel * foreground[3] + background[i] * (1 - foreground[3]))
  : foreground;
const luminance = channels => channels.map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
  .reduce((sum, channel, i) => sum + channel * [.2126, .7152, .0722][i], 0);
const ratio = (foreground, background) => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + .05) / (dark + .05);
};

const pairs = [
  ["html,body", "color", ":root", "--bg"], ["small", "color", ":root", "--bg"], ["kbd", "color", ":root", "--bg"],
  [".mark span", "color", ".bar", "background", true], [".team b", "color", ".team b", "background"],
  [".team.sky", "color", ".team.sky", "background"], [".team.volt", "color", ".team.volt", "background"],
  [".team.volt b", "color", ".team.volt", "background"], [".mid small", "color", ".mid", "background"],
  [".state.paused", "color", ".state.paused", "background"], [".state.live", "color", ".state.live", "background"],
  [".clock.urgent small", "color", ".clock.urgent", "background"], ["#arena .led", "fill", ".feed", "background"],
  ["#arena .led.live", "fill", ".feed", "background"], ["#arena .led2", "fill", ".feed", "background"],
  ["#arena .osd text", "fill", ".feed", "background"], ["#arena .nm", "fill", ".feed", "background"],
  [".caster .who", "color", ".caster .who", "background"], [".mhead small:last-child", "color", ".side", "background", true],
  [".stats small", "color", ".stats", "background"], [".tb", "color", ".tb", "background"],
  [".pi", "color", ".pi", "background"], [".branch", "color", ".tb", "background"],
  [".act", "color", ".tb", "background"], [".act kbd", "color", ".tb", "background"],
  [".cd", "color", ".tb", "background"], [".tabs", "color", ".tabs", "background"],
  [".fi", "color", ".fi", "background"], [".fi.ts", "color", ".fi.ts", "background"],
  [".fi.kotlin", "color", ".fi.kotlin", "background"], [".fi.python", "color", ".fi.python", "background"],
  [".fi.csharp", "color", ".fi.csharp", "background"], [".probs", "color", ".tabs", "background"],
  [".probs.clear", "color", ".tabs", "background"], [".tid", "color", ".ticket", "background"],
  [".sev", "color", ".sev", "background"], [".stamp", "color", ".stamp", "background"],
  [".rep", "color", ".ticket", "background"], [".symptom", "color", ".ticket", "background", true],
  [".ide.won .tid", "color", ".ide.won .ticket", "background"],
  [".ide.won .rep", "color", ".ide.won .ticket", "background"],
  [".ide.won .symptom", "color", ".ide.won .ticket", "background", true],
  [".code", "color", ".ide", "background"], [".ln .n", "color", ".ln.cur", "background"],
  [".ln.cur .n", "color", ".ln.cur", "background"], [".t-kw", "color", ".ln.cur", "background"],
  [".t-str", "color", ".ln.cur", "background"], [".t-num", "color", ".ln.cur", "background"],
  [".t-fn", "color", ".ln.cur", "background"], [".t-com", "color", ".ln.cur", "background"],
  [".sb", "color", ".sb", "background"], [".sb .tier", "color", ".sb", "background"],
  [".pop", "color", ".ide", "background", true], [".pop.neg", "color", ".ide", "background", true],
  [".who.sky", "color", ".who.sky", "background"], [".who.volt", "color", ".who.volt", "background"],
  [".who.sky kbd", "color", ".who.sky", "background"], [".who.volt kbd", "color", ".who.volt", "background"],
  [".freeze b", "color", ".freeze b", "background", true], [".freeze small", "color", ".ide", "background"],
  [".rrow small", "color", ".side", "background"], [".rrow.pro small", "color", ".side", "background"],
  [".kick", "color", ":root", "--bg"], [".title .kick,.end .kick", "color", ".title .kick,.end .kick", "background"],
  [".end .kick:has(.dot.ok)", "color", ".end .kick:has(.dot.ok)", "background"],
  [".title h1 span", "color", ":root", "--bg", true], [".lead", "color", ":root", "--bg"],
  [".lead", "color", ".end", "background"], [".go", "color", ".go", "background", true],
  [".go", "color", ".go:hover", "background", true],
  [".modes button", "color", ".modes button", "background"],
  [".modes button", "color", ".modes button:not([aria-checked=\"true\"]):hover", "background"],
  [".modes button i", "color", ".modes button", "background", true],
  [".modes button b", "color", ".modes button", "background", true],
  [".modes button:not([aria-checked=\"true\"]):hover i", "color", ".modes button:not([aria-checked=\"true\"]):hover", "background", true],
  [".modes button b", "color", ".modes button:not([aria-checked=\"true\"]):hover", "background", true],
  [".modes button[aria-checked=\"true\"]", "color", ".modes button[aria-checked=\"true\"]", "background"],
  [".modes button[aria-checked=\"true\"] i", "color", ".modes button[aria-checked=\"true\"]", "background"],
  [".modes button[aria-checked=\"true\"] b", "color", ".modes button[aria-checked=\"true\"]", "background"],
  [".rec", "color", ":root", "--bg"], [".keys", "color", ":root", "--bg"], ["li::before", "color", ".tr", "background"],
  ["li span", "color", ".tr", "background"], ["li.me", "color", ".tr", "background"],
  ["li.me span,li.me::before", "color", ".tr", "background"], ["li.none", "color", ".tr", "background"],
  [".count small", "color", ":root", "--bg", true], [".count b", "color", ".count .slash", "background", true],
  [".count b", "color", ":root", "--overlay-bg", true],
  [".count b.go2", "color", ".count:has(b.go2) .slash", "background", true],
  [".count b.go2", "color", ":root", "--overlay-bg", true],
  [".end .tot b", "color", ".end", "background", true], [".end .tot small", "color", ".end", "background", true],
  [".tot.duel b.sky", "color", ".end", "background", true], [".tot.duel b.volt", "color", ".end", "background", true],
  [".facts small", "color", ".facts div", "background"], ["html,body", "color", ".facts div", "background", true],
  [".save p", "color", ".end", "background"], [".save input", "color", ".save input", "background", true],
  [".op .kick", "color", ".op", "background"], [".op select,.op input:not([type])", "color", ".op select,.op input:not([type])", "background"],
  [".opnote", "color", ".op", "background"]
].map(([selector, property, backgroundSelector, backgroundProperty, large = false]) => ({
  selector, property, backgroundSelector, backgroundProperty, large
}));

test("every stylesheet text color meets WCAG AA on its declared background", () => {
  const whiteText = [".state.paused", ".clock.urgent small", ".sev", ".title .kick,.end .kick", ".fi.ts", ".count b", ".count b.go2"];
  whiteText.forEach(selector => assert.equal(resolve(valueFor(selector, "color")).toLowerCase(), "#fff", `${selector} must remain white`));

  const covered = new Set(pairs.map(pair => `${pair.selector}|${pair.property}`));
  const declarations = rules.flatMap(rule => Object.entries(rule.declarations)
    .filter(([property, value]) => ["color", "fill"].includes(property) && !["transparent", "inherit", "currentColor"].includes(value))
    .map(([property]) => `${rule.selectors.join(",")}|${property}`));
  assert.deepEqual([...new Set(declarations.filter(declaration => !covered.has(declaration)))], [], "Add a contrast pair for each new text color in style.css");

  const failures = pairs.flatMap(pair => {
    const foreground = color(valueFor(pair.selector, pair.property));
    let background = color(valueFor(pair.backgroundSelector, pair.backgroundProperty));
    if (background.length === 4) background = composite(background, color(root["--bg"]));
    const actual = ratio(foreground, background);
    const minimum = pair.large ? 3 : 4.5;
    return actual >= minimum ? [] : [`${pair.selector}: ${actual.toFixed(2)}:1 (needs ${minimum}:1)`];
  });
  assert.deepEqual(failures, [], failures.join("\n"));
});