import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config/site";
import { allPosts } from "@/lib/journal";
import { TOP100_LISTS } from "@/components/top100/lists";
import { allListings, listingPath } from "@/lib/listings";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base,                                        changeFrequency: "weekly",  priority: 1.0 },
    { url: `${base}/community`,                         changeFrequency: "weekly",  priority: 0.8 },
    { url: `${base}/brands-that-pay-fitness-creators`,  changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100`,                           changeFrequency: "monthly", priority: 0.9 },
    ...TOP100_LISTS.map((l) => ({
      url: `${base}${l.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${base}/top-50-fitness-influencers-vancouver`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/directory`,                         changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`,                             changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`,                           changeFrequency: "yearly",  priority: 0.3 },
    { url: `${base}/terms`,                             changeFrequency: "yearly",  priority: 0.3 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = allPosts().map((p) => ({
    url: `${base}/${p.slug}`,
    lastModified: new Date(p.updated_at ?? p.published_at ?? p.created_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const listingRoutes: MetadataRoute.Sitemap = allListings().map((l) => ({
    url: `${base}${listingPath(l)}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...blogRoutes, ...listingRoutes];
}
