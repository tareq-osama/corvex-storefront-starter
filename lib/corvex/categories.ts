/**
 * Corvex's public store API only exposes a read-only `/categories` endpoint
 * (no MCP tool or write endpoint exists to create ProductCategory rows for
 * this workspace). Until that's available, categories for this storefront
 * are derived from product tags instead of a real backend table.
 */
import { corvexFetch, storePath } from '@/lib/corvex/client'
import type { ProductCategory, ProductSortOption, StoreProduct, StoreProductListResponse } from '@/lib/types/store'

interface CategoryDefinition {
  slug: string
  tag: string
  name: string
  description: string
}

export const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  { slug: 'gold', tag: 'ذهبي', name: 'ذهبي', description: 'فساتين سهرة بدرجات الذهبي الفاخرة' },
  { slug: 'silver', tag: 'فضي', name: 'فضي', description: 'فساتين سهرة بلمسات فضية أنيقة' },
  { slug: 'black', tag: 'اسود', name: 'أسود', description: 'فساتين سهرة سوداء كلاسيكية' },
  { slug: 'white', tag: 'ابيض', name: 'أبيض', description: 'فساتين سهرة بيضاء ناصعة' },
  { slug: 'short', tag: 'قصير', name: 'فساتين قصيرة', description: 'فساتين سهرة بقصات قصيرة عصرية' },
  { slug: 'long', tag: 'طويل', name: 'فساتين طويلة', description: 'فساتين سهرة طويلة وكلاسيكية' },
]

export async function fetchAllActiveProducts(): Promise<StoreProduct[]> {
  const data = await corvexFetch<StoreProductListResponse>(storePath('/products'), {
    searchParams: { limit: 100 },
  })
  return data.products
}

export function buildCategoryList(products: StoreProduct[]): (ProductCategory & { product_count: number })[] {
  return CATEGORY_DEFINITIONS.map((def, index) => {
    const matches = products.filter(p => p.tags?.includes(def.tag))
    return {
      id: index + 1,
      company_id: matches[0]?.company_id ?? 0,
      name: def.name,
      slug: def.slug,
      description: def.description,
      thumbnail_url: matches[0]?.thumbnail_url ?? null,
      parent_id: null,
      sort_order: index,
      is_active: true,
      created_at: matches[0]?.created_at ?? new Date(0).toISOString(),
      product_count: matches.length,
    }
  })
}

export function findCategoryBySlug(slug: string) {
  return CATEGORY_DEFINITIONS.find(def => def.slug === slug)
}

export function sortProducts(products: StoreProduct[], sort?: ProductSortOption): StoreProduct[] {
  const sorted = [...products]
  switch (sort) {
    case 'oldest':
      return sorted.sort((a, b) => a.created_at.localeCompare(b.created_at))
    case 'price_asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price_desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'name_asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    case 'name_desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name, 'ar'))
    case 'newest':
    default:
      return sorted.sort((a, b) => b.created_at.localeCompare(a.created_at))
  }
}
