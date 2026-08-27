"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { ArrowLeft, Check } from "lucide-react"
import { gsap } from "@/lib/gsap"
import { toProxiedImageSrc } from "@/lib/image"

const NEWSLETTER_IMAGE = "/v/vault-uploads/1787862052755-i6qv32.png"

const PERKS = [
  "أول من يعلم بكل تصميم جديد في مجموعة بالرين",
  "دعوات حصرية لعروض ومجموعات محدودة",
  "خصومات خاصة بالمشتركين فقط",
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
      toast.success("تم تسجيلك بنجاح — أهلًا بك في LEVELSEVIN.")
      setSubmitted(true)
      setSubmitting(false)
      setEmail("")
    }, 400)
  }

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-14 md:py-20">
      <div className="site-container">
        <div className="grid overflow-hidden rounded-[32px] bg-graphite md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="relative min-h-[240px] sm:min-h-[320px] overflow-hidden md:order-2 md:min-h-[520px]">
            <Image
              src={toProxiedImageSrc(NEWSLETTER_IMAGE) ?? NEWSLETTER_IMAGE}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 1280px) 620px, (min-width: 768px) 52vw, 100vw"
              className="object-cover object-top"
            />
          </div>

          <div className="flex min-h-[360px] sm:min-h-[420px] flex-col justify-center p-6 sm:p-8 md:min-h-[520px] md:p-10 lg:p-14">
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-[1.3] tracking-[-0.02em] text-mineral-white md:text-4xl lg:text-5xl">
              <span className="block overflow-hidden pb-1">
                <span className="nl-line block">فستانك القادم</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="nl-line block">في انتظارك.</span>
              </span>
            </h2>

            <p className="nl-body mt-5 max-w-md text-[15px] leading-relaxed text-white/80">
              كوني أول من يعلم بكل تصميم جديد من مجموعة بالرين، واحصلي على
              خصم ترحيبي عند الاشتراك.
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
                    تم تسجيلك بنجاح.
                  </div>
                  <p className="text-xs leading-relaxed text-white/72">
                    فستانك القادم أقرب مما تتخيلين. في هذه الأثناء،{" "}
                    <Link href="/products" className="font-semibold text-white underline underline-offset-4">
                      تصفحي المجموعة كاملة
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    البريد الإلكتروني
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-2xl sm:rounded-full bg-white/90 p-1.5 shadow-[0_14px_38px_rgba(4,24,29,0.14)] backdrop-blur-md">
                    <input
                      id="newsletter-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="بريدك الإلكتروني"
                      className="min-h-10 flex-1 bg-transparent px-4 py-2 text-[13px] text-graphite placeholder:text-graphite/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-deep-teal px-5 text-[12px] font-semibold text-mineral-white transition-colors hover:bg-crystal-aqua hover:text-graphite disabled:opacity-60"
                    >
                      {submitting ? "جارٍ الاشتراك..." : "اشتراك"}
                      {!submitting && <ArrowLeft className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-white/56">
                    تفضلين التصفح أولًا؟{" "}
                    <Link href="/products" className="text-white underline underline-offset-4">
                      تسوقي المجموعة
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
