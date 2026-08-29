import { NextRequest, NextResponse } from 'next/server'
import { CorvexApiError } from '@/lib/corvex/client'
import { fetchCategoryWithProducts } from '@/lib/corvex/categories'
import type { ProductSortOption } from '@/lib/types/store'

/**
 * GET /api/bff/categories/[slug]
 *
 * Public — proxies to Corvex's real `/categories/[slug]` endpoint.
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
    const result = await fetchCategoryWithProducts(slug, { sort, page, limit })
    if (!result) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof CorvexApiError) {
      return NextResponse.json(error.body, { status: error.status })
    }
    console.error('BFF category detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
