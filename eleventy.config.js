import { execFileSync, spawn } from "node:child_process";
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import rssPlugin from "@11ty/eleventy-plugin-rss";
import categoryList from "./src/_data/categoryList.js";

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

function pandoc(markdown, resourcePath) {
  return new Promise((resolve, reject) => {
    const proc = spawn("pandoc", [
      "--from", "markdown",
      "--to", "html5",
      "--mathml",              // maths rendered natively by the browser, no JS
      "--wrap", "none",
      "--section-divs",
      "--resource-path", resourcePath,
    ]);
    let out = "", err = "";
    proc.stdout.on("data", (d) => (out += d));
    proc.stderr.on("data", (d) => (err += d));
    proc.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(err))));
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
