import type { Metadata } from "next";

/**
 * Metadata for a top-level page. Next merges `openGraph` and `twitter` shallowly,
 * so a page that sets only a title and description still shares the homepage's
 * og:url, og:title and twitter:title; this gives each page its own.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const shareTitle = `${title} | Hans Amoguis`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title: shareTitle,
      description,
      siteName: "Hans Amoguis Portfolio",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      site: "@hansamoguis",
      creator: "@hansamoguis",
      title: shareTitle,
      description,
    },
  };
}
