// Keeps the page's <head> right while the visitor moves around the site: title, description, canonical
// address, share tags and whether search engines may index it. The tags and texts come from
// shared/seo.js, the same source the server uses for the first load (api/seo.js).
import { useEffect } from "react";
import { SHARE_IMAGE, SITE_DESCRIPTION } from "../../shared/site.js";
import { absolute, isPrivatePath, pageTitle } from "../../shared/seo.js";

export interface PageMeta {
  /** Page title without the site name; leave out for the home page. */
  title?: string;
  description?: string;
  /** Share picture (a listing's first photo); the site's picture when left out. */
  image?: string;
  /** Pages that must not be indexed (not found, private). Private addresses are never indexed anyway. */
  noindex?: boolean;
}

/** The address the visitor opened first: the server wrote structured data for that page only. */
const firstPath = window.location.pathname;

function setTag(selector: string, create: () => HTMLElement, attribute: string, value: string) {
  let tag = document.head.querySelector<HTMLElement>(selector);
  if (!tag) {
    tag = create();
    document.head.appendChild(tag);
  }
  tag.setAttribute(attribute, value);
}

const newMeta = (key: "name" | "property", value: string) => () => {
  const tag = document.createElement("meta");
  tag.setAttribute(key, value);
  return tag;
};

const newCanonical = () => {
  const tag = document.createElement("link");
  tag.rel = "canonical";
  return tag;
};

/** Whether a structured data block fits the page: WebSite on the home page, Car on a listing. */
function belongsTo(script: HTMLScriptElement, pathname: string) {
  try {
    const type = (JSON.parse(script.textContent ?? "") as { "@type"?: string })["@type"];
    return pathname === "/" ? type === "WebSite" : /^\/elan\/[^/]+$/.test(pathname) && type === "Car";
  } catch {
    return false;
  }
}

export function usePageMeta({ title, description = SITE_DESCRIPTION, image = SHARE_IMAGE, noindex }: PageMeta) {
  useEffect(() => {
    const { origin, pathname } = window.location;
    const url = absolute(origin, pathname);
    const fullTitle = pageTitle(title);
    const picture = absolute(origin, image);
    document.title = fullTitle;
    setTag('meta[name="description"]', newMeta("name", "description"), "content", description);
    setTag('link[rel="canonical"]', newCanonical, "href", url);
    setTag('meta[property="og:title"]', newMeta("property", "og:title"), "content", fullTitle);
    setTag('meta[property="og:description"]', newMeta("property", "og:description"), "content", description);
    setTag('meta[property="og:url"]', newMeta("property", "og:url"), "content", url);
    setTag('meta[property="og:image"]', newMeta("property", "og:image"), "content", picture);
    const hidden = noindex || isPrivatePath(pathname);
    const robots = document.head.querySelector('meta[name="robots"]');
    if (hidden) setTag('meta[name="robots"]', newMeta("name", "robots"), "content", "noindex");
    else robots?.remove();
    // Structured data is written by the server for the first page only: the site on "/", a car on a
    // listing. Any other page (or a later page) drops what index.html brought with it.
    document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]').forEach((script) => {
      if (pathname !== firstPath || !belongsTo(script, pathname)) script.remove();
    });
  }, [title, description, image, noindex]);
}
