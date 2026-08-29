"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { ArrowUpLeft } from "lucide-react"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { toProxiedImageSrc } from "@/lib/image"
import { INSTAGRAM_HANDLE, INSTAGRAM_POSTS, INSTAGRAM_PROFILE_URL } from "@/lib/instagram-posts"

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  )
}

export function InstagramSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (INSTAGRAM_POSTS.length === 0) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })

      tl.from(".ig-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".ig-body", { opacity: 0, y: 18, duration: 0.6 }, "-=0.5")
        .from(".ig-card", { opacity: 0, y: 30, scale: 0.97, duration: 0.6, stagger: 0.08 }, "-=0.4")
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  if (INSTAGRAM_POSTS.length === 0) return null

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-20 md:py-28">
      <div className="site-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl leading-[1.3]">
              <span className="block overflow-hidden pb-1">
                <span className="ig-line block">Follow us on</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="ig-line block text-graphite">Instagram.</span>
              </span>
            </h2>
          </div>
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ig-body group inline-flex items-center gap-2 text-sm font-semibold text-graphite hover:text-graphite/60 transition-colors"
          >
            <InstagramGlyph className="h-4 w-4" />
            @{INSTAGRAM_HANDLE}
            <ArrowUpLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 group-hover:translate-y-0.5" />
          </a>
        </div>

        <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {INSTAGRAM_POSTS.map((post) => (
            <a
              key={post.id}
              href={post.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ig-card group relative aspect-square overflow-hidden rounded-2xl bg-graphite/[0.04] border border-graphite/[0.06]"
            >
              <Image
                src={toProxiedImageSrc(post.src) ?? post.src}
                alt="Instagram post"
                fill
                unoptimized
                sizes="(min-width: 640px) 25vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
                <InstagramGlyph className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
