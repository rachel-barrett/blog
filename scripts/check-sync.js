// Checks every published post against its source in the private writing repo.
//
// For each src/posts/<slug>/index.md, finds <slug>.md in the private repo, applies the
// same steps used when publishing (drop the notes after the separator, drop LaTeX-only
// page breaks, drop the title heading) and compares the result with the post body.
// Also compares every image the post references, byte for byte.
//
// Usage:
//   npm run check-sync                      # private repo path read from .private-repo
//   npm run check-sync -- /path/to/repo     # or pass it explicitly
//   PRIVATE_REPO=/path/to/repo npm run check-sync
//
// .private-repo is git-ignored so the local path never ends up in this public repo.

import { readFileSync, existsSync, readdirSync, globSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const POSTS = "src/posts";
const SEPARATOR = "- - - - - - - - - -";

const privateRepo =
  process.argv[2] ||
  process.env.PRIVATE_REPO ||
  (existsSync(".private-repo") ? readFileSync(".private-repo", "utf8").trim() : "");

if (!privateRepo || !existsSync(privateRepo)) {
  console.error("Private repo not found. Put its path in .private-repo, set PRIVATE_REPO, or pass it as an argument.");
  process.exit(2);
}

// The publish transform: what a private source file should look like once published.
function toPublished(md) {
  md = md.split(SEPARATOR)[0];
  md = md.replace(/^\\(pagebreak|newpage|clearpage)\s*$\n?/gm, "");
  const lines = md.split("\n");
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  if (lines[i]?.startsWith("# ")) lines.splice(i, 1);
  else if (/^=+$/.test(lines[i + 1]?.trim() ?? "")) lines.splice(i, 2);
  return lines.join("\n").replace(/^\n+/, "").trimEnd() + "\n";
}

const bodyOf = (file) => readFileSync(file, "utf8").split("---\n").slice(2).join("---\n").replace(/^\n+/, "").trimEnd() + "\n";
const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const imagesIn = (md) => [...new Set([...md.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]))].sort();

// Index the private repo's Markdown files by filename.
const sources = new Map();
for (const f of globSync("**/*.md", { cwd: privateRepo, exclude: (p) => /(^|\/)(\.git|node_modules)$/.test(p) })) {
  const slug = path.basename(f, ".md");
  if (!sources.has(slug)) sources.set(slug, []);
  sources.get(slug).push(path.join(privateRepo, f));
}

let problems = 0;
const slugs = readdirSync(POSTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

for (const slug of slugs) {
  const postDir = path.join(POSTS, slug);
  const found = sources.get(slug) ?? [];
  if (found.length !== 1) {
    console.log(`✗ ${slug}: ${found.length ? `several sources found (${found.join(", ")})` : "no source found in private repo"}`);
    problems++;
    continue;
  }
  const src = found[0];
  const issues = [];

  // Text
  const pub = bodyOf(path.join(postDir, "index.md")).split("\n");
  const priv = toPublished(readFileSync(src, "utf8")).split("\n");
  if (pub.join("\n") !== priv.join("\n")) {
    const n = Math.max(pub.length, priv.length);
    const differing = [];
    for (let i = 0; i < n; i++) if (pub[i] !== priv[i]) differing.push(i);
    // Show the text around the first character that differs on the first differing line.
    const i = differing[0];
    const a = priv[i] ?? "<end of file>", b = pub[i] ?? "<end of file>";
    let c = 0;
    while (c < a.length && a[c] === b[c]) c++;
    const around = (s) => (c > 40 ? "…" : "") + s.slice(Math.max(0, c - 40), c + 60) + (s.length > c + 60 ? "…" : "");
    issues.push(
      `text differs on ${differing.length} line(s); first at line ${i + 1}:\n` +
      `      private: ${around(a)}\n` +
      `      public:  ${around(b)}`
    );
  }

  // Images
  const referenced = imagesIn(pub.join("\n"));
  for (const img of referenced) {
    const a = path.join(path.dirname(src), img);
    const b = path.join(postDir, img);
    if (!existsSync(a)) issues.push(`${img} missing from private repo`);
    else if (!existsSync(b)) issues.push(`${img} missing from public repo`);
    else if (sha(a) !== sha(b)) issues.push(`${img} differs`);
  }
  // PDF: must match the private repo's PDF (built from the same source) byte for byte
  const pdfName = `${slug}.pdf`;
  const privPdf = src.replace(/\.md$/, ".pdf");
  const pubPdf = path.join(postDir, pdfName);
  if (existsSync(privPdf) || existsSync(pubPdf)) {
    if (!existsSync(privPdf)) issues.push(`${pdfName} missing from private repo`);
    else if (!existsSync(pubPdf)) issues.push(`${pdfName} missing from public repo`);
    else if (sha(privPdf) !== sha(pubPdf)) issues.push(`${pdfName} differs`);
  }

  const unreferenced = readdirSync(postDir).filter((f) => f !== "index.md" && f !== pdfName && !referenced.includes(f));
  if (unreferenced.length) issues.push(`unreferenced files in post folder: ${unreferenced.join(", ")}`);

  if (issues.length) {
    problems++;
    console.log(`✗ ${slug}:\n    ${issues.join("\n    ")}`);
  } else {
    console.log(`✓ ${slug}`);
  }
}

console.log(problems ? `\n${problems} of ${slugs.length} posts out of sync.` : `\nAll ${slugs.length} posts in sync.`);
process.exit(problems ? 1 : 0);
