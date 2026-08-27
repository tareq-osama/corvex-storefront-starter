"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { gsap } from "@/lib/gsap"

const PILLARS = [
  {
    image: "/gallery/features/1.png",
    alt: "Creestal vitamin water can with zero sugar label, natural flavor ingredients visible",
    titleLines: ["Zero sugar.", "Real taste."],
    body: "We proved you don't need sugar to taste extraordinary. creestal uses only natural flavors, giving you crisp refreshment without added sugar or artificial sweetener.",
  },
  {
    image: "/gallery/features/2.png",
    alt: "Close-up of creestal can highlighting B-vitamins and electrolyte blend on the label",
    titleLines: ["Vitamins", "that work."],
    body: "Every can is loaded with a targeted vitamin and electrolyte blend. Real nutrition, real results, and a difference your body can feel from the first sip.",
  },
  {
    image: "/gallery/features/3.png",
    alt: "Six creestal vitamin water flavors lined up, each a distinct color representing a different benefit",
    titleLines: ["Flavor for", "every moment."],
    body: "From Citrus Boost to Berry Charge, every flavor is built around a specific benefit: focus, recovery, immunity, glow, and hydration.",
  },
  {
    image: "/gallery/features/4.png",
    alt: "Ice-cold creestal vitamin water can condensation on the outside, refreshing and crisp",
    titleLines: ["Refreshment", "you'll crave."],
    body: "Cold, crisp, and light on the palate, creestal is engineered to be the most refreshing thing in your fridge.",
  },
]

export function BrandPillars() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".pillars-line",
        { y: "105%" },
        {
          y: "0%",
          duration: 0.9,
          stagger: 0.13,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            once: true,
            invalidateOnRefresh: true,
          },
        },
      )

      gsap.fromTo(
        ".pillars-card",
        { opacity: 0, y: 40, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 90%",
            once: true,
            invalidateOnRefresh: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#1297A3] pt-18 pb-0 md:pt-24"
    >
      <div className="relative site-container">
        <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display max-w-2xl text-3xl sm:text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white md:text-6xl">
            <span className="block overflow-hidden pb-1">
              <span className="pillars-line block">Every sip</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="pillars-line block text-white/58">earns its place.</span>
            </span>
          </h2>
          <p className="pillars-line max-w-sm text-sm leading-relaxed text-white/72 md:text-base">
            Functional hydration with the clarity, color, and cold-crisp finish
            that makes the can worth reaching for.
          </p>
        </div>
      </div>

      <div ref={gridRef} className="relative px-2">
        <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.image}
              className="pillars-card relative min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden bg-white shadow-[0_22px_70px_rgba(4,51,57,0.22)]"
            >
              <Image
                src={pillar.image}
                alt={pillar.alt}
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,151,163,0.02)_0%,rgba(18,151,163,0.04)_34%,rgba(4,42,48,0.78)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                <h3 className="font-display mb-3 sm:mb-4 text-[2rem] sm:text-[2.55rem] md:text-[2.75rem] lg:text-[2.45rem] xl:text-[2.85rem] font-bold leading-[0.95] tracking-normal text-white">
                  {pillar.titleLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h3>
                <p className="text-xs sm:text-[13px] leading-relaxed text-white/78 md:text-sm">
                  {pillar.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
