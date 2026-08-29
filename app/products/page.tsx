import type { Metadata } from "next"
import { ProductsPageClient } from "@/components/store/products-page-client"

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse our full product catalog — quality items across every category, with fast, secure checkout.",
  alternates: { canonical: "/products" },
}

export default function ProductsPage() {
  return <ProductsPageClient />
}
