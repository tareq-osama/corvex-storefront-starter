import { NextRequest, NextResponse } from 'next/server'
import { corvexFetch, storePath, CorvexApiError } from '@/lib/corvex/client'
import { fetchAllActiveProducts, findCategoryBySlug, sortProducts } from '@/lib/corvex/categories'
import type { ProductSortOption, StoreProductListResponse } from '@/lib/types/store'

/**
 * GET /api/bff/products
 *
 * Public — proxies to Corvex's product listing endpoint for most filters.
 * The `category` param is a special case: our categories are derived from
 * product tags (see lib/corvex/categories.ts), not real Corvex-side
 * categories, so Corvex has nothing to filter by. When `category` matches
 * one of our known tag-derived slugs, filter/sort/paginate here instead of
 * forwarding it to Corvex.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const categorySlug = searchParams.get('category')
  const knownCategory = categorySlug ? findCategoryBySlug(categorySlug) : undefined

  if (knownCategory) {
    const sort = (searchParams.get('sort') as ProductSortOption) || undefined
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20)
    const featuredOnly = searchParams.get('featured') === 'true'

    try {
      const allProducts = await fetchAllActiveProducts()
      let matching = allProducts.filter((p) => p.tags?.includes(knownCategory.tag))
      if (featuredOnly) matching = matching.filter((p) => p.is_featured)
      matching = sortProducts(matching, sort)

      const total = matching.length
      const start = (page - 1) * limit
      const products = matching.slice(start, start + limit)

      const response: StoreProductListResponse = { products, total, page, pageSize: limit }
      return NextResponse.json(response)
    } catch (error) {
      if (error instanceof CorvexApiError) {
        return NextResponse.json(error.body, { status: error.status })
      }
      console.error('BFF products list (category) error:', error)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
  }

  try {
    const data = await corvexFetch<StoreProductListResponse>(storePath('/products'), {
      searchParams: Object.fromEntries(searchParams),
    })
    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof CorvexApiError) {
      return NextResponse.json(error.body, { status: error.status })
    }
    console.error('BFF products list error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
