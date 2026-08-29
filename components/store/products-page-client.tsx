"use client";

import { Suspense, useCallback, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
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
  { value: "name_asc", label: "Name: A – Z" },
  { value: "name_desc", label: "Name: Z – A" },
];

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-graphite/[0.08] py-6 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-graphite">
          {title}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-graphite/50 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function ProductsPageClient() {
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
  const categories = categoriesData?.categories ?? [];
  const activeCategory = categories.find((c) => c.slug === currentCategory);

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

  const toggleCategory = (slug: string) => {
    updateParam("category", currentCategory === slug ? null : slug);
  };

  const allProducts = data?.products ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);
  const hasActiveFilters = Boolean(currentCategory || featured);

  return (
    <div className="relative overflow-x-clip">
      <div className="orb bg-crystal-aqua/15 w-[480px] h-[480px] -top-40 -right-56" />

      <div className="relative site-container py-12 md:py-16">
        <h1 className="font-display font-bold text-graphite text-3xl md:text-4xl leading-[1.3] mb-10">
          {featured ? "Featured picks from our collection." : "Shop all products."}
        </h1>

        <div className="grid lg:grid-cols-[240px_1fr] gap-10 lg:gap-14">
          {/* Sidebar */}
          <aside>
            {total > 0 && (
              <span className="inline-flex items-center rounded-full border border-graphite/[0.12] px-4 py-1.5 text-sm font-medium text-graphite/70">
                {total} products
              </span>
            )}

            <div className="mt-6">
              <FilterSection title="Categories">
                <div className="space-y-3.5">
                  {categories.map((cat) => {
                    const isActive = currentCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => toggleCategory(cat.slug)}
                        className="flex w-full items-center justify-between gap-3 text-start"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors shrink-0",
                              isActive ? "bg-graphite border-graphite" : "border-graphite/25"
                            )}
                          >
                            {isActive && <span className="h-1.5 w-1.5 rounded-[1px] bg-mineral-white" />}
                          </span>
                          <span className={cn("text-sm", isActive ? "text-graphite font-medium" : "text-graphite/70")}>
                            {cat.name}
                          </span>
                        </span>
                        <span className="text-xs text-graphite/35">{cat.product_count}</span>
                      </button>
                    );
                  })}
                </div>
              </FilterSection>
            </div>
          </aside>

          {/* Grid */}
          <div>
            {/* Active filters + sort */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="flex flex-wrap items-center gap-3">
                {activeCategory && (
                  <button
                    onClick={() => updateParam("category", null)}
                    className="inline-flex items-center gap-2 rounded-full border border-graphite/[0.15] px-3.5 py-1.5 text-xs font-medium text-graphite"
                  >
                    {activeCategory.name}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {featured && (
                  <button
                    onClick={() => updateParam("featured", null)}
                    className="inline-flex items-center gap-2 rounded-full border border-graphite/[0.15] px-3.5 py-1.5 text-xs font-medium text-graphite"
                  >
                    Featured
                    <X className="h-3 w-3" />
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    onClick={() => router.push("/products")}
                    className="text-xs font-semibold text-graphite/50 hover:text-graphite transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <Select value={currentSort} onValueChange={(v) => updateParam("sort", v)}>
                <SelectTrigger className="w-full sm:w-[200px]">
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
            </div>

            {isLoading ? (
              <ProductGridSkeleton count={6} columns={3} />
            ) : allProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-10">
                {allProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-graphite/50 text-sm">No products found.</p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
