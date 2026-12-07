import { existsSync } from "node:fs";
import path from "node:path";

// Applies to every post in src/posts/<slug>/index.md
export default {
  layout: "post.njk",
  // Same URLs as WordPress: https://blog.rachelbarrett.co.uk/<slug>/
  permalink: (data) => `/${data.page.fileSlug}/`,
  eleventyComputed: {
    // LaTeX PDF of the post, if src/posts/<slug>/<slug>.pdf exists. Published at /pdf/<slug>.pdf,
    // a folder robots.txt keeps search engines out of, so it isn't treated as duplicate content.
    pdfUrl: (data) => {
      const slug = data.page.fileSlug;
      return existsSync(path.join(path.dirname(data.page.inputPath), `${slug}.pdf`)) ? `/pdf/${slug}.pdf` : null;
    },
  },
};
