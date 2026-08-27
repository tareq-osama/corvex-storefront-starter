"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowRight } from "lucide-react"
import { useSession, useLogout } from "@/lib/hooks/use-auth"
import { BrandMark } from "./brand-mark"
import { gsap, ScrollTrigger } from "@/lib/gsap"

const FLAVOR_LINKS = [
  { title: "Original Aqua", href: "/products/original-aqua" },
  { title: "Citrus Boost", href: "/products/citrus-boost" },
  { title: "Berry Charge", href: "/products/berry-charge" },
  { title: "Tropical Glow", href: "/products/tropical-glow" },
  { title: "Lime Refresh", href: "/products/lime-refresh" },
  { title: "Blue Restore", href: "/products/blue-restore" },
]

export function StoreFooter() {
  const router = useRouter()
  const { data: session } = useSession()
  const logout = useLogout()
  const member = session?.member ?? null
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const footerRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".footer-col", {
        opacity: 0,
        y: 28,
        duration: 0.65,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 90%",
          once: true,
        },
      })
    }, footerRef)

    return () => ctx.revert()
  }, [])

  const handleSignOut = async () => {
    await logout.mutateAsync()
    router.push("/")
    router.refresh()
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    setTimeout(() => {
      toast.success("You're on the list — welcome to creestal®.")
      setEmail("")
      setSubmitting(false)
    }, 400)
  }

  return (
    <footer ref={footerRef} className="relative border-t border-graphite/[0.06] bg-mineral-white overflow-x-clip">
      <div className="orb bg-crystal-aqua/20 w-[600px] h-[600px] -bottom-72 left-1/2 -translate-x-1/2" />

      <div className="relative site-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-graphite/[0.06]">
          {/* Brand + newsletter */}
          <div className="footer-col md:col-span-5">
            <Link href="/" className="inline-flex items-center mb-5">
              <BrandMark className="text-2xl" />
            </Link>
            <p className="text-graphite/55 text-sm leading-relaxed max-w-sm">
              Six bold, refreshing flavors packed with real vitamins and
              electrolytes. Sugar-free, guilt-free, and impossible to put down.
            </p>

            <form onSubmit={handleSubscribe} className="mt-8 max-w-sm">
              <div className="text-[11px] text-graphite/50 mb-2.5 font-semibold uppercase tracking-wider">
                Stay in the flow
              </div>
              <div className="flex bg-white border border-graphite/[0.08] rounded-full overflow-hidden focus-within:border-crystal-aqua transition-colors">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 min-w-0 bg-transparent pl-5 pr-2 py-3 text-[13px] text-graphite placeholder:text-graphite/35 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 bg-deep-teal text-mineral-white px-5 text-[12px] font-semibold hover:bg-crystal-aqua hover:text-graphite transition-colors disabled:opacity-60 shrink-0"
                >
                  {submitting ? "…" : "Subscribe"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Shop */}
          <div className="footer-col md:col-span-3">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Shop the lineup
            </p>
            <ul className="space-y-2.5">
              {FLAVOR_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="footer-col md:col-span-2">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Company
            </p>
            <ul className="space-y-2.5">
              <li><Link href="/" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Home</Link></li>
              <li><Link href="/products" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">All products</Link></li>
              <li><Link href="/#story" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Our story</Link></li>
              <li><Link href="/#faq" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="footer-col md:col-span-2">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Account
            </p>
            <ul className="space-y-2.5">
              {member ? (
                <>
                  <li><Link href="/account" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">My account</Link></li>
                  <li><button onClick={handleSignOut} className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Sign out</button></li>
                </>
              ) : (
                <>
                  <li><Link href="/login" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Sign in</Link></li>
                  <li><Link href="/signup" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Create account</Link></li>
                </>
              )}
              <li><Link href="/cart" className="text-[13px] text-graphite/60 hover:text-graphite transition-colors">Cart</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-[12px] text-graphite/40 text-center md:text-left">
            {new Date().getFullYear()} &copy; creestal&reg;. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-[12px] text-graphite/40">
            <span>Zero sugar</span>
            <span>Zero calories</span>
            <span>Real vitamins, real flavor</span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none select-none mt-10 font-display font-semibold text-transparent bg-gradient-to-b from-graphite/[0.07] to-transparent bg-clip-text text-[20vw] leading-none tracking-[-0.04em] text-center"
        >
          creestal
        </div>
      </div>
    </footer>
  )
}
