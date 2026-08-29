"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { ArrowLeft, Check } from "lucide-react"
import { gsap } from "@/lib/gsap"

const PERKS = [
  "Be the first to know about new arrivals",
  "Exclusive invites to limited-run drops",
  "Subscriber-only discounts",
]

export function NewsletterCta() {
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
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

      tl.from(".nl-line", { y: "105%", duration: 0.9, stagger: 0.13 })
        .from(".nl-body", { opacity: 0, y: 18, duration: 0.65 }, "-=0.5")
        .from(".nl-perk", { opacity: 0, x: 16, duration: 0.5, stagger: 0.09 }, "-=0.4")
        .from(".nl-form", { opacity: 0, y: 24, duration: 0.65 }, "-=0.6")
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    setTimeout(() => {
      toast.success("You're subscribed — welcome!")
      setSubmitted(true)
      setSubmitting(false)
      setEmail("")
    }, 400)
  }

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-14 md:py-20">
      <div className="site-container">
        <div className="overflow-hidden rounded-[32px] bg-graphite">
          <div className="flex min-h-[360px] sm:min-h-[420px] flex-col justify-center p-6 sm:p-8 md:min-h-[420px] md:p-10 lg:p-14">
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-[1.3] tracking-[-0.02em] text-mineral-white md:text-4xl lg:text-5xl">
              <span className="block overflow-hidden pb-1">
                <span className="nl-line block">Something new</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="nl-line block">is on the way.</span>
              </span>
            </h2>

            <p className="nl-body mt-5 max-w-md text-[15px] leading-relaxed text-white/80">
              Be the first to know about new arrivals, and get a welcome
              discount when you subscribe.
            </p>

            <ul className="mt-7 space-y-3">
              {PERKS.map((perk) => (
                <li key={perk} className="nl-perk flex items-start gap-3 text-sm">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-white/90">{perk}</span>
                </li>
              ))}
            </ul>

            <div className="nl-form mt-6 max-w-md">
              {submitted ? (
                <div className="rounded-2xl border border-white/18 bg-white/14 p-4 text-white backdrop-blur-md">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                    You're subscribed.
                  </div>
                  <p className="text-xs leading-relaxed text-white/72">
                    We'll let you know as soon as there's something new. In the
                    meantime,{" "}
                    <Link href="/products" className="font-semibold text-white underline underline-offset-4">
                      browse the full collection
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Your email
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-2xl sm:rounded-full bg-white/90 p-1.5 shadow-[0_14px_38px_rgba(4,24,29,0.14)] backdrop-blur-md">
                    <input
                      id="newsletter-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email"
                      className="min-h-10 flex-1 bg-transparent px-4 py-2 text-[13px] text-graphite placeholder:text-graphite/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-deep-teal px-5 text-[12px] font-semibold text-mineral-white transition-colors hover:bg-crystal-aqua hover:text-graphite disabled:opacity-60"
                    >
                      {submitting ? "Subscribing..." : "Subscribe"}
                      {!submitting && <ArrowLeft className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-white/56">
                    Prefer to browse first?{" "}
                    <Link href="/products" className="text-white underline underline-offset-4">
                      Shop the collection
                    </Link>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
