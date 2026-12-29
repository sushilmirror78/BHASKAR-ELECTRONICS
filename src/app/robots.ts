import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bhaskarelectronics.in";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/bhaskarelectronicsCNTRL", "/bhaskarelectronicsCNTRL/", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
