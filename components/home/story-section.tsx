"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import { STORY_GALLERY_PHOTOS } from "@/lib/story-gallery"

const STATS = [
  { value: "6", label: "Bold flavors, every craving covered" },
  { value: "0g", label: "Sugar, every single can" },
  { value: "5+", label: "Real vitamins per can" },
]

const STORY_PHOTO = STORY_GALLERY_PHOTOS[0]

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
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
        .from(".story-stat", { opacity: 0, y: 20, duration: 0.55, stagger: 0.1 }, "-=0.45")
        .from(
          ".story-image",
          { clipPath: "inset(0 100% 0 0)", duration: 1.1, ease: "power3.inOut" },
          "-=0.9"
        )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="story" className="relative scroll-mt-24 py-20 md:py-28 overflow-x-clip">
      <div className="grain-overlay" />
      <div className="orb bg-deep-teal/10 w-[460px] h-[460px] top-0 -left-44" />

      <div className="relative site-container grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Copy */}
        <div className="lg:col-span-6">
          <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-6xl tracking-[-0.03em] leading-[1.05]">
            <span className="block overflow-hidden pb-1">
              <span className="story-line block">Good for you</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="story-line block text-graphite/35">never tasted this good.</span>
            </span>
          </h2>

          <div className="story-body mt-8 space-y-5 text-graphite/60 text-base leading-relaxed max-w-lg">
            <p>
              Most &ldquo;healthy&rdquo; drinks force a choice: bold flavor or
              clean ingredients. Either they&rsquo;re loaded with{" "}
              <a
                href="https://www.who.int/news-room/fact-sheets/detail/sugars-intake-for-adults-and-children"
                target="_blank"
                rel="noopener noreferrer"
                className="text-deep-teal underline decoration-1 underline-offset-2 decoration-deep-teal/40 hover:decoration-deep-teal transition-colors"
              >
                sugar
              </a>{" "}
              to mask the taste, or they taste so medicinal you forget to finish them.
            </p>
            <p>
              creestal&reg; was built to end that compromise. Six bold, refreshing
              flavors &mdash; each loaded with real{" "}
              <a
                href="https://ods.od.nih.gov/factsheets/list-all/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-deep-teal underline decoration-1 underline-offset-2 decoration-deep-teal/40 hover:decoration-deep-teal transition-colors"
              >
                vitamins
              </a>{" "}
              and{" "}
              <a
                href="https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256"
                target="_blank"
                rel="noopener noreferrer"
                className="text-deep-teal underline decoration-1 underline-offset-2 decoration-deep-teal/40 hover:decoration-deep-teal transition-colors"
              >
                electrolytes
              </a>{" "}
              your body can actually use. Zero sugar. Zero artificial anything.
              Just the kind of drink that makes you feel as good as it tastes.
            </p>
          </div>

          <div className="mt-10 sm:mt-12 grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
            {STATS.map((stat) => (
              <div key={stat.label} className="story-stat">
                <div className="font-display font-bold text-deep-teal text-3xl md:text-4xl tracking-tight">
                  {stat.value}
                </div>
                <p className="mt-1.5 text-graphite/50 text-[12px] leading-snug">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual */}
        <div className="lg:col-span-6 relative">
          <figure className="story-image relative min-h-[360px] sm:min-h-[440px] lg:min-h-[520px] overflow-hidden rounded-[20px] sm:rounded-[28px] bg-white border border-graphite/[0.06] shadow-[0_22px_60px_rgba(18,31,34,0.1)]">
            <Image
              src={STORY_PHOTO.src}
              alt={STORY_PHOTO.alt}
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}
