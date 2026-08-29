/**
 * Categories come from Corvex's real `product_categories` table via its
 * public `/categories` endpoints — set up per workspace in the vendor
 * dashboard (Store > Categories), not hardcoded here. A brand-new workspace
 * with no categories configured yet will simply show none; there's nothing
 * to import from source.
 */
import { corvexFetch, storePath } from '@/lib/corvex/client'
import type { ProductCategory, ProductSortOption, StoreProductListResponse } from '@/lib/types/store'

export async function fetchCategories(): Promise<(ProductCategory & { product_count: number })[]> {
  const data = await corvexFetch<{ categories: (ProductCategory & { product_count: number })[] }>(
    storePath('/categories')
  )
  return data.categories
}

export async function fetchCategoryWithProducts(
  slug: string,
  opts: { sort?: ProductSortOption; page?: number; limit?: number } = {}
): Promise<({ category: ProductCategory & { product_count: number } } & StoreProductListResponse) | null> {
  try {
    return await corvexFetch<{ category: ProductCategory & { product_count: number } } & StoreProductListResponse>(
      storePath(`/categories/${slug}`),
      { searchParams: { sort: opts.sort, page: opts.page, limit: opts.limit } }
    )
  } catch {
    return null
  }
}
