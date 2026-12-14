import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/uz", "/ru", "/en", "/uz/works", "/ru/works", "/en/works"],
        disallow: [
          "/uz/admin",
          "/ru/admin",
          "/en/admin",
          "/uz/dashboard",
          "/ru/dashboard",
          "/en/dashboard",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}