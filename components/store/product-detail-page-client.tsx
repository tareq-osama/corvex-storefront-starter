"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { ImageGallery } from "@/components/store/image-gallery"
import { PriceDisplay } from "@/components/store/price-display"
import { ProductGrid } from "@/components/store/product-grid"
import { VariantSelector } from "@/components/store/variant-selector"
import { useProduct } from "@/lib/hooks/use-products"
import { useProductLiveSync } from "@/lib/hooks/use-live-sync"
import { useCartContext } from "@/components/store/cart-context"
import { useAddToCart } from "@/lib/hooks/use-cart"
import { getProductAccent } from "@/lib/product-accent"
import { getProductMedia } from "@/lib/product-media"
import { normalizeProductDescriptionHtml } from "@/lib/product-description"
import { Download, Unlock, Sparkles, ArrowLeft, Package, ShoppingCart, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { getLocale } from "@/lib/locale"
import type { ProductVariant, StoreProductDetailResponse } from "@/lib/types/store"
import type { DownloadFile, MyDownloadsResponse } from "@/lib/types/account"

const TYPE_LABELS: Record<string, string> = {
  digital: "Digital",
  package: "Package",
  gated_content: "Gated Content",
  physical: "Physical Product",
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface ProductDetailPageClientProps {
  handle: string
  initialData?: StoreProductDetailResponse
  initialNotFound?: boolean
}

export function ProductDetailPageClient({
  handle,
  initialData,
  initialNotFound = false,
}: ProductDetailPageClientProps) {
  const router = useRouter()
  useProductLiveSync({ handle })
  const { data, isLoading, error } = useProduct(handle, initialData)
  const { addItem, isAdding } = useCartContext()
  const buyNowMutation = useAddToCart()
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [addError, setAddError] = useState<string | null>(null)
  const [isBuyingNow, setIsBuyingNow] = useState(false)

  const [downloadAccess, setDownloadAccess] = useState<{
    productId: number
    purchased: boolean
    files: DownloadFile[]
  } | null>(null)

  // Claim state (for free digital products)
  const [isClaiming, setIsClaiming] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)

  const product = data?.product ?? null
  const meta = getProductAccent(product)
  const relatedProducts = data?.relatedProducts ?? []
  const productId = product?.id ?? null
  const isDigital = product?.type === "digital" || product?.type === "gated_content"
  const descriptionHtml = useMemo(
    () => normalizeProductDescriptionHtml(product?.description),
    [product?.description],
  )
  const purchased = isDigital && downloadAccess?.productId === productId
    ? downloadAccess.purchased
    : false
  const downloadFiles = isDigital && downloadAccess?.productId === productId
    ? downloadAccess.files
    : []

  useEffect(() => {
    if (!handle || !productId || !isDigital) {
      return
    }

    let isCurrent = true
    fetch(`/api/bff/products/${handle}/my-downloads`)
      .then(r => r.ok ? r.json() : null)
      .then((d: MyDownloadsResponse | null) => {
        if (!isCurrent) return
        if (d?.purchased) {
          setDownloadAccess({
            productId,
            purchased: true,
            files: d.files ?? [],
          })
        } else {
          setDownloadAccess({
            productId,
            purchased: false,
            files: [],
          })
        }
      })
      .catch(() => {
        if (!isCurrent) return
        setDownloadAccess({
          productId,
          purchased: false,
          files: [],
        })
      })

    return () => {
      isCurrent = false
    }
  }, [handle, productId, isDigital])

  if (isLoading && !data) {
    return (
      <div className="site-container py-10 md:py-16">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          <Skeleton className="aspect-square rounded-[32px]" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-32 mt-6" />
            <Skeleton className="h-12 w-full rounded-full mt-4" />
          </div>
        </div>
      </div>
    )
  }

  if (initialNotFound || error || !product) {
    return (
      <div className="site-container py-24 text-center">
        <h1 className="font-display font-bold text-graphite text-2xl">Product not found</h1>
        <p className="text-sm text-graphite/50 mt-2">
          This product is unavailable or has been removed from the catalog.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-deep-teal text-mineral-white text-sm font-semibold hover:bg-crystal-aqua hover:text-graphite transition-colors"
        >
          Browse products <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  const hasVariants = (product.variants?.length ?? 0) > 0
  const optionDefs = product.option_definitions ?? []
  const isFree = product.is_free

  const displayPrice = selectedVariant ? selectedVariant.price : product.price
  const displayCompareAt = selectedVariant ? selectedVariant.compare_at_price : product.compare_at_price
  const displayCurrency = selectedVariant ? selectedVariant.currency : product.currency

  const productMedia = getProductMedia(product)
  const galleryImages = productMedia
    .filter((image) => image.source !== "thumbnail")
    .map((image) => ({ url: image.url, alt: image.alt }))
  const selectedVariantImageUrl = selectedVariant?.image_url ?? null

  const isOutOfStock = selectedVariant
    ? selectedVariant.inventory_quantity !== null && selectedVariant.inventory_quantity <= 0
    : false

  const needsVariantSelection = hasVariants && !selectedVariant

  // Tags excluding the one that just echoes the product's own handle
  const displayTags = (product.tags ?? []).filter((tag) => tag !== product.handle)

  // For free digital products: claim directly without checkout
  const handleClaim = async () => {
    setClaimError(null)
    setIsClaiming(true)
    try {
      const res = await fetch(`/api/bff/products/${handle}/claim`, {
        method: "POST",
      })
      const data = await res.json()
      if (res.status === 401) {
        // Not logged in — redirect to login
        router.push(`/login?next=${encodeURIComponent(`/products/${handle}`)}`)
        return
      }
      if (!res.ok) {
        setClaimError(data.error ?? "Couldn't activate this product")
        return
      }
      setDownloadAccess({
        productId: product.id,
        purchased: true,
        files: data.files ?? [],
      })
    } catch {
      setClaimError("Something went wrong. Please try again.")
    } finally {
      setIsClaiming(false)
    }
  }

  const handleAddToCart = async () => {
    setAddError(null)
    const result = await addItem(product.id, selectedVariant?.id ?? null, 1)
    if (result.error) {
      setAddError(result.error)
    }
  }

  const handleBuyNow = async () => {
    setAddError(null)
    setIsBuyingNow(true)
    try {
      await buyNowMutation.mutateAsync({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        quantity: 1,
      })
      router.push("/checkout")
    } catch (err: any) {
      setAddError(err.message ?? "Couldn't complete the order")
      setIsBuyingNow(false)
    }
  }

  return (
    <div className="relative overflow-x-clip">
      <div className="grain-overlay" />
      <div className="orb bg-deep-teal/10 w-[460px] h-[460px] -top-40 -right-56" />

      <div className="relative site-container py-8 md:py-16 space-y-12 sm:space-y-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[13px] text-graphite/45 min-w-0">
          <Link href="/" className="hover:text-graphite transition-colors shrink-0">Home</Link>
          <span className="shrink-0">/</span>
          <Link href="/products" className="hover:text-graphite transition-colors shrink-0">Store</Link>
          <span className="shrink-0">/</span>
          <span className="text-graphite/70 truncate">{product.name}</span>
        </nav>

        {/* Product */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Gallery */}
          <ImageGallery
            images={galleryImages}
            thumbnail={product.thumbnail_url}
            selectedImageUrl={selectedVariantImageUrl}
            glowClassName={meta.glow}
            tintClassName={meta.tint}
            iconClassName={meta.accent}
          />

          {/* Info */}
          <div className="space-y-7">
            {/* Color pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-graphite/[0.03] border border-graphite/[0.06]">
              <Package className={cn("h-3.5 w-3.5", meta.accent)} />
              <span className={cn("text-[11px] font-semibold uppercase tracking-wider", meta.accent)}>
                {meta.label}
              </span>
            </div>

            {/* Title */}
            <div>
              <h1 className="font-display font-bold text-graphite text-3xl md:text-5xl tracking-[-0.02em] leading-[1.3]">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="text-graphite/50 text-base mt-2">{product.subtitle}</p>
              )}
            </div>

            {/* Price */}
            <PriceDisplay
              price={displayPrice}
              compareAtPrice={displayCompareAt}
              currency={displayCurrency}
              isFree={isFree}
              size="lg"
              className="font-display text-deep-teal"
            />

            {/* Type badge */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-graphite/[0.03] border border-graphite/[0.06] text-graphite/60">
                {TYPE_LABELS[product.type] ?? product.type}
              </span>
              {product.requires_shipping && (
                <span className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-graphite/[0.03] border border-graphite/[0.06] text-graphite/60">
                  Requires Shipping
                </span>
              )}
            </div>

            {/* Variant Selector */}
            {hasVariants && (
              <VariantSelector
                optionDefinitions={optionDefs}
                variants={product.variants!}
                selectedVariant={selectedVariant}
                onSelectVariant={setSelectedVariant}
              />
            )}

            {/* ── Already purchased: show downloads ─────────────────────── */}
            {purchased && isDigital && (
              <div className="rounded-2xl border border-mint/30 bg-mint/[0.06] p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Unlock className="h-4 w-4 text-mint shrink-0" />
                  <p className="text-sm font-semibold text-graphite">
                    You own this product
                  </p>
                </div>
                {downloadFiles.length === 0 ? (
                  <p className="text-xs text-graphite/50">No files available for download yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {downloadFiles.map((file, i) => (
                      <a
                        key={i}
                        href={file.download_url}
                        download={file.name}
                        className="flex items-center gap-3 rounded-xl border border-mint/25 bg-white px-3.5 py-2.5 hover:bg-mint/[0.08] transition-colors group"
                      >
                        <Download className="h-4 w-4 text-mint shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-graphite truncate">{file.name}</p>
                          {file.file_size && (
                            <p className="text-[10px] text-graphite/45">{formatBytes(file.file_size)}</p>
                          )}
                        </div>
                        <span className="text-[10px] text-mint font-semibold shrink-0 group-hover:underline">
                          Download
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── CTA: Not yet purchased ─────────────────────────────────── */}
            {!purchased && (
              <div className="space-y-2.5">
                {/* Free digital: single-click claim */}
                {isFree && isDigital ? (
                  <button
                    onClick={handleClaim}
                    disabled={isClaiming}
                    className={cn(
                      "w-full h-13 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2",
                      "bg-deep-teal text-mineral-white hover:bg-crystal-aqua hover:text-graphite",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {isClaiming ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Activating…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Get it for free
                      </>
                    )}
                  </button>
                ) : (
                  /* Paid or physical: Buy Now + Add to Cart */
                  <div className="flex flex-col gap-2.5">
                    {/* Primary: Buy Now */}
                    <button
                      onClick={handleBuyNow}
                      disabled={isBuyingNow || isAdding || isOutOfStock || needsVariantSelection}
                      className={cn(
                        "w-full h-13 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2 py-4",
                        "bg-deep-teal text-mineral-white hover:bg-crystal-aqua hover:text-graphite",
                        "disabled:opacity-50 disabled:cursor-not-allowed"
                      )}
                    >
                      {isBuyingNow ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          Processing…
                        </>
                      ) : isOutOfStock ? (
                        "Out of Stock"
                      ) : needsVariantSelection ? (
                        "Please select options"
                      ) : (
                        <>
                          <Zap className="h-4 w-4" />
                          Buy Now
                          <span className="opacity-70">
                            — {new Intl.NumberFormat(getLocale(), { style: "currency", currency: displayCurrency, maximumFractionDigits: 0 }).format(displayPrice)}
                          </span>
                        </>
                      )}
                    </button>

                    {/* Secondary: Add to Cart */}
                    {!isOutOfStock && !needsVariantSelection && (
                      <button
                        onClick={handleAddToCart}
                        disabled={isAdding || isBuyingNow}
                        className={cn(
                          "w-full h-13 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2 py-4",
                          "border-2 border-deep-teal text-deep-teal hover:bg-deep-teal/[0.06]",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                      >
                        {isAdding ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Adding…
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-4 w-4" />
                            Add to Cart
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {(addError || claimError) && (
                  <p className="text-xs text-destructive text-center">{addError ?? claimError}</p>
                )}

                <p className="text-[11px] text-center text-graphite/40">
                  {isFree && isDigital
                    ? "Completely free — no credit card required"
                    : "Secure payment · Trusted shopping experience"}
                </p>
              </div>
            )}

            {/* Description */}
            {descriptionHtml && (
              <div className="pt-6 border-t border-graphite/[0.06]">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-graphite/50 mb-3">
                  Product Details
                </h2>
                <div
                  className="prose prose-sm max-w-none text-graphite/60 leading-relaxed prose-img:my-5 prose-img:w-full prose-img:rounded-2xl prose-img:border prose-img:border-graphite/[0.06] prose-img:bg-white prose-img:object-cover"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              </div>
            )}

            {/* Tags */}
            {displayTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {displayTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-medium uppercase tracking-wide px-2.5 py-1 rounded-full bg-graphite/[0.03] border border-graphite/[0.06] text-graphite/45"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <section>
            <div className="section-label mb-6">You may also like</div>
            <h2 className="font-display font-bold text-graphite text-3xl md:text-4xl tracking-[-0.02em] mb-10">
              More from our catalog
            </h2>
            <ProductGrid products={relatedProducts.slice(0, 3)} columns={3} />
          </section>
        )}
      </div>
    </div>
  )
}
