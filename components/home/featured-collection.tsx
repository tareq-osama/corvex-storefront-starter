"use client";

import { useLayoutEffect, useEffect, useRef } from "react";
import { useProducts } from "@/lib/hooks/use-products";
import { useProductLiveSync } from "@/lib/hooks/use-live-sync";
import { ProductCard } from "@/components/store/product-card";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function FeaturedCollection() {
  useProductLiveSync();
  const { data, isLoading } = useProducts({ limit: 20 });
  const sectionRef = useRef<HTMLElement>(null);
  const featuredGridRef = useRef<HTMLDivElement>(null);
  const restGridRef = useRef<HTMLDivElement>(null);

  const allProducts = data?.products ?? [];
  const featured = allProducts.filter((p) => p.is_featured);
  const rest = allProducts.filter((p) => !p.is_featured);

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
      });

      tl.from(".lineup-line", { y: "105%", duration: 0.9, stagger: 0.13 }).from(
        ".lineup-sub",
        { opacity: 0, y: 18, duration: 0.65 },
        "-=0.5",
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (isLoading || featured.length === 0 || !featuredGridRef.current) return;
    const cards =
      featuredGridRef.current.querySelectorAll(".product-card-item");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 36, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.07,
        ease: "power2.out",
        scrollTrigger: {
          trigger: featuredGridRef.current,
          start: "top 85%",
          once: true,
        },
      },
    );
  }, [isLoading, featured.length]);

  useEffect(() => {
    if (isLoading || rest.length === 0 || !restGridRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: restGridRef.current,
          start: "top 85%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });
      tl.from(".rest-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".rest-sub", { opacity: 0, y: 18, duration: 0.65 }, "-=0.5")
        .from(
          ".rest-card-item",
          { opacity: 0, y: 36, scale: 0.97, duration: 0.6, stagger: 0.06 },
          "-=0.4",
        );
    }, restGridRef);
    return () => ctx.revert();
  }, [isLoading, rest.length]);

  return (
    <section
      ref={sectionRef}
      id="collection"
      className="relative scroll-mt-24 py-20 md:py-28 overflow-x-clip"
    >
      <div className="orb bg-crystal-aqua/15 w-[480px] h-[480px] top-1/2 -right-56 -translate-y-1/2" />

      {/* ── Featured ── */}
      <div className="relative">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-6">
            <div>
              <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl tracking-[-0.02em] leading-[1.3]">
                <span className="block overflow-hidden pb-1">
                  <span className="lineup-line block">Featured</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="lineup-line block text-graphite">
                    picks.
                  </span>
                </span>
              </h2>
            </div>
            <p className="lineup-sub text-graphite/55 text-sm md:text-base leading-relaxed max-w-sm">
              A curated edit of our favorite pieces — handpicked for quality,
              versatility, and everyday appeal.
            </p>
          </div>
        </div>

        <div className="px-2" ref={featuredGridRef}>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/5] bg-graphite/[0.03] border border-graphite/[0.06] animate-pulse"
                />
              ))}
            </div>
          ) : (
            featured.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
                {featured.map((product) => (
                  <div key={product.id} className="product-card-item">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Full collection ── */}
      {(isLoading || rest.length > 0) && (
        <div className="relative mt-24 md:mt-32" ref={restGridRef}>
          <div className="site-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4 sm:gap-6">
              <div>
                <div className="section-label mb-4 sm:mb-6">Full Collection</div>
                <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl tracking-[-0.02em] leading-[1.3]">
                  <span className="block overflow-hidden pb-1">
                    <span className="rest-line block">Explore the</span>
                  </span>
                  <span className="block overflow-hidden pb-1">
                    <span className="rest-line block text-graphite">
                      entire collection.
                    </span>
                  </span>
                </h2>
              </div>
              <p className="rest-sub text-graphite/55 text-sm md:text-base leading-relaxed max-w-sm">
                Every item in our catalog — each with its own design and details.
              </p>
            </div>
          </div>

          <div className="px-2">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[4/5] bg-graphite/[0.03] border border-graphite/[0.06] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
                {rest.map((product) => (
                  <div key={product.id} className="rest-card-item">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
