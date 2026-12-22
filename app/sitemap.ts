import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config/site";
import { isNetworkOpen } from "@/lib/creators/network";
import { createAdminClient } from "@/lib/supabase/server";

// The sitemap reads live data (published deal editions, whether the creator
// browse is open), so it must not be frozen at build time.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base,                                        changeFrequency: "weekly",  priority: 1.0 },
    { url: `${base}/for-brands`,                        changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/creators`,                          changeFrequency: "monthly", priority: 0.9 },
        { url: `${base}/community`,                         changeFrequency: "daily",   priority: 0.8 },
    { url: `${base}/deals`,                             changeFrequency: "weekly",  priority: 0.9 },
    { url: `${base}/brands-that-pay-fitness-creators`,  changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100`,                           changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/measure-up`,                        changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/top-100-fitness-influencers`,       changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-gyms`,                      changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-fitness-retreats`,          changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-hyrox-athletes`,            changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-online-fitness-coaches`,    changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-recovery-spaces`,           changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-run-clubs`,                 changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-health-food-stores`,        changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/top-100-nutritionists`,             changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/about`,                             changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacy`,                           changeFrequency: "yearly",  priority: 0.3 },
    { url: `${base}/terms`,                             changeFrequency: "yearly",  priority: 0.3 },
  ];

  // The creator browse enters the sitemap only once it holds real profiles.
  if (await isNetworkOpen()) {
    staticRoutes.push({
      url: `${base}/creators/network`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const supabase = createAdminClient();

  const [postsRes, digestsRes] = await Promise.all([
    supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .eq("is_published", true),
    supabase
      .from("dr_weekly_digests")
      .select("week_slug, published_at")
      .eq("status", "published"),
  ]);

  const blogRoutes: MetadataRoute.Sitemap = (postsRes.data ?? []).map((p) => ({
    url: `${base}/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const dealRoutes: MetadataRoute.Sitemap = (digestsRes.data ?? []).map((d) => ({
    url: `${base}/deals/${d.week_slug}`,
    lastModified: d.published_at ? new Date(d.published_at) : undefined,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...blogRoutes, ...dealRoutes];
}
