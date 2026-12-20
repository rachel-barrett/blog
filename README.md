# blog.rachelbarrett.co.uk

Source for [Rae's Interests](https://blog.rachelbarrett.co.uk), built with
[Eleventy](https://www.11ty.dev) + [pandoc](https://pandoc.org) and hosted on GitHub Pages.

## Run locally

Requires Node (version in `.nvmrc`) and pandoc (version in `.pandoc-version`).

```sh
npm install
npm start        # http://localhost:8080, rebuilds on save (rerun to refresh the search index)
npm test         # full build + check that every old WordPress URL still exists
npm run check-sync  # check published posts match their sources in the private writing repo
```

## Writing a post

To publish (or republish) a post from the private writing repo, run

```sh
npm run publish-post -- /path/to/private-repo/<Folder>/<slug>.md [--categories a,b] [--dry-run]
```

It writes `src/posts/<slug>/index.md` (the source after the same steps `check-sync` checks:
notes after the separator, page breaks and the title heading removed) and copies the images the
post uses and `<slug>.pdf` if it sits next to the source. A new post gets front matter with the
title, the current time as its date, a description taken from its opening (check it) and
categories from `--categories`, or else from the source's folder name. An existing post keeps
its front matter, except that `date:` is set to now until the post is on `origin/main` (so it
ends up as the time you publish), and `updated:` is set after that if the body changed. It never commits or pushes.

To write a post by hand instead, create `src/posts/<slug>/index.md`. It's published at `/<slug>/`. Put images in
the same folder and reference them by filename.

```yaml
---
title: "My Post"
date: 2027-01-15T10:00:00Z     # publication date shown on the post
description: "One-sentence summary for search results and social previews."
categories: ["mathematics"]    # slugs from src/_data/categoryList.js
---
```

Put `<!--more-->` where the summary on the home page should end ("Continue reading →"),
the same marker WordPress used. Pandoc ignores it when building PDFs, so it can live in your
private source files too.

If the opening is a slow build-up, put `<!--teaser-->` where the summary should start instead:
the home page then shows "…" followed by the text from there up to `<!--more-->`. Or write the
summary by hand as `teaser: "…"` (Markdown) in the front matter, which `check-sync` ignores.
Either way "Continue reading →" goes to the top of the post, not to the `<!--more-->` point.

The body is pandoc Markdown, the same dialect as the PDFs: `$maths$`, `[^footnotes]`,
tables and figures. Maths is rendered to MathML, so no JavaScript is needed.

To offer a PDF version, copy the LaTeX PDF built in the private repo to
`src/posts/<slug>/<slug>.pdf`. The post then shows a "PDF version" link (opening in a new tab),
and the file is published at `/pdf/<slug>.pdf`. `robots.txt` keeps search engines out of `/pdf/`,
so the PDFs aren't indexed as duplicates of the posts.

Pushing to `main` deploys the site. The push is the publication event.

## Layout

| Path | What it is |
|---|---|
| `src/posts/` | Posts, one folder each |
| `src/pages/` | About, Books, Contact |
| `src/_includes/` | Layouts (`base.njk`, `post.njk`, `filter-bar.njk`, …) |
| `src/css/style.css` | All styling |
| `src/_data/` | Site metadata, categories, redirects for renamed URLs |
| `src/static/` | Copied to the site root unchanged (CNAME, robots.txt, old `/wp-content/` images) |
| `legacy-urls.txt` | Every URL the WordPress site had; the build fails if one disappears |
| `timestamps/` | OpenTimestamps publication proofs (written by CI; see its README) |

## Keeping in sync with the private writing repo

Posts are written in a separate private repo and copied here when published.
`npm run check-sync` checks that every post here still matches its source there: text
(after removing notes, page breaks and the title) and images, byte for byte.

It reads the private repo's location from a git-ignored `.private-repo` file containing
the path, or from `PRIVATE_REPO=…`, or from an argument:
`npm run check-sync -- /path/to/repo`.

## Search

[Pagefind](https://pagefind.app) builds a static search index into `_site/pagefind/` after
each build, so search runs in the browser with no server. Old WordPress search links
(`/?s=term`) still work.

## Proof of publication dates

See [`timestamps/README.md`](timestamps/README.md). In short, every change to a post is
hashed and anchored in Bitcoin via OpenTimestamps. Each new post is also saved to the
Wayback Machine, and the repo is archived by Software Heritage. CI commits to
`timestamps/`, so run `git pull` before your next push.

## Analytics

Visitor stats use [GoatCounter](https://www.goatcounter.com): no cookies and no personal
data, so no consent banner is needed. Set `goatcounter` in `src/_data/site.js` to your site
code. The script is only included in real builds, never in the local preview. To stop your
own visits being counted on a device, visit `https://blog.rachelbarrett.co.uk/#toggle-goatcounter` once
in that browser.

## Copyright

© Rachel Barrett. All rights reserved: see [`LICENSE`](LICENSE). The content may not be
used for text and data mining or AI training; `src/static/robots.txt` also asks AI
training crawlers to stay away.
