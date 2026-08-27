import type { MetadataRoute } from "next"
import { corvexFetch, storePath } from "@/lib/corvex/client"
import type { StoreProductListResponse } from "@/lib/types/store"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://levelsevin.com"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ]

  try {
    const data = await corvexFetch<StoreProductListResponse>(storePath("/products"), {
      searchParams: { limit: 100 },
      next: { revalidate: 3600 },
    })
    const productRoutes: MetadataRoute.Sitemap = (data?.products ?? []).map((p) => ({
      url: `${SITE_URL}/products/${p.handle}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
    return [...staticRoutes, ...productRoutes]
  } catch {
    return staticRoutes
  }
}
