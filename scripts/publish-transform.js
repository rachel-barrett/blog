// The steps that turn a source file from the private writing repo into a post body.
// Shared by publish-post.js (which applies them) and check-sync.js (which checks them),
// so the two can't drift apart.

export const SEPARATOR = "- - - - - - - - - -";

// Index of the title heading line(s) in `lines` (ATX "# Title" or setext "Title\n===="),
// as [start, count], or null if the file doesn't start with one.
function titleHeading(lines) {
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  if (lines[i]?.startsWith("# ")) return [i, 1];
  if (/^=+$/.test(lines[i + 1]?.trim() ?? "")) return [i, 2];
  return null;
}

// What a private source file should look like once published: drop the notes after the
// separator, drop LaTeX-only page breaks, drop the title heading.
export function toPublished(md) {
  md = md.split(SEPARATOR)[0];
  md = md.replace(/^\\(pagebreak|newpage|clearpage)\s*$\n?/gm, "");
  const lines = md.split("\n");
  const heading = titleHeading(lines);
  if (heading) lines.splice(...heading);
  return lines.join("\n").replace(/^\n+/, "").trimEnd() + "\n";
}

// The title from the source's title heading, or null.
export function titleOf(md) {
  const lines = md.split("\n");
  const heading = titleHeading(lines);
  if (!heading) return null;
  return lines[heading[0]].replace(/^#\s+/, "").trim();
}

// Local images a Markdown body references, e.g. ![caption](diagram.svg).
export const imagesIn = (md) =>
  [...new Set([...md.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]))]
    .filter((src) => !/^[a-z]+:/i.test(src))
    .sort();
