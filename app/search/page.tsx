"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid"
import { useProductSearch } from "@/lib/hooks/use-products"

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  )
}

function SearchPageContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") || ""

  const [query, setQuery] = useState(initialQuery)
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  const { data, isLoading } = useProductSearch(debouncedQuery)
  const total = data?.total ?? 0

  return (
    <div className="site-container py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">
          الرئيسية
        </Link>
        <span>/</span>
        <span className="text-foreground">نتائج البحث</span>
      </nav>

      <h1 className="text-2xl font-bold mb-6">البحث عن فستان</h1>

      {/* Search input */}
      <div className="max-w-md mb-8">
        <Input
          type="text"
          placeholder="ابحثي عن فستان..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="h-10"
          autoFocus
        />
      </div>

      {/* Results */}
      {debouncedQuery.length === 0 ? (
        <p className="text-muted-foreground text-sm">اكتبي كلمة للبحث عن فستان.</p>
      ) : isLoading ? (
        <ProductGridSkeleton count={8} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-6">
            {total === 1 ? "نتيجة واحدة" : `${total} نتيجة`} لـ «{debouncedQuery}»
          </p>
          <ProductGrid products={data?.products ?? []} />
        </>
      )}
    </div>
  )
}
