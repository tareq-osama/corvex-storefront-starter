"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, ChevronDown, Droplets, ShieldCheck, Sparkles, Truck } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { PriceDisplay } from "@/components/store/price-display"
import { ProductGrid } from "@/components/store/product-grid"
import { VariantSelector } from "@/components/store/variant-selector"
import { useCartContext } from "@/components/store/cart-context"
import { useProduct } from "@/lib/hooks/use-products"
import { useProductLiveSync } from "@/lib/hooks/use-live-sync"
import { getFlavorMeta } from "@/lib/flavor-meta"
import { toProxiedImageSrc } from "@/lib/image"
import { getProductMedia } from "@/lib/product-media"
import { normalizeProductDescriptionHtml } from "@/lib/product-description"
import { cn } from "@/lib/utils"
import type { ProductVariant, StoreProductDetailResponse } from "@/lib/types/store"

interface ProductLandingPageClientProps {
  handle: string
  initialData?: StoreProductDetailResponse
  initialNotFound?: boolean
}

const TRUST_POINTS = [
  { icon: Truck, label: "Fast shipping", detail: "Cold-clear cans delivered to your door." },
  { icon: ShieldCheck, label: "Secure checkout", detail: "Protected payment and simple cart flow." },
  { icon: Check, label: "Zero sugar", detail: "Crisp flavor without the sugar crash." },
]

const FAQS = [
  {
    q: "Is it sweetened?",
    a: "Creestal is built for clean refreshment with no sugar. Flavor comes through crisp and light, not syrupy.",
  },
  {
    q: "When should I drink it?",
    a: "Use it before training, after a long day, or anytime you want hydration that feels more intentional than plain water.",
  },
  {
    q: "Does it replace water?",
    a: "Think of it as an upgrade for moments when you want electrolytes, vitamins, and flavor in one can.",
  },
]

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

export function ProductLandingPageClient({
  handle,
  initialData,
  initialNotFound = false,
}: ProductLandingPageClientProps) {
  useProductLiveSync({ handle })
  const { data, isLoading, error } = useProduct(handle, initialData)
  const { addItem, isAdding } = useCartContext()
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [addError, setAddError] = useState<string | null>(null)

  const meta = getFlavorMeta(handle)
  const product = data?.product ?? null
  const relatedProducts = data?.relatedProducts ?? []
  const descriptionHtml = useMemo(
    () => normalizeProductDescriptionHtml(product?.description),
    [product?.description],
  )
  const cleanDescription = descriptionHtml ? stripHtml(descriptionHtml) : ""

  if (isLoading && !data) {
    return (
      <div className="site-container py-10 md:py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-[28px]" />
          <Skeleton className="min-h-[520px] rounded-[28px]" />
        </div>
      </div>
    )
  }

  if (initialNotFound || error || !product) {
    return (
      <div className="site-container py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-graphite">Flavor not found</h1>
        <p className="mt-2 text-sm text-graphite/50">This product doesn&apos;t exist or is no longer available.</p>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-deep-teal px-6 py-3 text-sm font-semibold text-mineral-white transition-colors hover:bg-crystal-aqua hover:text-graphite"
        >
          Browse the lineup <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  const hasVariants = (product.variants?.length ?? 0) > 0
  const optionDefs = product.option_definitions ?? []
  const isFree = product.is_free || product.price === 0
  const displayPrice = selectedVariant ? selectedVariant.price : product.price
  const displayCompareAt = selectedVariant ? selectedVariant.compare_at_price : product.compare_at_price
  const displayCurrency = selectedVariant ? selectedVariant.currency : product.currency
  const isOutOfStock = selectedVariant
    ? selectedVariant.inventory_quantity !== null && selectedVariant.inventory_quantity <= 0
    : false
  const needsVariantSelection = hasVariants && !selectedVariant
  const media = getProductMedia(product)
  const heroMedia = media.slice(0, 4)
  const primaryImage = heroMedia[0]
  const secondaryImages = heroMedia.slice(1)

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: displayCurrency,
  }).format(displayPrice)

  const handleAddToCart = async () => {
    setAddError(null)
    const result = await addItem(product.id, selectedVariant?.id ?? null, 1)
    if (result.error) setAddError(result.error)
  }

  return (
    <div className="relative overflow-x-clip bg-[#f7fcfc]">
      <section className="site-container py-6 md:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-graphite/50">
          <nav className="flex min-w-0 items-center gap-2">
            <Link href="/" className="shrink-0 hover:text-graphite">Home</Link>
            <span>/</span>
            <Link href="/products" className="shrink-0 hover:text-graphite">Shop</Link>
            <span>/</span>
            <span className="truncate text-graphite/75">{product.name}</span>
          </nav>
          <Link href={`/products/${handle}`} className="rounded-full bg-white px-3 py-1.5 text-deep-teal shadow-sm">
            Current PDP
          </Link>
        </div>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.08fr)_minmax(380px,0.92fr)]">
          <div className="grid gap-3 sm:grid-cols-[1fr_0.42fr]">
            <div className="relative min-h-[420px] overflow-hidden rounded-[28px] bg-white md:min-h-[680px]">
              {primaryImage ? (
                <img
                  src={toProxiedImageSrc(primaryImage.url) ?? primaryImage.url}
                  alt={primaryImage.alt ?? product.name}
                  className="h-full w-full object-cover object-center"
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <div className={cn("flex h-full items-center justify-center", meta.tint)}>
                  <Droplets className={cn("h-24 w-24", meta.accent)} strokeWidth={1.4} />
                </div>
              )}
              <div className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-deep-teal backdrop-blur">
                Preview landing page
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-1">
              {secondaryImages.length > 0
                ? secondaryImages.map((image) => (
                    <div key={image.url} className="relative min-h-[128px] overflow-hidden rounded-[22px] bg-white sm:min-h-0">
                      <img
                        src={toProxiedImageSrc(image.url) ?? image.url}
                        alt={image.alt ?? product.name}
                        className="h-full w-full object-cover object-center"
                        loading="eager"
                        decoding="async"
                      />
                    </div>
                  ))
                : TRUST_POINTS.map((point) => (
                    <div key={point.label} className="rounded-[22px] bg-white p-4">
                      <point.icon className="mb-3 h-5 w-5 text-deep-teal" />
                      <p className="text-sm font-semibold text-graphite">{point.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-graphite/50">{point.detail}</p>
                    </div>
                  ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[28px] bg-white p-5 shadow-[0_24px_70px_rgba(18,151,163,0.12)] md:p-7">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-deep-teal/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-deep-teal">
                  <Sparkles className="h-3.5 w-3.5" />
                  {meta.benefit}
                </span>
                {product.requires_shipping && (
                  <span className="rounded-full bg-graphite/[0.04] px-3 py-1.5 text-[11px] font-medium text-graphite/55">
                    Ships cold-clear
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl font-bold leading-[0.98] tracking-normal text-graphite md:text-5xl">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="mt-3 text-base leading-relaxed text-graphite/58">{product.subtitle}</p>
              )}

              <div className="mt-5 flex items-end justify-between gap-4 border-y border-graphite/[0.06] py-5">
                <PriceDisplay
                  price={displayPrice}
                  compareAtPrice={displayCompareAt}
                  currency={displayCurrency}
                  isFree={isFree}
                  size="lg"
                  className="font-display text-deep-teal"
                />
                <p className="text-right text-[11px] leading-relaxed text-graphite/45">
                  12 fl oz<br />0g sugar
                </p>
              </div>

              {hasVariants && (
                <div className="mt-5">
                  <VariantSelector
                    optionDefinitions={optionDefs}
                    variants={product.variants!}
                    selectedVariant={selectedVariant}
                    onSelectVariant={setSelectedVariant}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding || isOutOfStock || needsVariantSelection}
                className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-deep-teal px-6 text-sm font-semibold text-mineral-white transition-colors hover:bg-crystal-aqua hover:text-graphite disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAdding ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Adding...
                  </>
                ) : isOutOfStock ? (
                  "Out of stock"
                ) : needsVariantSelection ? (
                  "Select options"
                ) : (
                  <>
                    Add to cart <span className="opacity-72">- {formattedPrice}</span>
                  </>
                )}
              </button>

              {addError && <p className="mt-3 text-center text-xs text-berry">{addError}</p>}

              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {TRUST_POINTS.map((point) => (
                  <div key={point.label} className="rounded-2xl bg-[#f2fbfb] p-3">
                    <point.icon className="mb-2 h-4 w-4 text-deep-teal" />
                    <p className="text-[12px] font-semibold text-graphite">{point.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="site-container grid gap-3 py-6 md:grid-cols-3 md:py-10">
        {[
          ["Hydration", "Electrolytes for the everyday moments when plain water does not feel like enough."],
          ["Performance", "A crisp, zero-sugar can that fits pre-workout, post-session, or afternoon reset."],
          ["Taste", "Built to be clean and repeatable, not heavy, syrupy, or over-sweet."],
        ].map(([title, body]) => (
          <div key={title} className="rounded-[24px] bg-white p-6 shadow-sm">
            <p className="font-display text-2xl font-bold tracking-normal text-graphite">{title}</p>
            <p className="mt-3 text-sm leading-relaxed text-graphite/58">{body}</p>
          </div>
        ))}
      </section>

      {cleanDescription && (
        <section className="site-container py-6 md:py-12">
          <div className="grid gap-8 rounded-[28px] bg-white p-6 md:grid-cols-[0.72fr_1fr] md:p-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-deep-teal">Why this flavor works</p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-normal text-graphite md:text-4xl">
                Answer the questions before checkout.
              </h2>
            </div>
            <div
              className="prose prose-sm max-w-none text-graphite/62 prose-img:my-5 prose-img:w-full prose-img:rounded-2xl"
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          </div>
        </section>
      )}

      <section className="site-container py-6 md:py-12">
        <div className="grid gap-3 md:grid-cols-3">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group rounded-[22px] bg-white p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-graphite">
                {faq.q}
                <ChevronDown className="h-4 w-4 shrink-0 text-deep-teal transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-graphite/58">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="site-container py-8 md:py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-deep-teal">Still choosing?</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-normal text-graphite md:text-4xl">
                Compare the lineup.
              </h2>
            </div>
            <Link href="/products" className="hidden text-sm font-semibold text-deep-teal md:inline-flex">
              View all flavors
            </Link>
          </div>
          <ProductGrid products={relatedProducts.slice(0, 3)} columns={3} />
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-graphite/[0.08] bg-white/94 p-3 shadow-[0_-18px_40px_rgba(18,31,34,0.12)] backdrop-blur md:hidden">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding || isOutOfStock || needsVariantSelection}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-deep-teal px-5 text-sm font-semibold text-mineral-white disabled:opacity-50"
        >
          {isAdding ? "Adding..." : isOutOfStock ? "Out of stock" : needsVariantSelection ? "Select options" : `Add to cart - ${formattedPrice}`}
        </button>
      </div>
    </div>
  )
}
