import { NextRequest, NextResponse } from 'next/server'
import { CorvexApiError } from '@/lib/corvex/client'
import { buildCategoryList, fetchAllActiveProducts, findCategoryBySlug, sortProducts } from '@/lib/corvex/categories'
import type { ProductCategory, ProductSortOption, StoreProductListResponse } from '@/lib/types/store'

/**
 * GET /api/bff/categories/[slug]
 *
 * Public — derives the category + its products from product tags (see
 * lib/corvex/categories.ts for why this doesn't proxy to Corvex's own
 * /categories/[slug] endpoint).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const searchParams = request.nextUrl.searchParams
  const sort = (searchParams.get('sort') as ProductSortOption) || undefined
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const limit = Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20)

  try {
    const def = findCategoryBySlug(slug)
    if (!def) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    const allProducts = await fetchAllActiveProducts()
    const category = buildCategoryList(allProducts).find(c => c.slug === slug) as ProductCategory & { product_count: number }

    const matching = sortProducts(allProducts.filter(p => p.tags?.includes(def.tag)), sort)
    const total = matching.length
    const start = (page - 1) * limit
    const products = matching.slice(start, start + limit)

    const response: { category: ProductCategory } & StoreProductListResponse = {
      category,
      products,
      total,
      page,
      pageSize: limit,
    }
    return NextResponse.json(response)
  } catch (error) {
    if (error instanceof CorvexApiError) {
      return NextResponse.json(error.body, { status: error.status })
    }
    console.error('BFF category detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
