// Loads the browser scripts into a plain object that stands in for `window`.
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
module.exports = function load(...files) {
  const window = {};
  const ctx = vm.createContext({ window });
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
  return window;
};
