// app/sitemap.ts
import type { MetadataRoute } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const models = await getCatalogWithActivePrices();

  const staticRoutes = [
    "",
    "/models",
    "/pricelist",
    "/simulator",
    "/compare",
    "/promo",
    "/news",
    "/lokasi",
    "/bengkel",
    "/privacy",
    "/tos",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const productRoutes = models.flatMap((m) => [
    {
      url: `${baseUrl}/product/${m.slug}`,
      lastModified: new Date(m.latestPriceUpdate),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    ...m.variants.map((v) => ({
      url: `${baseUrl}/product/${m.slug}/${v.slug}`,
      lastModified: new Date(v.priceUpdatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ]);

  return [...staticRoutes, ...productRoutes];
}