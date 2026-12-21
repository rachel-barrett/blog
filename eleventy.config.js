import { execFileSync, spawn } from "node:child_process";
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import rssPlugin from "@11ty/eleventy-plugin-rss";
import categoryList from "./src/_data/categoryList.js";
import site from "./src/_data/site.js";

// ---------------------------------------------------------------------------
// Pandoc renders all Markdown, so posts look the same as the PDFs built from
// the same sources. The version is pinned in .pandoc-version (CI installs
// exactly that version; locally we warn if yours differs).
// ---------------------------------------------------------------------------
const PANDOC_VERSION = readFileSync(".pandoc-version", "utf8").trim();
const localPandoc = execFileSync("pandoc", ["--version"], { encoding: "utf8" }).split("\n")[0];
if (!localPandoc.endsWith(PANDOC_VERSION)) {
  console.warn(`[blog] Expected pandoc ${PANDOC_VERSION}, found "${localPandoc}". Output may differ from CI.`);
}

// Directly adjacent footnote markers would read as one number ("45"); separate them ("4,5").
const tidyFootnotes = (html) =>
  html.replace(/(<\/sup><\/a>)(?=<a [^>]*class="footnote-ref")/g, "$1<sup>,</sup>");

function pandoc(markdown, resourcePath) {
  return new Promise((resolve, reject) => {
    const proc = spawn("pandoc", [
      "--from", "markdown",
      "--to", "html5",
      "--mathml",              // maths rendered natively by the browser, no JS
      "--wrap", "none",
      "--section-divs",
      "--resource-path", resourcePath,
      "--lua-filter", "scripts/heading-anchors.lua",
      "--lua-filter", "scripts/dedupe-footnotes.lua",
    ]);
    let out = "", err = "";
    proc.stdout.on("data", (d) => (out += d));
    proc.stderr.on("data", (d) => (err += d));
    proc.on("close", (code) => (code === 0 ? resolve(tidyFootnotes(out)) : reject(new Error(err))));
    proc.stdin.end(markdown);
  });
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function (eleventyConfig) {
  // Markdown → HTML via pandoc (overrides Eleventy's built-in markdown-it).
  eleventyConfig.addExtension("md", {
    compile(inputContent, inputPath) {
      const dir = path.dirname(inputPath);
      return async () => pandoc(inputContent, dir);
    },
  });

  eleventyConfig.addPlugin(rssPlugin);

  // Images that sit next to a post are copied alongside its output page.
  eleventyConfig.addPassthroughCopy("src/**/*.{png,svg,jpg,jpeg,gif,webp}", { mode: "html-relative" });
  // Files served exactly as-is from the site root (CNAME, robots.txt, old /wp-content/ image URLs).
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  // Each post's PDF (src/posts/<slug>/<slug>.pdf) is published at /pdf/<slug>.pdf
  eleventyConfig.addPassthroughCopy({ "src/posts/*/*.pdf": "pdf" });
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addWatchTarget("src/css");

  eleventyConfig.addFilter("readableDate", (d) => dateFmt.format(d));
  eleventyConfig.addFilter("isoDate", (d) => d.toISOString());
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v).replaceAll("</", "<\\/"));
  eleventyConfig.addFilter("byCategory", (posts, slug) => posts.filter((p) => (p.data.categories || []).includes(slug)));
  eleventyConfig.addFilter("byWpTag", (posts, tag) => posts.filter((p) => (p.data.wpTags || []).includes(tag)));
  eleventyConfig.addFilter("categoryName", (slug) => categoryList.find((c) => c.slug === slug)?.name ?? slug);
  // Small Markdown snippets (e.g. preserved comments) rendered with the same pandoc.
  eleventyConfig.addFilter("markdown", (md) =>
    execFileSync("pandoc", ["--from", "markdown", "--to", "html5", "--mathml", "--wrap", "none"], { input: md, encoding: "utf8" })
  );

  // The "#" links next to subheadings are for the website; leave them out of the RSS feed.
  eleventyConfig.addFilter("stripHeadingAnchors", (html) => html.replace(/<a class="heading-anchor"[^>]*>#<\/a>/g, ""));

  // ---- <!--more--> support (as on WordPress) --------------------------------
  // On the post page the marker becomes an anchor, so old ".../#more-1381" links still land in the right place.
  eleventyConfig.addFilter("moreAnchor", (html, wpId) =>
    html.replace("<!--more-->", `<span id="${wpId ? `more-${wpId}` : "more"}"></span>`)
  );
  // On listing pages, show only the part before the marker. Returns "" if the post has no marker.
  // A <!--teaser--> marker before it makes the teaser start there instead of at the top, with a
  // leading "…" to show it isn't the start of the post (for posts whose opening is a slow build-up).
  const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "source", "col", "wbr"]);
  // The opening tags still open at the end of an HTML fragment, outermost first.
  const openTags = (html) => {
    const open = [];
    for (const [raw, close, name] of html.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?>/g)) {
      const tag = name.toLowerCase();
      if (VOID.has(tag)) continue;
      if (close) { const j = open.findLastIndex((t) => t.tag === tag); if (j !== -1) open.splice(j); }
      else open.push({ tag, raw });
    }
    return open;
  };
  const TEASER_START = "<!--teaser-->";
  const teaserStartsLater = (html) => {
    const s = html.indexOf(TEASER_START), i = html.indexOf("<!--more-->");
    return s !== -1 && i !== -1 && s < i;
  };
  eleventyConfig.addFilter("teaserStartsLater", teaserStartsLater);
  eleventyConfig.addFilter("teaser", (html, url) => {
    const i = html.indexOf("<!--more-->");
    if (i === -1) return "";
    let part = html.slice(0, i);
    if (teaserStartsLater(html)) {
      // The marker can sit mid-paragraph; reopen the tags it sits inside.
      const s = html.indexOf(TEASER_START);
      part = openTags(html.slice(0, s)).map((t) => t.raw).join("") + "…" + html.slice(s + TEASER_START.length, i).trimStart();
    }
    part = part
      .replace(/ id="[^"]*"/g, "")                // avoid duplicate ids when several teasers share a page
      .replace(/href="#/g, `href="${url}#`)       // footnote links point at the full post
      .replace(/(src|href)="(?![a-z][a-z0-9+.-]*:|\/|#)/gi, `$1="${url}`); // relative images/links resolve from the post's folder
    // The marker can sit mid-paragraph; close any tags left open.
    return part.trimEnd() + openTags(part).reverse().map((t) => `</${t.tag}>`).join("");
  });

  // Images marked {.inline-svg} in Markdown are replaced by the SVG file's contents, so links
  // inside the drawing work and it can use the page's colours (e.g. the About page map).
  eleventyConfig.addTransform("inline-svg", function (html) {
    if (!this.page.outputPath?.endsWith(".html") || !html.includes("inline-svg")) return html;
    return html.replace(/<img\b[^>]*\bclass="[^"]*\binline-svg\b[^"]*"[^>]*>/g, (tag) => {
      const src = tag.match(/\bsrc="([^"]+)"/)[1];
      const cls = tag.match(/\bclass="([^"]*)"/)[1];
      const style = tag.match(/\bstyle="([^"]*)"/)?.[1] ?? "";
      const svg = readFileSync(path.join(path.dirname(this.page.inputPath), src), "utf8").replace(/<\?xml[^>]*>\s*/, "");
      return svg.replace(/<svg\b/, `<svg class="${cls}" style="${style}"`);
    });
  });

  // Links to other sites open in a new tab; links within the blog stay in the same tab.
  const siteHost = new URL(site.url).host;
  eleventyConfig.addTransform("external-links", function (html) {
    if (!this.page.outputPath?.endsWith(".html")) return html;
    return html.replace(/<a\s([^>]*)>/g, (tag, attrs) => {
      const href = attrs.match(/\bhref="(https?:\/\/[^"]+)"/)?.[1];
      if (!href || new URL(href).host === siteHost || /\btarget=/.test(attrs)) return tag;
      const rel = attrs.match(/\brel="([^"]*)"/);
      if (rel) {
        const values = new Set(rel[1].split(/\s+/).filter(Boolean)).add("noopener");
        attrs = attrs.replace(rel[0], `rel="${[...values].join(" ")}"`);
      } else {
        attrs += ' rel="noopener"';
      }
      return `<a ${attrs} target="_blank">`;
    });
  });

  // ---- Previous / next post links -------------------------------------------
  // `posts` is newest first, so "previous" (older) is the next item in the list.
  const link = (p) => (p ? { url: p.url, title: p.data.title } : null);
  const neighbours = (posts, url) => {
    const i = posts.findIndex((p) => p.url === url);
    return { prev: link(posts[i + 1]), next: link(posts[i - 1]) };
  };
  eleventyConfig.addFilter("neighbours", neighbours);
  // Neighbours within each of the post's categories, for browsing one category at a time.
  eleventyConfig.addFilter("categoryNeighbours", (posts, url, cats = []) =>
    Object.fromEntries(cats.map((slug) => [slug, {
      name: categoryList.find((c) => c.slug === slug)?.name ?? slug,
      ...neighbours(posts.filter((p) => (p.data.categories || []).includes(slug)), url),
    }]))
  );

  // "2017–2026" for the copyright notice: first post to most recent post or update.
  eleventyConfig.addFilter("copyrightYears", (posts) => {
    const years = posts.flatMap((p) => [p.date, p.data.updated].filter(Boolean).map((d) => new Date(d).getUTCFullYear()));
    const [first, last] = [Math.min(...years), Math.max(...years)];
    return first === last ? `${first}` : `${first}–${last}`;
  });

  // All published posts, newest first.
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/posts/*/index.md").sort((a, b) => b.date - a.date)
  );

  // WordPress tags (separate from Eleventy's internal "tags" so they can't clash with collection names).
  eleventyConfig.addCollection("tagList", (api) => {
    const all = new Set();
    for (const p of api.getFilteredByGlob("src/posts/*/index.md")) (p.data.wpTags || []).forEach((t) => all.add(t));
    return [...all].sort();
  });

  // GitHub Pages serves /feed/ from feed/index.html. Copying after the build keeps
  // Eleventy's HTML post-processing from touching the XML.
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    mkdirSync(path.join(dir.output, "feed"), { recursive: true });
    copyFileSync(path.join(dir.output, "feed.xml"), path.join(dir.output, "feed", "index.html"));
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
