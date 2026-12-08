// Fails if any built page has a quote mark facing the wrong way.
//
// Pandoc turns straight quotes ('like this') into curly ones by pairing them up. When a post
// mixes straight and curly quotes (e.g. 'tagged product’), the pairing can go wrong and an
// opening quote comes out as a closing one: "from the ’untagged’ versions". That mistake always
// looks the same in the output, a closing quote (’ or ”) straight after a space or an opening
// bracket, so this checks the built HTML for exactly that.
//
// To allow a genuine leading apostrophe (’90s, ’til), add the word to ALLOWED.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const OUT = "_site";
const ALLOWED = [/* e.g. "’90s" */];

const pages = readdirSync(OUT, { recursive: true })
  .filter((f) => f.endsWith(".html") && !f.startsWith("pagefind"));

const problems = [];
for (const page of pages) {
  const text = readFileSync(path.join(OUT, page), "utf8")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, "")                // text only (a quote right after a tag still counts:
    .replace(/&nbsp;|&#160;/g, " ");         //  removing the tag leaves it after the space/bracket)
  for (const m of text.matchAll(/(^|[\s(\[{—–\-\/])([’”])(\S{1,20})/g)) {
    const word = m[2] + m[3];
    if (ALLOWED.some((a) => word.startsWith(a))) continue;
    const at = m.index + m[1].length;
    const context = text.slice(Math.max(0, at - 30), at + 30).replace(/\s+/g, " ").trim();
    problems.push(`${page.replace(/(^|\/)index\.html$/, "") || "/"}: “…${context}…”`);
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} backwards quote mark(s) (a closing quote used to open a quotation).`);
  console.error(`  Usually a post mixes straight ' and curly ‘ ’ quotes: make each pair the same style.\n`);
  console.error("  " + [...new Set(problems)].join("\n  "));
  process.exit(1);
}
console.log(`✓ No backwards quote marks in ${pages.length} pages.`);
