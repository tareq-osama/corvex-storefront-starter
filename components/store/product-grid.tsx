"use client"

import { cn } from "@/lib/utils"
import { ProductCard } from "./product-card"
import type { StoreProduct } from "@/lib/types/store"

const COLS_CLASS: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

interface ProductGridProps {
  products: StoreProduct[]
  columns?: 2 | 3 | 4
  className?: string
}

export function ProductGrid({ products, columns = 3, className }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-graphite/50 text-sm">لا توجد فساتين مطابقة.</p>
      </div>
    )
  }

  return (
    <div className={cn('grid gap-5', COLS_CLASS[columns], className)}>
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export function ProductGridSkeleton({ count = 6, columns = 3 }: { count?: number; columns?: 2 | 3 | 4 }) {
  return (
    <div className={cn('grid gap-5', COLS_CLASS[columns])}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="aspect-[4/5] rounded-3xl bg-graphite/[0.03] border border-graphite/[0.06] animate-pulse"
        />
      ))}
    </div>
  )
}
