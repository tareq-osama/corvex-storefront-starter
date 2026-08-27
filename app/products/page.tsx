"use client";

import { Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/store/product-card";
import { ProductGridSkeleton } from "@/components/store/product-grid";
import { useProducts } from "@/lib/hooks/use-products";
import { useCategories } from "@/lib/hooks/use-categories";
import { useProductLiveSync } from "@/lib/hooks/use-live-sync";
import type { ProductSortOption } from "@/lib/types/store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A–Z" },
  { value: "name_desc", label: "Name: Z–A" },
];

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsPageContent />
    </Suspense>
  );
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentSort =
    (searchParams.get("sort") as ProductSortOption) || "newest";
  const currentCategory = searchParams.get("category") || undefined;
  const currentPage = parseInt(searchParams.get("page") || "1");
  const featured = searchParams.get("featured") === "true" || undefined;

  const { data, isLoading } = useProducts({
    sort: currentSort,
    category: currentCategory,
    page: currentPage,
    limit: 20,
    featured,
  });

  useProductLiveSync();
  const { data: categoriesData } = useCategories();
  const categories =
    categoriesData?.categories?.filter((c) => c.product_count > 0) ?? [];

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      if (key !== "page") params.delete("page");
      router.push(`/products?${params.toString()}`);
    },
    [searchParams, router],
  );

  const allProducts = data?.products ?? [];
  const singles = allProducts.filter((p) => !p.tags.includes("pack"));
  const packs = allProducts.filter((p) => p.tags.includes("pack"));
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="relative overflow-x-clip">
      <div className="orb bg-crystal-aqua/15 w-[480px] h-[480px] -top-40 -right-56" />

      <div className="relative py-16 md:py-20">
        {/* ── Header & Filters ── */}
        <div className="site-container mb-14">
          <h1 className="font-display font-bold text-graphite text-4xl md:text-6xl tracking-[-0.03em] leading-[1]">
            {featured ? "Featured flavors." : "The full lineup."}
          </h1>
          {total > 0 && (
            <p className="text-graphite/50 text-sm mt-4">
              {total} product{total !== 1 ? "s" : ""}, every single one zero
              sugar.
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 mt-10">
            {categories.length > 0 && (
              <Select
                value={currentCategory ?? "all"}
                onValueChange={(v) =>
                  updateParam("category", v === "all" ? null : v)
                }
              >
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.name} ({cat.product_count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Select
              value={currentSort}
              onValueChange={(v) => updateParam("sort", v)}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(currentCategory || featured) && (
              <button
                onClick={() => router.push("/products")}
                className="h-10 px-4 text-[13px] font-medium rounded-full text-graphite/55 hover:text-graphite hover:bg-graphite/[0.03] transition-colors w-full sm:w-auto"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* ── Singles Grid ── */}
        {isLoading ? (
          <div className="px-2">
            <ProductGridSkeleton count={6} columns={3} />
          </div>
        ) : (
          singles.length > 0 && (
            <div className="px-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-2">
                {singles.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )
        )}

        {/* ── Packs ── */}
        {!isLoading && packs.length > 0 && (
          <div className="mt-24 md:mt-32">
            <div className="site-container mb-14">
              <div className="section-label mb-6">Value packs</div>
              <h2 className="font-display font-bold text-graphite text-3xl md:text-5xl tracking-[-0.03em] leading-[1]">
                Stock up &amp;
                <br />
                <span className="text-graphite/35">save more.</span>
              </h2>
              <p className="text-graphite/50 text-sm mt-4">
                Save up to 51% versus buying singles.
              </p>
            </div>

            <div className="px-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {packs.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="site-container">
            <div className="flex items-center justify-center gap-3 mt-16">
              <button
                disabled={currentPage <= 1}
                onClick={() => updateParam("page", String(currentPage - 1))}
                className={cn(
                  "h-10 px-5 text-[13px] font-semibold rounded-full border border-graphite/[0.08] transition-colors",
                  currentPage <= 1
                    ? "text-graphite/30 cursor-not-allowed"
                    : "text-graphite hover:bg-graphite/[0.03]",
                )}
              >
                Previous
              </button>
              <span className="text-[13px] text-graphite/50 px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => updateParam("page", String(currentPage + 1))}
                className={cn(
                  "h-10 px-5 text-[13px] font-semibold rounded-full border border-graphite/[0.08] transition-colors",
                  currentPage >= totalPages
                    ? "text-graphite/30 cursor-not-allowed"
                    : "text-graphite hover:bg-graphite/[0.03]",
                )}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
