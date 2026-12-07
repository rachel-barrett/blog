// Applies to every post in src/posts/<slug>/index.md
export default {
  layout: "post.njk",
  // Same URLs as WordPress: https://blog.rachelbarrett.co.uk/<slug>/
  permalink: (data) => `/${data.page.fileSlug}/`,
};
