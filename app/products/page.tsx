import type { Metadata } from "next"
import { ProductsPageClient } from "@/components/store/products-page-client"

export const metadata: Metadata = {
  title: "تسوّقي فساتين السهرة",
  description:
    "تصفّحي مجموعة فساتين السهرة من LEVELSEVIN — تصاميم طويلة وقصيرة بتطريز يدوي وبلمسات ذهبية وفضية وسوداء، لإطلالة استثنائية في كل مناسبة.",
  alternates: { canonical: "/products" },
}

export default function ProductsPage() {
  return <ProductsPageClient />
}
