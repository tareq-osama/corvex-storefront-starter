import type { Metadata } from "next"
import { ProductLandingPageClient } from "@/components/store/product-landing-page-client"
import { CorvexApiError, corvexFetch, storePath } from "@/lib/corvex/client"
import type { StoreProductDetailResponse } from "@/lib/types/store"

async function getInitialProduct(handle: string): Promise<StoreProductDetailResponse | null | undefined> {
  try {
    return await corvexFetch<StoreProductDetailResponse>(storePath(`/products/${handle}`), {
      next: {
        revalidate: 10,
        tags: [`product:${handle}`],
      },
    })
  } catch (error) {
    if (error instanceof CorvexApiError && error.status === 404) {
      return null
    }

    console.error("Product landing preload failed:", error)
    return undefined
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>
}): Promise<Metadata> {
  const { handle } = await params
  const data = await getInitialProduct(handle)
  const product = data?.product

  if (!product) {
    return {
      title: "Product landing preview",
      robots: { index: false, follow: false },
    }
  }

  return {
    title: `${product.name} landing preview`,
    description: product.subtitle ?? `${product.name} product landing page preview.`,
    robots: { index: false, follow: false },
  }
}

export default async function ProductLandingPreviewPage({
  params,
}: {
  params: Promise<{ handle: string }>
}) {
  const { handle } = await params
  const initialData = await getInitialProduct(handle)

  return (
    <ProductLandingPageClient
      handle={handle}
      initialData={initialData ?? undefined}
      initialNotFound={initialData === null}
    />
  )
}
