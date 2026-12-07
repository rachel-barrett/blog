// "serve" when previewing locally with `npm start`, "build" for real builds.
const runMode = process.env.ELEVENTY_RUN_MODE;

export default {
  isProduction: runMode === "build",
  title: "Rae's Interests",
  description: "A blog where I write about whatever interests me, which is usually related to either Category Theory or Evolution.",
  url: "https://blog.rachelbarrett.co.uk",
  tagline: "Writing about whatever interests me, usually category theory or evolution",
  author: "Rachel Barrett",
  lang: "en-GB",
  repo: "https://github.com/rachel-barrett/blog",

  // Contact address shown on the About page. Stored split up and assembled by a
  // little JavaScript so simple email harvesters don't find it. Use a forwarding
  // alias you can delete and replace if it ever attracts spam.
  email: { user: "hello", domain: "rachelbarrett.co.uk" },

  // GoatCounter (https://www.goatcounter.com) site code: privacy-friendly visitor stats with no
  // cookies, so no consent banner is needed. E.g. "rachelbarrett" for rachelbarrett.goatcounter.com.
  // Leave empty to disable. Only added to production builds, never the local preview (npm start).
  goatcounter: "rachelbarrett",

  profiles: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/rachel-barrett-a18b04128/" },
    { name: "Reddit", url: "https://www.reddit.com/user/rlb53/" },
  ],
};
