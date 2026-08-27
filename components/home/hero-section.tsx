"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Gem, Ruler, Sparkles } from "lucide-react"
import gsap from "gsap"
import { motion, useMotionValue, animate as animateValue, type PanInfo } from "framer-motion"
import type { HeroVideoSlide } from "@/lib/corvex/hero-videos"

const TRUST_ITEMS = [
  { icon: Gem, label: "تصاميم أصلية حصرية" },
  { icon: Sparkles, label: "تطريز يدوي بالخرز" },
  { icon: Ruler, label: "قصّات طويلة وقصيرة" },
]

interface SlideMetrics {
  containerWidth: number
  slideWidth: number
  step: number
}

/**
 * Slides come from the "Hero Videos" collection in the CMS — add, remove,
 * or reorder them there (via the Order field) and this section picks it up
 * automatically, no code change needed.
 *
 * With more than one slide, this renders a "peek" carousel — the previous
 * and next slides stay partially visible at the edges — that the user can
 * grab and drag to move between slides, in addition to the dot controls.
 * Navigation stops at the first/last slide (no wraparound).
 */
export function HeroSection({ slides }: { slides: HeroVideoSlide[] }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const isCarousel = slides.length > 1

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

  if (!isCarousel) {
    return (
      <section ref={sectionRef} className="relative overflow-x-clip bg-graphite py-3 sm:py-5">
        <div className="relative mx-2 sm:mx-[3vw] lg:mx-[4vw] min-h-[560px] sm:min-h-[680px] lg:min-h-[800px] overflow-hidden rounded-[20px] sm:rounded-[28px]">
          <HeroPanel slide={slides[0]} isActive />
        </div>
      </section>
    )
  }

  return (
    <PeekCarousel
      sectionRef={sectionRef}
      slides={slides}
      active={active}
      setActive={setActive}
    />
  )
}

function PeekCarousel({
  sectionRef,
  slides,
  active,
  setActive,
}: {
  sectionRef: React.RefObject<HTMLElement | null>
  slides: HeroVideoSlide[]
  active: number
  setActive: (i: number) => void
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [metrics, setMetrics] = useState<SlideMetrics>({ containerWidth: 0, slideWidth: 0, step: 0 })

  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return

    const measure = () => {
      const containerWidth = viewport.clientWidth
      const first = track.children[0] as HTMLElement | undefined
      const second = track.children[1] as HTMLElement | undefined
      const slideWidth = first?.offsetWidth ?? 0
      const step = second && first ? second.offsetLeft - first.offsetLeft : slideWidth
      setMetrics({ containerWidth, slideWidth, step })
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(viewport)
    return () => ro.disconnect()
  }, [slides.length])

  const targetXFor = useCallback(
    (i: number) => (metrics.containerWidth - metrics.slideWidth) / 2 - i * metrics.step,
    [metrics]
  )

  // Keep the active slide centered whenever metrics change (mount, resize) —
  // an instant snap, no spring, so resizing never animates.
  useEffect(() => {
    x.set(targetXFor(active))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metrics.containerWidth, metrics.slideWidth, metrics.step])

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, slides.length - 1))
      setActive(clamped)
      animateValue(x, targetXFor(clamped), { type: "spring", stiffness: 320, damping: 34, mass: 0.7 })
    },
    [slides.length, setActive, targetXFor, x]
  )

  const handleDragEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    const threshold = metrics.step / 4
    if (info.offset.x < -threshold || info.velocity.x < -400) {
      goTo(active + 1)
    } else if (info.offset.x > threshold || info.velocity.x > 400) {
      goTo(active - 1)
    } else {
      goTo(active)
    }
  }

  return (
    <section ref={sectionRef} className="relative overflow-x-clip bg-graphite py-3 sm:py-5">
      <div
        ref={viewportRef}
        dir="ltr"
        className="relative min-h-[560px] sm:min-h-[680px] lg:min-h-[800px] overflow-hidden"
      >
        <motion.div
          ref={trackRef}
          className="flex h-full cursor-grab active:cursor-grabbing"
          style={{ x }}
          drag="x"
          dragConstraints={{ left: targetXFor(slides.length - 1), right: targetXFor(0) }}
          dragElastic={0.12}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="shrink-0 w-[86%] sm:w-[82%] lg:w-[78%] px-1.5 sm:px-2"
            >
              <div className="relative h-[560px] sm:h-[680px] lg:h-[800px] overflow-hidden rounded-[20px] sm:rounded-[28px]">
                <HeroPanel slide={slide} isActive={i === active} />
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2 pointer-events-none">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`الشريحة ${i + 1}`}
            className={
              i === active
                ? "h-1.5 w-6 rounded-full bg-mineral-white transition-all pointer-events-auto"
                : "h-1.5 w-1.5 rounded-full bg-mineral-white/40 transition-all hover:bg-mineral-white/70 pointer-events-auto"
            }
          />
        ))}
      </div>
    </section>
  )
}

function HeroPanel({ slide, isActive }: { slide: HeroVideoSlide; isActive: boolean }) {
  return (
    <>
      <video
        key={slide.video}
        autoPlay
        muted
        loop
        playsInline
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
      >
        <source src={slide.video} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,17,17,0.82)_0%,rgba(17,17,17,0.45)_45%,rgba(17,17,17,0.1)_75%)]" />
      <div
        className={
          isActive
            ? "absolute inset-0 bg-black/0 transition-colors duration-500"
            : "absolute inset-0 bg-black/45 transition-colors duration-500"
        }
      />
      <div className="grain-overlay" />

      <div
        dir="rtl"
        className={
          isActive
            ? "relative h-full flex items-center py-14 sm:py-16 opacity-100 transition-opacity duration-500"
            : "relative h-full flex items-center py-14 sm:py-16 opacity-0 pointer-events-none transition-opacity duration-500"
        }
      >
        <div className="site-container w-full">
          <div className="max-w-xl">
            <p className="hero-body text-[11px] font-semibold uppercase tracking-wide text-mineral-white/60 mb-4">
              {slide.eyebrow}
            </p>
            <h1 className="font-display font-bold text-[34px] sm:text-6xl md:text-7xl lg:text-[76px] leading-[1.3] text-mineral-white">
              {slide.headingLines.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-1">
                  <span
                    className={
                      i === slide.headingLines.length - 1
                        ? "hero-line block text-crystal-aqua"
                        : "hero-line block"
                    }
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <p className="hero-body text-mineral-white/70 text-sm sm:text-base md:text-lg leading-relaxed mt-6 sm:mt-8 max-w-xl">
              {slide.body}
            </p>

            <div className="flex flex-wrap gap-3 mt-7 sm:mt-10">
              <Link
                href="/products"
                className="hero-btn group inline-flex items-center gap-2 px-7 py-4 bg-mineral-white text-graphite hover:bg-crystal-aqua transition-colors font-semibold text-[14px] rounded-full"
              >
                تسوقي المجموعة
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/#collection"
                className="hero-btn inline-flex items-center gap-2 px-7 py-4 bg-white/10 border border-white/25 hover:bg-white/20 text-mineral-white transition-colors font-semibold text-[14px] rounded-full backdrop-blur-sm"
              >
                اكتشفي بالرين
              </Link>
            </div>

            <div className="mt-8 sm:mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 text-mineral-white/60 text-[12px]">
              {TRUST_ITEMS.map((item) => (
                <div key={item.label} className="hero-trust flex items-center gap-2">
                  <item.icon className="h-4 w-4 text-crystal-aqua" strokeWidth={1.75} />
                  <span className="font-medium text-mineral-white/80">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
