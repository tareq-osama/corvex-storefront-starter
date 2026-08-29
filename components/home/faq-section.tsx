"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, ScrollTrigger } from "@/lib/gsap"
import type { ReactNode } from "react"

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "How long does shipping take?",
    a: "Most orders ship within 1–3 business days. Delivery times vary by destination, and you'll see an estimated arrival window at checkout before you complete your order.",
  },
  {
    q: "Can I track my order?",
    a: "Yes — once your order ships, you'll receive a confirmation with tracking details so you can follow it every step of the way.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit and debit cards, along with other secure payment options available at checkout.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "Absolutely. If something isn't right, reach out within our return window and we'll help you sort out a return or exchange.",
  },
  {
    q: "How do I know if an item is in stock?",
    a: "Product pages always reflect live availability. If an item is shown as available, it's ready to order.",
  },
  {
    q: "Do you ship internationally?",
    a: "We ship to a wide range of destinations. Enter your address at checkout to see available shipping options and rates for your location.",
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
          <h2 className="font-display font-bold text-graphite text-3xl sm:text-4xl md:text-5xl tracking-[-0.02em] leading-[1.3]">
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block">Frequently</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="faq-line block text-graphite">asked questions.</span>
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
                  className="w-full flex items-center justify-between gap-4 text-right py-5"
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
