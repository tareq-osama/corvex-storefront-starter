import type { Metadata } from "next";
import { ProductDetailPageClient } from "@/components/store/product-detail-page-client";
import { CorvexApiError, corvexFetch, storePath } from "@/lib/corvex/client";
import type {
  StoreProductDetailResponse,
  StoreProductListResponse,
} from "@/lib/types/store";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://levelsevin.com";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const data = await corvexFetch<StoreProductListResponse>(
      storePath("/products"),
      {
        searchParams: { limit: 100 },
        next: { revalidate: 3600 },
      },
    );
    return (data?.products ?? []).map((p) => ({ handle: p.handle }));
  } catch {
    return [];
  }
}

async function getInitialProduct(
  handle: string,
): Promise<StoreProductDetailResponse | null | undefined> {
  try {
    return await corvexFetch<StoreProductDetailResponse>(
      storePath(`/products/${handle}`),
      {
        next: {
          revalidate: 10,
          tags: [`product:${handle}`],
        },
      },
    );
  } catch (error) {
    if (error instanceof CorvexApiError && error.status === 404) {
      return null;
    }
    console.error("Product detail preload failed:", error);
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const data = await getInitialProduct(handle);
  const product = data?.product;
  if (!product) return {};

  const title = product.name;
  const description = product.subtitle
    ? `${product.name} — ${product.subtitle}. من LEVELSEVIN`
    : `${product.name} — فستان سهرة من LEVELSEVIN`;
  const image = product.thumbnail_url;

  return {
    title,
    description,
    alternates: { canonical: `/products/${handle}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: image ? [{ url: image, alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const initialData = await getInitialProduct(handle);
  const product = initialData?.product ?? null;

  const productSchema = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.subtitle ?? product.name,
        image: product.thumbnail_url,
        brand: { "@type": "Brand", name: "LEVELSEVIN" },
        dateModified: product.updated_at,
        offers: {
          "@type": "Offer",
          price: product.price.toFixed(2),
          priceCurrency: product.currency || "TRY",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/products/${handle}`,
          seller: { "@type": "Organization", name: "LEVELSEVIN" },
        },
      }
    : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      <ProductDetailPageClient
        handle={handle}
        initialData={initialData ?? undefined}
        initialNotFound={initialData === null}
      />
    </>
  );
}
