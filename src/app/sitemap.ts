import type { MetadataRoute } from "next";
import { env } from "@/lib/config/env";
import { searchVehicles } from "@/repositories/vehicles";
import { listDealers } from "@/repositories/dealers";
import { vehicleHref, dealerHref } from "@/lib/routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.NEXT_PUBLIC_APP_URL;

  const staticRoutes = ["", "/cars", "/dealers", "/sell-my-car", "/pricing", "/how-it-works", "/about", "/contact"].map(
    (path) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 }),
  );

  const [vehicles, dealers] = await Promise.all([
    searchVehicles({}, "newest", 1, 1000),
    listDealers(),
  ]);

  const vehicleRoutes = vehicles.items.map((v) => ({
    url: `${base}${vehicleHref(v)}`,
    lastModified: v.publishedAt ?? v.createdAt,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));

  const dealerRoutes = dealers.map((d) => ({
    url: `${base}${dealerHref(d.slug)}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...vehicleRoutes, ...dealerRoutes];
}
