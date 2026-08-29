"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { toProxiedImageSrc } from "@/lib/image"
import { STORY_GALLERY_PHOTOS } from "@/lib/story-gallery"

const STORY_PHOTO = STORY_GALLERY_PHOTOS[0]

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!STORY_PHOTO) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      })

      tl.from(".story-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".story-body", { opacity: 0, y: 22, duration: 0.7 }, "-=0.5")
        .from(
          ".story-image",
          { clipPath: "inset(0 100% 0 0)", duration: 1.1, ease: "power3.inOut" },
          "-=0.9"
        )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  if (!STORY_PHOTO) return null

  return (
    <section ref={sectionRef} id="story" className="relative scroll-mt-24 py-20 md:py-28 overflow-x-clip">
      <div className="grain-overlay" />
      <div className="orb bg-deep-teal/10 w-[460px] h-[460px] top-0 -left-44" />

      <div className="relative site-container grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Copy */}
        <div className="lg:col-span-6">
          <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl tracking-[-0.02em] leading-[1.3]">
            <span className="block overflow-hidden pb-1">
              <span className="story-line block">Quality shouldn't</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="story-line block text-graphite">be a compromise.</span>
            </span>
          </h2>

          <div className="story-body mt-8 space-y-5 text-graphite/60 text-base leading-relaxed max-w-lg">
            <p>
              The right product should bring together great design and everyday
              usability — the small details and the story behind them. Too
              often, off-the-shelf options give you one or the other, rarely both.
            </p>
            <p>
              Every piece in <strong className="text-graphite">this collection</strong> is
              made to end that trade-off. Thoughtfully designed and carefully
              made, so it holds up to how you actually use it.
            </p>
          </div>
        </div>

        {/* Visual */}
        <div className="lg:col-span-6 relative">
          <figure className="story-image relative min-h-[360px] sm:min-h-[440px] lg:min-h-[520px] overflow-hidden rounded-[20px] sm:rounded-[28px] bg-white border border-graphite/[0.06] shadow-[0_22px_60px_rgba(18,31,34,0.1)]">
            <Image
              src={toProxiedImageSrc(STORY_PHOTO.src) ?? STORY_PHOTO.src}
              alt={STORY_PHOTO.alt}
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-top"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}
