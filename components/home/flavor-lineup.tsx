"use client"

import { useLayoutEffect, useEffect, useRef } from "react"
import { useProducts } from "@/lib/hooks/use-products"
import { useProductLiveSync } from "@/lib/hooks/use-live-sync"
import { ProductCard } from "@/components/store/product-card"
import { gsap, ScrollTrigger } from "@/lib/gsap"

export function FlavorLineup() {
  useProductLiveSync()
  const { data, isLoading } = useProducts({ limit: 20 })
  const sectionRef = useRef<HTMLElement>(null)
  const singlesGridRef = useRef<HTMLDivElement>(null)
  const packsGridRef = useRef<HTMLDivElement>(null)

  const allProducts = data?.products ?? []
  const singles = allProducts.filter(p => !p.tags.includes("pack"))
  const packs = allProducts.filter(p => p.tags.includes("pack"))

  // Headings animate on scroll-enter
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })

      tl.from(".lineup-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".lineup-sub", { opacity: 0, y: 18, duration: 0.65 }, "-=0.5")
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // Singles cards animate once data loads
  useEffect(() => {
    if (isLoading || singles.length === 0 || !singlesGridRef.current) return
    const cards = singlesGridRef.current.querySelectorAll(".product-card-item")
    gsap.fromTo(
      cards,
      { opacity: 0, y: 36, scale: 0.97 },
      {
        opacity: 1, y: 0, scale: 1,
        duration: 0.6, stagger: 0.07, ease: "power2.out",
        scrollTrigger: {
          trigger: singlesGridRef.current,
          start: "top 85%",
          once: true,
        },
      }
    )
  }, [isLoading, singles.length])

  // Packs section heading + cards
  useEffect(() => {
    if (isLoading || packs.length === 0 || !packsGridRef.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: packsGridRef.current,
          start: "top 85%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })
      tl.from(".packs-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".packs-sub", { opacity: 0, y: 18, duration: 0.65 }, "-=0.5")
        .from(".packs-card-item", { opacity: 0, y: 36, scale: 0.97, duration: 0.6, stagger: 0.1 }, "-=0.4")
    }, packsGridRef)
    return () => ctx.revert()
  }, [isLoading, packs.length])

  return (
    <section ref={sectionRef} id="flavors" className="relative scroll-mt-24 py-20 md:py-28 overflow-x-clip">
      <div className="orb bg-crystal-aqua/15 w-[480px] h-[480px] top-1/2 -right-56 -translate-y-1/2" />

      {/* ── Singles ── */}
      <div className="relative">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-6">
            <div>
              <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl tracking-[-0.03em] leading-[1]">
                <span className="block overflow-hidden pb-1">
                  <span className="lineup-line block">Find your</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="lineup-line block text-graphite/35">flavor.</span>
                </span>
              </h2>
            </div>
            <p className="lineup-sub text-graphite/55 text-sm md:text-base leading-relaxed max-w-sm">
              Six vitamin-packed, electrolyte-loaded flavors &mdash; each
              targeting a different benefit. All sugar-free. All ridiculously
              refreshing.
            </p>
          </div>
        </div>

        <div className="px-2" ref={singlesGridRef}>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-graphite/[0.03] border border-graphite/[0.06] animate-pulse" />
              ))}
            </div>
          ) : singles.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
              {singles.map(product => (
                <div key={product.id} className="product-card-item">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Packs ── */}
      {(isLoading || packs.length > 0) && (
        <div className="relative mt-24 md:mt-32" ref={packsGridRef}>
          <div className="site-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-6">
              <div>
                <div className="section-label mb-4 sm:mb-6">Value packs</div>
                <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl tracking-[-0.03em] leading-[1]">
                  <span className="block overflow-hidden pb-1">
                    <span className="packs-line block">Stock up &amp;</span>
                  </span>
                  <span className="block overflow-hidden pb-1">
                    <span className="packs-line block text-graphite/35">save more.</span>
                  </span>
                </h2>
              </div>
              <p className="packs-sub text-graphite/55 text-sm md:text-base leading-relaxed max-w-sm">
                Bundle your favorites and save up to 51% versus buying singles.
                One box, every flavor — or go deep on what works for you.
              </p>
            </div>
          </div>

          <div className="px-2">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="aspect-[4/5] bg-graphite/[0.03] border border-graphite/[0.06] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {packs.map(product => (
                  <div key={product.id} className="packs-card-item">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
