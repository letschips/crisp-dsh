const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

test("styles use no CSS backdrop blur", () => {
  // In a translucent Obsidian window, a backdrop-filter inside the workspace
  // makes Chromium keep stale frames and sample the empty window behind it:
  // the sidebars ghost and dark halos surround the header capsules. Native
  // window vibrancy already blurs the wallpaper, so the plugin relies on its
  // semi-opaque fills instead.
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  const declarations = css.match(/(?:-webkit-)?backdrop-filter\s*:[^;]+;/g) || [];
  assert.deepEqual(declarations, []);
});
