// Tiny syntax highlighter for one line of code. Returns safe HTML.
window.highlight = (() => {
  const KW = {
    js: "function const let var return if else for of in while async await new true false null undefined class",
    ts: "function const let var return if else for of in while async await new true false null undefined class number string boolean",
    kotlin: "fun val var return if else for in when class true false null object data private public",
    python: "def return if else elif for in not and or lambda True False None class import from raise while",
    csharp: "public private static void int string bool var return if else foreach in new true false null class const List"
  };
  const sets = Object.fromEntries(Object.entries(KW).map(([k, v]) => [k, new Set(v.split(" "))]));
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const re = /(\/\/.*$)|(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\s*\()|\b([A-Za-z_]\w*)\b/g;
  return (line, lang) => {
    const kw = sets[lang] || sets.js;
    let out = "", last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      const [tok, c1, c2, str, num, call, word] = m;
      if (c1 || (c2 && lang === "python")) out += `<span class="t-com">${esc(tok)}</span>`;
      else if (c2) out += esc(tok);
      else if (str) out += `<span class="t-str">${esc(tok)}</span>`;
      else if (num) out += `<span class="t-num">${esc(tok)}</span>`;
      else if (call) out += kw.has(call) ? `<span class="t-kw">${esc(call)}</span>` : `<span class="t-fn">${esc(call)}</span>`;
      else if (word) out += kw.has(word) ? `<span class="t-kw">${esc(word)}</span>` : esc(word);
      last = m.index + tok.length;
      if (tok.length === 0) re.lastIndex++;
    }
    return out + esc(line.slice(last));
  };
})();
