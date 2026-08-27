"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Droplet, Snowflake, Zap } from "lucide-react"
import gsap from "gsap"

const TRUST_ITEMS = [
  { icon: Droplet, label: "Zero sugar, zero compromise" },
  { icon: Zap, label: "Real vitamins in every sip" },
  { icon: Snowflake, label: "6 bold flavors to choose from" },
]

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } })

      tl.from(".hero-line", {
        y: "105%",
        duration: 1,
        stagger: 0.14,
      })
        .from(
          ".hero-body",
          { opacity: 0, y: 22, duration: 0.75 },
          "-=0.55"
        )
        .from(
          ".hero-btn",
          { opacity: 0, y: 18, duration: 0.6, stagger: 0.1 },
          "-=0.5"
        )
        .from(
          ".hero-trust",
          { opacity: 0, y: 12, duration: 0.5, stagger: 0.08 },
          "-=0.4"
        )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip flex items-center min-h-[600px] sm:min-h-[720px] lg:min-h-[860px] py-16 sm:py-20 md:py-28"
    >
      <Image
        src="/hero-bg.png"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="grain-overlay" />

      <div className="relative site-container w-full">
        <div className="max-w-xl">
          <h1
            className="font-display font-bold text-[34px] sm:text-6xl md:text-7xl lg:text-[80px] tracking-[-0.04em] leading-[0.98]"
            style={{ color: "#00343e" }}
          >
            <span className="block overflow-hidden pb-1">
              <span className="hero-line block">Six Flavors.</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-line block">Zero Regrets.</span>
            </span>
          </h1>

          <p className="hero-body text-graphite/60 text-sm sm:text-base md:text-lg leading-relaxed mt-6 sm:mt-8 max-w-xl">
            Six bold, refreshing flavors packed with real vitamins and
            electrolytes &mdash; all sugar-free, all delicious. creestal&reg; is
            the drink you reach for because you want to, not just because
            you should.
          </p>

          <div className="flex flex-wrap gap-3 mt-7 sm:mt-10">
            <Link
              href="/products"
              className="hero-btn group inline-flex items-center gap-2 px-7 py-4 bg-deep-teal text-mineral-white hover:bg-crystal-aqua hover:text-graphite transition-colors font-semibold text-[14px] rounded-full"
            >
              Shop the lineup
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/#flavors"
              className="hero-btn inline-flex items-center gap-2 px-7 py-4 bg-white border border-graphite/[0.08] hover:bg-graphite/[0.03] text-graphite transition-colors font-semibold text-[14px] rounded-full"
            >
              Find your flavor
            </Link>
          </div>

          <div className="mt-8 sm:mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 text-graphite/50 text-[12px]">
            {TRUST_ITEMS.map((item) => (
              <div key={item.label} className="hero-trust flex items-center gap-2">
                <item.icon className="h-4 w-4 text-deep-teal" strokeWidth={1.75} />
                <span className="font-medium text-graphite/70">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
