"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useCartContext } from "./cart-context"
import { BrandMark } from "./brand-mark"
import { useSession, useLogout } from "@/lib/hooks/use-auth"
import { useProductSearch } from "@/lib/hooks/use-products"
import { useCategories } from "@/lib/hooks/use-categories"
import { toProxiedImageSrc } from "@/lib/image"
import { getProductAccent } from "@/lib/product-accent"
import { PriceDisplay } from "./price-display"
import { Search, ShoppingBag, Menu, X, User, ArrowLeft, ArrowUpLeft, ChevronDown, Package } from "lucide-react"
import type { StoreProduct } from "@/lib/types/store"
import type { WorkspaceInfo } from "@/lib/corvex/workspace"

const NAV_ITEMS = [
  { title: "Home", href: "/" },
  { title: "Shop", href: "/products", hasMegaMenu: true },
  { title: "Our Collection", href: "/#collection" },
  { title: "Our Story", href: "/#story" },
]

function SearchResultCard({ product, onClick, brandName }: { product: StoreProduct; onClick: () => void; brandName: string }) {
  const meta = getProductAccent(product)
  const imageSrc = product.thumbnail_url ? toProxiedImageSrc(product.thumbnail_url) ?? product.thumbnail_url : null

  return (
    <Link href={`/products/${product.handle}`} onClick={onClick} className="group block">
      <div
        className={cn(
          "relative aspect-[4/5] overflow-hidden rounded-lg bg-graphite/[0.05]",
          !imageSrc && meta.tint
        )}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.name}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className={cn("h-6 w-6", meta.accent)} strokeWidth={1.25} fill="currentColor" fillOpacity={0.12} />
          </div>
        )}
      </div>
      <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-graphite/40">{brandName}</p>
      <h4 className="text-[12.5px] font-semibold text-graphite leading-snug truncate">{product.name}</h4>
      <PriceDisplay price={product.price} currency={product.currency} size="sm" className="mt-0.5 text-[11px] [&_span]:text-[11px] [&_span]:font-semibold" />
    </Link>
  )
}

const MEGA_MENU_PROMOS = [
  {
    title: "Featured Picks",
    subtitle: "The newest additions to the collection",
    href: "/products?featured=true",
  },
  {
    title: "Full Collection",
    subtitle: "Browse everything we offer",
    href: "/products",
  },
]

export function StoreHeader({ workspace }: { workspace: WorkspaceInfo }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [scrolled, setScrolled] = useState(false)
  const [navVisible, setNavVisible] = useState(true)
  const lastScrollY = useRef(0)
  const searchRootRef = useRef<HTMLDivElement>(null)
  const { itemCount, openDrawer } = useCartContext()
  const { data: session } = useSession()
  const logout = useLogout()

  const member = session?.member ?? null

  const { data: searchResults, isFetching: isSearching } = useProductSearch(debouncedQuery)
  const searchProducts = searchResults?.products.slice(0, 6) ?? []

  const { data: categoriesData } = useCategories()
  const categories = categoriesData?.categories ?? []
  const categoryMidpoint = Math.ceil(categories.length / 2)
  const categoriesColA = categories.slice(0, categoryMidpoint)
  const categoriesColB = categories.slice(categoryMidpoint)

  // Debounce the query before it hits the search API.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 300)
    return () => clearTimeout(t)
  }, [searchQuery])

  // Search must never persist across navigation — it's a self-contained
  // overlay, not page state.
  useEffect(() => {
    setSearchOpen(false)
    setSearchQuery("")
  }, [pathname])

  // Close on outside click and Escape.
  useEffect(() => {
    if (!searchOpen) return
    const onClickOutside = (e: MouseEvent) => {
      if (searchRootRef.current && !searchRootRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false)
    }
    document.addEventListener("mousedown", onClickOutside)
    document.addEventListener("keydown", onEscape)
    return () => {
      document.removeEventListener("mousedown", onClickOutside)
      document.removeEventListener("keydown", onEscape)
    }
  }, [searchOpen])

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

  const submitSearch = () => {
    const q = searchQuery.trim()
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`)
      setSearchOpen(false)
      setSearchQuery("")
      setMobileMenuOpen(false)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submitSearch()
  }

  const closeSearch = () => {
    setSearchOpen(false)
    setSearchQuery("")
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
            <BrandMark
              className="h-4 sm:h-5"
              variant={isOverlay ? "light" : "dark"}
              name={workspace.name}
              logoUrl={workspace.logo_url}
              logoLightUrl={workspace.logo_light_url}
              logoDarkUrl={workspace.logo_dark_url}
            />
          </Link>

          {/* Desktop Nav */}
          <nav
            className={cn(
              "hidden md:flex items-center gap-1 rounded-full px-2 py-1.5 border transition-all duration-500",
              isOverlay
                ? "bg-white/30 border-white/50 backdrop-blur-sm"
                : "bg-graphite/[0.03] border-graphite/[0.06]"
            )}
            onMouseLeave={() => setShopMenuOpen(false)}
          >
            {NAV_ITEMS.map(item => (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => item.hasMegaMenu && setShopMenuOpen(true)}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1 px-4 py-1.5 text-[13px] font-medium rounded-full transition-colors",
                    isActive(item.href)
                      ? "bg-white text-graphite shadow-sm"
                      : isOverlay ? "text-white hover:bg-white/20" : "text-graphite hover:bg-white/60"
                  )}
                >
                  {item.title}
                  {item.hasMegaMenu && <ChevronDown className="h-3 w-3" />}
                </Link>
              </div>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-9 w-9 rounded-full transition-all duration-500",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50 text-white"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite"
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
                "h-9 w-9 rounded-full relative transition-all duration-500",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50 text-white"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite"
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
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50 text-white" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite")} asChild>
                  <Link href="/account" className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> My Account
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50 text-white" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite")} onClick={handleSignOut}>
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className={cn("h-9 text-[13px] rounded-full hidden sm:inline-flex transition-all duration-500", isOverlay ? "bg-white/30 border-white/40 hover:bg-white/50 text-white" : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite")} asChild>
                  <Link href="/login">Log In</Link>
                </Button>
                <Button size="sm" className="h-9 text-[13px] rounded-full bg-crystal-aqua text-graphite hover:bg-deep-teal hover:text-mineral-white hidden sm:inline-flex" asChild>
                  <Link href="/products" className="flex items-center gap-1.5">
                    Shop Now <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            )}

            <Button
              variant="ghost" size="icon"
              className={cn(
                "h-9 w-9 rounded-full md:hidden transition-all duration-500",
                isOverlay
                  ? "bg-white/30 border-white/40 hover:bg-white/50 text-white"
                  : "bg-graphite/[0.03] border-graphite/[0.06] hover:bg-graphite/[0.06] text-graphite"
              )}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mega menu: Shop */}
        {shopMenuOpen && (
          <div
            className="hidden md:block absolute inset-x-0 top-full border-t border-graphite/[0.06] bg-mineral-white shadow-[0_24px_50px_rgba(17,17,17,0.08)]"
            onMouseEnter={() => setShopMenuOpen(true)}
            onMouseLeave={() => setShopMenuOpen(false)}
          >
            <div className="site-container grid grid-cols-[1fr_1fr_2fr] gap-10 py-10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-graphite/45 mb-4">
                  Categories
                </p>
                <ul className="space-y-2.5">
                  {categories.length > 0 ? (
                    categoriesColA.map(category => (
                      <li key={category.slug}>
                        <Link
                          href={`/categories/${category.slug}`}
                          onClick={() => setShopMenuOpen(false)}
                          className="text-sm text-graphite/70 hover:text-graphite transition-colors"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))
                  ) : (
                    <li>
                      <Link
                        href="/products"
                        onClick={() => setShopMenuOpen(false)}
                        className="text-sm text-graphite/70 hover:text-graphite transition-colors"
                      >
                        Shop All
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
              <div>
                {categoriesColB.length > 0 && (
                  <ul className="space-y-2.5">
                    {categoriesColB.map(category => (
                      <li key={category.slug}>
                        <Link
                          href={`/categories/${category.slug}`}
                          onClick={() => setShopMenuOpen(false)}
                          className="text-sm text-graphite/70 hover:text-graphite transition-colors"
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/products"
                  onClick={() => setShopMenuOpen(false)}
                  className="inline-block mt-6 text-sm font-semibold text-graphite hover:text-graphite/60 transition-colors"
                >
                  All Products
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {MEGA_MENU_PROMOS.map(promo => (
                  <Link
                    key={promo.href}
                    href={promo.href}
                    onClick={() => setShopMenuOpen(false)}
                    className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-graphite p-4"
                  >
                    <p className="font-display font-semibold text-white text-base leading-[1.3]">{promo.title}</p>
                    <p className="text-[11px] text-white/70 mt-0.5">{promo.subtitle}</p>
                    <ArrowUpLeft className="absolute top-3 end-3 h-4 w-4 text-white/80 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Search bar */}
        {searchOpen && (
          <div ref={searchRootRef} className="relative border-t border-graphite/[0.06] py-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full h-11 ps-4 pe-11 text-[15px] rounded-full border border-graphite/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-crystal-aqua"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="absolute end-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-graphite/40 hover:bg-graphite/[0.06] hover:text-graphite transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {/* Live results dropdown */}
            {debouncedQuery.length > 0 && (
              <div className="absolute inset-x-0 top-full mt-2 rounded-2xl border border-graphite/[0.08] bg-white shadow-[0_18px_50px_rgba(18,31,34,0.14)] overflow-hidden max-h-[70vh] overflow-y-auto">
                {isSearching ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 p-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i}>
                        <div className="aspect-[4/5] rounded-lg bg-graphite/[0.05] animate-pulse" />
                        <div className="h-2.5 w-3/4 rounded bg-graphite/[0.05] animate-pulse mt-2" />
                      </div>
                    ))}
                  </div>
                ) : searchProducts.length > 0 ? (
                  <>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 p-4">
                      {searchProducts.map((product) => (
                        <SearchResultCard key={product.id} product={product} onClick={closeSearch} brandName={workspace.name} />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={submitSearch}
                      className="block w-full border-t border-graphite/[0.06] py-3 text-center text-[13px] font-semibold text-graphite hover:bg-graphite/[0.03] transition-colors"
                    >
                      View all results for &ldquo;{debouncedQuery}&rdquo;
                    </button>
                  </>
                ) : (
                  <p className="p-4 text-center text-sm text-graphite/45">
                    No results found for &ldquo;{debouncedQuery}&rdquo;
                  </p>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </header>

    {/* Mobile Nav — full-screen panel */}
    <div
      aria-hidden={!mobileMenuOpen}
      className={cn(
        "md:hidden fixed inset-0 z-[100] h-[100dvh] w-full bg-mineral-white transition-transform duration-300 ease-in-out",
        mobileMenuOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
      )}
    >
      <div className="flex h-16 items-center justify-between px-6 border-b border-graphite/[0.06]">
        <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
          <BrandMark className="h-5" name={workspace.name} logoUrl={workspace.logo_url} />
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
              <button onClick={handleSignOut} className="block w-full text-right px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl text-destructive hover:bg-graphite/[0.03] transition-colors">Log Out</button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3.5 text-2xl font-display font-semibold rounded-2xl text-graphite hover:bg-graphite/[0.03] transition-colors">Log In</Link>
          )}
        </div>

        <Link
          href="/products"
          onClick={() => setMobileMenuOpen(false)}
          className="mt-auto flex items-center justify-center gap-2 px-4 py-4 text-base font-semibold rounded-full bg-crystal-aqua text-graphite hover:bg-deep-teal hover:text-mineral-white"
        >
          Shop Now <ArrowLeft className="h-4 w-4" />
        </Link>
      </nav>
    </div>
    </>
  )
}
