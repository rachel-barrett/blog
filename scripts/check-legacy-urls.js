// Fails if any URL from the old WordPress site no longer exists in the built site.
// This is what keeps old links, bookmarks and search rankings working.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const OUT = "_site";
const urls = readFileSync("legacy-urls.txt", "utf8")
  .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

const missing = urls.filter((u) => {
  const p = path.join(OUT, decodeURIComponent(u));
  return !(u.endsWith("/") ? existsSync(path.join(p, "index.html")) : existsSync(p));
});

if (missing.length) {
  console.error(`✗ ${missing.length} legacy URL(s) missing from ${OUT}/:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ All ${urls.length} legacy URLs present.`);
