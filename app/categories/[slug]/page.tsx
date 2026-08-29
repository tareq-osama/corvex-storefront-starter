import type { Metadata } from "next"
import { CategoryPageClient } from "@/components/store/category-page-client"
import { fetchCategoryWithProducts } from "@/lib/corvex/categories"

const PAGE_SIZE = 20

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const data = await fetchCategoryWithProducts(slug, { page: 1, limit: PAGE_SIZE })
  if (!data) return {}

  const title = data.category.name
  const description = data.category.description ?? `Shop ${data.category.name} — ${data.total} products.`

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
  const initialData = await fetchCategoryWithProducts(slug, { page: 1, limit: PAGE_SIZE })

  return <CategoryPageClient slug={slug} initialData={initialData} />
}
