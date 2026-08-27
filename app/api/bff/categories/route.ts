import { NextResponse } from 'next/server'
import { CorvexApiError } from '@/lib/corvex/client'
import { buildCategoryList, fetchAllActiveProducts } from '@/lib/corvex/categories'
import type { StoreCategoryListResponse } from '@/lib/types/store'

/**
 * GET /api/bff/categories
 *
 * Public — derives categories from product tags (see lib/corvex/categories.ts
 * for why this doesn't proxy to Corvex's own /categories endpoint).
 */
export async function GET() {
  try {
    const products = await fetchAllActiveProducts()
    const categories: StoreCategoryListResponse['categories'] = buildCategoryList(products)
    return NextResponse.json({ categories })
  } catch (error) {
    if (error instanceof CorvexApiError) {
      return NextResponse.json(error.body, { status: error.status })
    }
    console.error('BFF categories list error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
