import { NextResponse } from 'next/server'
import { CorvexApiError } from '@/lib/corvex/client'
import { fetchCategories } from '@/lib/corvex/categories'
import type { StoreCategoryListResponse } from '@/lib/types/store'

/**
 * GET /api/bff/categories
 *
 * Public — proxies to Corvex's real `/categories` endpoint.
 */
export async function GET() {
  try {
    const categories: StoreCategoryListResponse['categories'] = await fetchCategories()
    return NextResponse.json({ categories })
  } catch (error) {
    if (error instanceof CorvexApiError) {
      return NextResponse.json(error.body, { status: error.status })
    }
    console.error('BFF categories list error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
