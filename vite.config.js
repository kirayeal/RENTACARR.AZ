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
export default defineConfig({
  plugins: [pageMeta],
  esbuild: { jsx: "automatic" },
  css: { modules: { localsConvention: "camelCaseOnly" } },
  build: { target: "es2022", sourcemap: false },
});
