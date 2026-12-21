import { defineConfig } from "vite";
import { SHARE_IMAGE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./shared/site.js";
import { configuredOrigin, headTags, siteJsonLd, withHeadTags } from "./shared/seo.js";

/** The address written into the built page: the server's setting, else the site's own domain. */
const origin = configuredOrigin(process.env) || SITE_URL;

/** The home page's <head> tags, from the same source the server uses for every other page. */
const pageMeta = {
  name: "rentacarr-page-meta",
  transformIndexHtml: (html) =>
    withHeadTags(
      html,
      headTags({ title: SITE_TITLE, description: SITE_DESCRIPTION, url: `${origin}/`, image: origin + SHARE_IMAGE, jsonLd: siteJsonLd(origin) }),
    ),
};

// React's JSX is compiled by Vite's own esbuild, so no extra plugin is needed.
export default defineConfig(({ command }) => ({
  plugins: [pageMeta],
  esbuild: { jsx: "automatic" },
  // While developing, class names carry their file name ("Header-module__link__x1y2") so a class in the page
  // can be traced to its CSS file; scripts/check-design.mjs finds elements by these names.
  css: { modules: { localsConvention: "camelCaseOnly", ...(command === "serve" ? { generateScopedName: "[name]__[local]__[hash:base64:4]" } : {}) } },
  build: { target: "es2022", sourcemap: false },
}));
