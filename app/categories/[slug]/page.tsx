import type { Metadata } from "next"
import { CategoryPageClient } from "@/components/store/category-page-client"
import { buildCategoryList, fetchAllActiveProducts, findCategoryBySlug, sortProducts } from "@/lib/corvex/categories"
import type { ProductCategory, StoreProductListResponse } from "@/lib/types/store"

const PAGE_SIZE = 20

async function getInitialCategory(
  slug: string
): Promise<({ category: ProductCategory } & StoreProductListResponse) | null> {
  const def = findCategoryBySlug(slug)
  if (!def) return null

  try {
    const allProducts = await fetchAllActiveProducts()
    const category = buildCategoryList(allProducts).find((c) => c.slug === slug) as
      | (ProductCategory & { product_count: number })
      | undefined
    if (!category) return null

    const matching = sortProducts(allProducts.filter((p) => p.tags?.includes(def.tag)))
    const products = matching.slice(0, PAGE_SIZE)

    return { category, products, total: matching.length, page: 1, pageSize: PAGE_SIZE }
  } catch (error) {
    console.error("Category preload failed:", error)
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const data = await getInitialCategory(slug)
  if (!data) return {}

  // Length categories ("فساتين طويلة"/"فساتين قصيرة") already say "فساتين" —
  // only color categories ("ذهبي"، "فضي"، ...) need it prefixed.
  const categoryLabel = data.category.name.includes("فساتين")
    ? data.category.name
    : `فساتين سهرة ${data.category.name}`

  const title = categoryLabel
  const description =
    data.category.description ??
    `تسوّقي ${categoryLabel} من LEVELSEVIN — ${data.total} تصميمًا بتطريز يدوي، لإطلالة استثنائية في كل مناسبة.`

  return {
    title,
    description,
    alternates: { canonical: `/categories/${slug}` },
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const initialData = await getInitialCategory(slug)

  return <CategoryPageClient slug={slug} initialData={initialData} />
}
