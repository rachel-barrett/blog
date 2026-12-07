// Old WordPress attachment pages (/<image-slug>/) → the post that shows the image.
// GitHub Pages can't send real 301s, so each becomes a tiny page with
// <link rel="canonical"> + <meta http-equiv="refresh">, which search engines follow.
// Add an entry here whenever you rename a URL.
export default [
  { from: "/visualising-addition/", to: "/the-real-numbers/" },
  { from: "/visualising-multiplication/", to: "/the-real-numbers/" },
  { from: "/the-category-of-types/", to: "/anonymous-algebraic-data-types/" },
  { from: "/tagged-product-and-tagged-union/", to: "/anonymous-algebraic-data-types/" },
  { from: "/software-testing-word-wall/", to: "/classifying-software-testing/" },
  { from: "/branch-service/", to: "/classifying-software-testing/" },
  { from: "/compound-service/", to: "/classifying-software-testing/" },
  { from: "/leaf-service/", to: "/classifying-software-testing/" },
  { from: "/the-fair-exchange-rate-2/", to: "/the-fair-exchange-rate/" },
  { from: "/graph-of-e-against-v/", to: "/the-fair-exchange-rate/" },
  { from: "/my-interests-map/", to: "/about/" },
  // The old Jetpack contact form page; contact details now live on the About page.
  { from: "/contact/", to: "/about/#get-in-touch" },
];
