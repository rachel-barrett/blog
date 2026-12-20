// Copies a post from the private writing repo into src/posts/<slug>/, ready to review and push.
//
// Usage:
//   npm run publish-post -- <path/to/source.md> [--categories a,b] [--dry-run]
//
// The slug is the source's filename (so it matches what check-sync.js looks for). The script:
//   - writes src/posts/<slug>/index.md: front matter + the body, after the same publish steps
//     check-sync applies (drop notes after the separator, page breaks and the title heading)
//   - copies every local image the post references, and <slug>.pdf if it sits next to the source
//
// New post: front matter gets the title from the source's heading, today's date, a description
// taken from the opening (edit it before pushing) and categories from --categories, or else from
// the source's folder name (e.g. Computer_Science → computer-science).
// Existing post: its front matter is kept. If it's already published (on origin/main), `updated:`
// is set to now when the body changed; if not, `date:` is set to now, as it isn't live yet.
//
// It never commits or pushes: pushing to main is the publication event.

import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, statSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { toPublished, titleOf, imagesIn } from "./publish-transform.js";
import categoryList from "../src/_data/categoryList.js";

const POSTS = "src/posts";

// --- Arguments
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const [value] = args.splice(i, 2).slice(1);
  return value ?? "";
};
// Without a "--" before them, npm keeps flags for itself (`npm run publish-post x.md --dry-run`)
// and passes them only as npm_config_* environment variables, so read those too.
const envFlag = (name) => {
  const value = process.env[`npm_config_${name}`];
  return value === undefined || value === "" || value === "false" ? undefined : value;
};
const dryRun = (args.includes("--dry-run") && args.splice(args.indexOf("--dry-run"), 1)) || envFlag("dry_run") !== undefined;
const categoriesArg = flag("--categories") ?? envFlag("categories");
const source = args[0];

const fail = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};
const usage = "Usage: npm run publish-post -- <path/to/source.md> [--categories a,b] [--dry-run]";
if (!source) fail(usage);
if (args.length > 1) fail(`Unexpected argument(s): ${args.slice(1).join(" ")}. Put "--" before the options, or npm keeps them for itself.\n  ${usage}`);
if (!existsSync(source) || !source.endsWith(".md")) fail(`${source} is not a Markdown file`);

const sourceDir = path.dirname(source);
const slug = path.basename(source, ".md");
const postDir = path.join(POSTS, slug);
const indexFile = path.join(postDir, "index.md");
const raw = readFileSync(source, "utf8");
const body = toPublished(raw);
const notes = [];
const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");

if (!body.includes("<!--more-->")) notes.push("No <!--more--> marker: add one to the source where the home-page summary should end.");

// --- Front matter
let frontMatter;
if (existsSync(indexFile)) {
  const existing = readFileSync(indexFile, "utf8");
  const parts = existing.split("---\n");
  frontMatter = parts[1];
  const oldBody = parts.slice(2).join("---\n").replace(/^\n+/, "").trimEnd() + "\n";
  if (!isPublished(indexFile)) {
    // Not live yet: the publication date is whenever it's finally pushed, so keep it current.
    frontMatter = frontMatter.replace(/^date:.*$/m, `date: ${now}`);
    console.log(`Updating ${indexFile} (not on origin/main yet, so date: is now ${now})`);
  } else if (oldBody !== body) {
    frontMatter = /^updated:.*$/m.test(frontMatter)
      ? frontMatter.replace(/^updated:.*$/m, `updated: ${now}`)
      : frontMatter.replace(/^(date:.*)$/m, `$1\nupdated: ${now}`);
    console.log(`Updating ${indexFile} (body changed; updated: ${now})`);
  } else {
    console.log(`${indexFile}: body unchanged`);
  }
} else {
  const title = titleOf(raw);
  if (!title) fail(`${source} has no "# Title" heading to take the title from`);

  const valid = new Set(categoryList.map((c) => c.slug));
  const categories = categoriesArg
    ? categoriesArg.split(",").map((c) => c.trim()).filter(Boolean)
    : [path.basename(path.resolve(sourceDir)).toLowerCase().replace(/[_\s]+/g, "-")];
  const unknown = categories.filter((c) => !valid.has(c));
  if (unknown.length) fail(`Unknown categor${unknown.length > 1 ? "ies" : "y"} ${unknown.join(", ")}: pass --categories with slugs from src/_data/categoryList.js (${[...valid].join(", ")})`);

  frontMatter =
    `title: ${JSON.stringify(title)}\n` +
    `date: ${now}\n` +
    `description: ${JSON.stringify(describe(body))}\n` +
    `categories: ${JSON.stringify(categories)}\n`;
  console.log(`Creating ${indexFile}`);
  notes.push("Check the generated description (search results and social previews) in the front matter.");
}

// --- Files to copy: referenced images, and the PDF if there is one
const copies = imagesIn(body).map((img) => [path.join(sourceDir, img), path.join(postDir, img)]);
const pdf = source.replace(/\.md$/, ".pdf");
if (existsSync(pdf)) {
  copies.push([pdf, path.join(postDir, `${slug}.pdf`)]);
  if (statSync(pdf).mtimeMs < statSync(source).mtimeMs) notes.push(`${pdf} is older than its source: rebuild it with make, then rerun this.`);
} else {
  notes.push("No PDF next to the source, so the post won't have a \"PDF version\" link.");
}
for (const [from] of copies) if (!existsSync(from)) fail(`${from} is referenced by the post but doesn't exist`);

// --- Write
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
if (!dryRun) {
  mkdirSync(postDir, { recursive: true });
  writeFileSync(indexFile, `---\n${frontMatter}---\n\n${body}`);
}
for (const [from, to] of copies) {
  if (existsSync(to) && sha(from) === sha(to)) continue;
  console.log(`Copying ${from} → ${to}`);
  if (!dryRun) copyFileSync(from, to);
}

if (existsSync(postDir)) {
  const keep = new Set(["index.md", ...copies.map(([, to]) => path.basename(to))]);
  const extra = readdirSync(postDir).filter((f) => !keep.has(f));
  if (extra.length) notes.push(`Files in ${postDir} the post no longer uses (remove them if so): ${extra.join(", ")}`);
}

if (dryRun) console.log("\n(dry run: nothing written)");
for (const n of notes) console.log(`! ${n}`);
console.log(`\nNext: npm start to preview http://localhost:8080/${slug}/, npm test, npm run check-sync,\nthen git pull, commit and push to main to publish.`);

// Whether the post has been pushed to main, i.e. published (pushing to main deploys the site).
function isPublished(file) {
  try {
    execFileSync("git", ["cat-file", "-e", `origin/main:${file}`], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// A plain-text summary of the opening (up to <!--more-->, or the first paragraph), for search
// results and social previews.
function describe(md) {
  const opening = md.includes("<!--more-->") ? md.split("<!--more-->")[0] : md.split(/\n\s*\n/)[0];
  const text = opening
    .replace(/^_Started [^_]*_\s*$/m, "")
    .replace(/\[\^[^\]]+\]/g, "") // footnote references
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // links and images
    .replace(/[*_`$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 160) return text;
  return text.slice(0, 160).replace(/\s+\S*$/, "") + "…";
}
