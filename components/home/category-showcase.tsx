"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpLeft } from "lucide-react"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { toProxiedImageSrc } from "@/lib/image"
import { useCategories } from "@/lib/hooks/use-categories"

export function CategoryShowcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { data, isLoading } = useCategories()
  const categories = (data?.categories ?? []).filter((c) => c.product_count > 0)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })

      tl.from(".cat-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".cat-body", { opacity: 0, y: 18, duration: 0.6 }, "-=0.5")
        .from(".cat-card", { opacity: 0, y: 24, duration: 0.55, stagger: 0.07 }, "-=0.4")
    }, sectionRef)

    return () => ctx.revert()
  }, [categories.length])

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-20 md:py-28">
      <div className="site-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <p className="cat-body text-[11px] font-semibold uppercase tracking-wide text-graphite/45 mb-3">
              Categories
            </p>
            <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl leading-[1.3]">
              <span className="block overflow-hidden pb-1">
                <span className="cat-line block">Shop by</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="cat-line block text-graphite">category.</span>
              </span>
            </h2>
          </div>
          <Link
            href="/products"
            className="cat-body inline-flex items-center gap-1.5 text-sm font-semibold text-graphite hover:text-graphite/60 transition-colors shrink-0"
          >
            View all categories
            <ArrowUpLeft className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div ref={trackRef} className="site-container">
        <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-2 -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="cat-card shrink-0 w-[220px] sm:w-[260px]">
                  <div className="aspect-[4/5] rounded-3xl bg-graphite/[0.04] animate-pulse" />
                </div>
              ))
            : categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="cat-card group relative shrink-0 w-[220px] sm:w-[260px] flex flex-col"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-graphite/[0.04]">
                    {cat.thumbnail_url && (
                      <Image
                        src={toProxiedImageSrc(cat.thumbnail_url) ?? cat.thumbnail_url}
                        alt={cat.name}
                        fill
                        unoptimized
                        sizes="260px"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute bottom-3 end-3 flex h-10 w-10 items-center justify-center rounded-full bg-graphite text-mineral-white transition-transform duration-300 group-hover:-translate-y-1">
                      <ArrowUpLeft className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-graphite">{cat.name}</p>
                  <p className="text-xs text-graphite/45 mt-0.5">{cat.product_count} items</p>
                </Link>
              ))}
        </div>
      </div>
    </section>
  )
}
