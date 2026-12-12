export interface JsonCrumb {
  name: string;
  item: string;
}

export function colomboNoon(isoDate: string): string {
  return `${isoDate}T12:00:00+05:30`;
}

export function breadcrumbList(crumbs: JsonCrumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };
}

export function websiteGraph(input: {
  url: string;
  name: string;
  description: string;
  lang: string;
  authorName: string;
  authorUrl: string;
  logoUrl: string;
  logoWidth: number;
  logoHeight: number;
}) {
  const organizationId = new URL("#organization", input.url).href;
  const websiteId = new URL("#website", input.url).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: input.name,
        url: input.url,
        description: input.description,
        logo: {
          "@type": "ImageObject",
          url: input.logoUrl,
          width: input.logoWidth,
          height: input.logoHeight,
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: input.name,
        url: input.url,
        description: input.description,
        inLanguage: input.lang,
        publisher: { "@id": organizationId },
        author: {
          "@type": "Person",
          name: input.authorName,
          url: input.authorUrl,
        },
      },
    ],
  };
}

export function articleGraph(input: {
  canonical: string;
  headline: string;
  description: string;
  published: string;
  authorName: string;
  authorUrl: string;
  publisherName: string;
  publisherUrl: string;
  publisherLogo: string;
  imageUrl: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  section?: string;
  keywords: string[];
  lang: string;
  crumbs: JsonCrumb[];
}) {
  const article: Record<string, unknown> = {
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    datePublished: colomboNoon(input.published),
    dateModified: colomboNoon(input.published),
    author: {
      "@type": "Person",
      name: input.authorName,
      url: input.authorUrl,
    },
    publisher: {
      "@type": "Organization",
      name: input.publisherName,
      url: input.publisherUrl,
      logo: {
        "@type": "ImageObject",
        url: input.publisherLogo,
      },
    },
    image: {
      "@type": "ImageObject",
      url: input.imageUrl,
      ...(input.imageWidth ? { width: input.imageWidth } : {}),
      ...(input.imageHeight ? { height: input.imageHeight } : {}),
      ...(input.imageAlt ? { caption: input.imageAlt } : {}),
    },
    mainEntityOfPage: input.canonical,
    inLanguage: input.lang,
    isAccessibleForFree: true,
  };
  if (input.section) article.articleSection = input.section;
  if (input.keywords.length > 0) article.keywords = input.keywords.join(", ");

  return {
    "@context": "https://schema.org",
    "@graph": [article, breadcrumbList(input.crumbs)],
  };
}

export function webPageGraph(input: {
  canonical: string;
  name: string;
  description: string;
  lang: string;
  siteName: string;
  siteUrl: string;
  crumbs: JsonCrumb[];
}) {
  const page = {
    "@type": "WebPage",
    name: input.name,
    description: input.description,
    url: input.canonical,
    inLanguage: input.lang,
    isPartOf: {
      "@type": "WebSite",
      name: input.siteName,
      url: input.siteUrl,
    },
  };
  return {
    "@context": "https://schema.org",
    "@graph": input.crumbs.length > 0 ? [page, breadcrumbList(input.crumbs)] : [page],
  };
}
