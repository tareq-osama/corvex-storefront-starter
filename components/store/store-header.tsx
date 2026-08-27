"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useCartContext } from "./cart-context"
import { BrandMark } from "./brand-mark"
import { useSession, useLogout } from "@/lib/hooks/use-auth"
import { Search, ShoppingBag, Menu, X, User, ArrowRight } from "lucide-react"

const NAV_ITEMS = [
  { title: "Home", href: "/" },
  { title: "Shop", href: "/products" },
  { title: "Flavors", href: "/#flavors" },
  { title: "Our Story", href: "/#story" },
]

export function StoreHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [scrolled, setScrolled] = useState(false)
  const [navVisible, setNavVisible] = useState(true)
  const lastScrollY = useRef(0)
  const { itemCount, openDrawer } = useCartContext()
  const { data: session } = useSession()
  const logout = useLogout()

  const member = session?.member ?? null

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 8)

      if (y < 8) {
        setNavVisible(true)
      } else if (y < lastScrollY.current - 4) {
        setNavVisible(true)
      } else if (y > lastScrollY.current + 4) {
        setNavVisible(false)
        setMobileMenuOpen(false)
      }

      lastScrollY.current = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileMenuOpen])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    if (href.startsWith("/#")) return false
    return pathname.startsWith(href)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`)
      setSearchOpen(false)
      setMobileMenuOpen(false)
    }
  }

  const handleSignOut = async () => {
    await logout.mutateAsync()
    setMobileMenuOpen(false)
    router.push("/")
    router.refresh()
  }

  const isHome = pathname === "/"
  const isOverlay = isHome && !scrolled

  return (
    <>
    <header
      className={cn(
        "top-0 z-50 w-full transition-all duration-300",
        isHome ? "fixed" : "sticky",
        navVisible ? "translate-y-0" : "-translate-y-full",
        isOverlay
          ? "bg-transparent border-b border-transparent"
          : scrolled
            ? "bg-mineral-white/85 backdrop-blur-xl border-b border-graphite/[0.06]"
            : "bg-mineral-white/40 backdrop-blur-md border-b border-transparent"
      )}
    >
      <div className="site-container">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center shrink-0">
            <BrandMark className="h-5 sm:h-6" />
          </Link>

          {/* Desktop Nav */}
          <nav className={cn(
            "hidden md:flex items-center gap-1 rounded-full px-2 py-1.5 border transition-all duration-500",
            isOverlay
              ? "bg-white/30 border-white/50 backdrop-blur-sm"
              : "bg-graphite/[0.03] border-graphite/[0.06]"
          )}>
            {NAV_ITEMS.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-4 py-1.5 text-[13px] font-medium rounded-full transition-colors",
                  isActive(item.href)
                    ? "bg-white text-graphite shadow-sm"
                    : "text-graphite hover:bg-white/60"
                )}
              >
                {item.title}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-9 w-9 rounded-full transition-all duration-500 text-graphite",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]"
              )}
              onClick={() => setSearchOpen(v => !v)}
            >
              <Search className="h-4 w-4" />
              <span className="sr-only">Search</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-9 w-9 rounded-full relative transition-all duration-500 text-graphite",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]"
              )}
              onClick={openDrawer}
            >
              <ShoppingBag className="h-4 w-4" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-deep-teal text-mineral-white text-[10px] font-semibold rounded-full h-4.5 min-w-[1.125rem] flex items-center justify-center px-1">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
              <span className="sr-only">Cart</span>
            </Button>

            {member ? (
              <>
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] text-graphite rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]")} asChild>
                  <Link href="/account" className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Account
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] text-graphite rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]")} onClick={handleSignOut}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] text-graphite rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]")} asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button size="sm" className="h-9 text-[13px] rounded-full bg-crystal-aqua text-graphite hover:bg-[#26dbec] hidden sm:inline-flex" asChild>
                  <Link href="/products" className="flex items-center gap-1.5">
                    Shop now <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            )}

            <Button
              variant="ghost" size="icon"
              className={cn(
                "h-9 w-9 rounded-full md:hidden transition-all duration-500 text-graphite",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06]"
              )}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className="border-t border-graphite/[0.06] py-3">
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flavors..."
              className="w-full h-11 px-4 text-[15px] rounded-full border border-graphite/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-crystal-aqua"
            />
          </form>
        )}

      </div>
    </header>

    {/* Mobile Nav — full-screen panel, slides in from the right */}
    <div
      aria-hidden={!mobileMenuOpen}
      className={cn(
        "md:hidden fixed inset-0 z-[100] h-[100dvh] w-full bg-mineral-white transition-transform duration-300 ease-in-out",
        mobileMenuOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
      )}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b border-graphite/[0.06]">
        <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
          <BrandMark className="text-xl" />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite"
          onClick={() => setMobileMenuOpen(false)}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close menu</span>
        </Button>
      </div>

      <nav className="flex flex-col h-[calc(100dvh-4rem)] overflow-y-auto px-6 py-8">
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl transition-colors",
                isActive(item.href)
                  ? "text-graphite bg-graphite/[0.05]"
                  : "text-graphite hover:bg-graphite/[0.03]"
              )}
            >
              {item.title}
            </Link>
          ))}
          {member ? (
            <>
              <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl text-graphite hover:bg-graphite/[0.03] transition-colors">My Account</Link>
              <button onClick={handleSignOut} className="block w-full text-left px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl text-destructive hover:bg-graphite/[0.03] transition-colors">Sign out</button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl text-graphite hover:bg-graphite/[0.03] transition-colors">Sign in</Link>
          )}
        </div>

        <Link
          href="/products"
          onClick={() => setMobileMenuOpen(false)}
          className="mt-auto flex items-center justify-center gap-2 px-4 py-4 text-base font-semibold rounded-full bg-crystal-aqua text-graphite hover:bg-[#26dbec]"
        >
          Shop now <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>
    </div>
    </>
  )
}
