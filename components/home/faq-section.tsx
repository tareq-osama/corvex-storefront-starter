"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import type { ReactNode } from "react"

const CITE = "text-deep-teal underline decoration-1 underline-offset-2 decoration-deep-teal/40 hover:decoration-deep-teal transition-colors"

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "What's actually in creestal®?",
    a: <>
      The good stuff — and nothing else. Each can is built from filtered water,
      real{" "}
      <a href="https://ods.od.nih.gov/factsheets/list-all/" target="_blank" rel="noopener noreferrer" className={CITE}>
        vitamins
      </a>{" "}
      (B3, B6, B12, Vitamin C, and more depending on flavor),{" "}
      <a href="https://www.healthline.com/nutrition/electrolytes" target="_blank" rel="noopener noreferrer" className={CITE}>
        electrolytes for deep hydration
      </a>
      , and natural flavors that actually taste bold and refreshing. Zero sugar,
      zero artificial dyes, zero fillers. Just clean, functional hydration that
      tastes incredible.
    </>,
  },
  {
    q: "Is every flavor zero sugar and zero calories?",
    a: <>
      Yes, every single one. Zero sugar, zero calories — and zero artificial
      sweeteners too. The bold flavor comes entirely from natural sources, which
      is why creestal® tastes like a real drink and not a diet substitute.{" "}
      The{" "}
      <a href="https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sugar/added-sugars" target="_blank" rel="noopener noreferrer" className={CITE}>
        American Heart Association
      </a>{" "}
      recommends limiting added sugars to stay at your best — creestal® makes
      that effortless with zero grams in every can.
    </>,
  },
  {
    q: "How should I drink creestal®?",
    a: <>
      Cold, every time. creestal® is engineered to taste best straight from the
      fridge — crisp, light, and intensely refreshing. Think of it as your
      go-to for morning{" "}
      <a href="https://www.cdc.gov/nutrition/data-statistics/plain-water-the-healthier-choice.html" target="_blank" rel="noopener noreferrer" className={CITE}>
        hydration
      </a>
      , post-workout recovery, or that 3pm pick-me-up when coffee feels like
      too much.
    </>,
  },
  {
    q: "Which flavor should I start with?",
    a: <>
      Start with what your body needs most: Citrus Boost for an{" "}
      <a href="https://www.health.harvard.edu/mind-and-mood/what-are-the-benefits-of-vitamin-c" target="_blank" rel="noopener noreferrer" className={CITE}>
        immunity kick
      </a>
      , Berry Charge for mental focus and clarity, Tropical Glow for skin
      health and radiance, Lime Refresh for deep hydration, Blue Restore for
      post-workout recovery, or Original Aqua for the purest, most refreshing
      place to start. Any one of them will change what you think a healthy
      drink should taste like.
    </>,
  },
  {
    q: "Do you ship nationwide?",
    a: "Yes — every order ships nationwide. You'll see exact delivery estimates at checkout once you enter your address.",
  },
  {
    q: "Can I buy creestal® as a multi-flavor pack?",
    a: "Yes! Our value packs let you bundle your favorites at up to 51% off versus buying singles. Try the Starter Variety Pack to experience all six flavors, or stock up on the one you can't live without. Either way, your fridge will thank you.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const sectionRef = useRef<HTMLElement>(null)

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

      tl.from(".faq-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".faq-item", { opacity: 0, y: 20, duration: 0.55, stagger: 0.08 }, "-=0.5")
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="faq" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl tracking-[-0.03em] leading-[1.05]">
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block">Frequently asked</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block text-graphite/35">questions.</span>
            </span>
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={item.q}
                className={cn(
                  "faq-item border rounded-2xl px-6 transition-colors",
                  isOpen
                    ? "border-deep-teal/30 bg-deep-teal/[0.04]"
                    : "border-graphite/[0.07] bg-white"
                )}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 text-left py-5"
                >
                  <span className="font-display font-semibold text-graphite text-[15px] md:text-base tracking-tight">
                    {item.q}
                  </span>
                  <Plus
                    className={cn(
                      "h-4 w-4 text-deep-teal shrink-0 transition-transform duration-300",
                      isOpen && "rotate-45"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    isOpen ? "max-h-56 pb-5" : "max-h-0"
                  )}
                >
                  <p className="text-graphite/60 text-[14px] leading-relaxed">{item.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
