// Per-color-family visual identity derived from a product's tags. `accent`
// stays monochrome (site chrome is black/white only); `swatch` is the one
// deliberate exception — a true-color dot so shoppers can see the dress's
// real color at a glance, same reasoning as showing real product photos.

import type { StoreProduct } from "@/lib/types/store"

export interface DressMeta {
  accent: string
  tint: string
  glow: string
  label: string
  swatch: string
}

const COLOR_ORDER = ["ذهبي", "فضي", "اسود", "ابيض"] as const

const DRESS_META: Record<string, DressMeta> = {
  "ذهبي": { accent: "text-citrus", tint: "bg-citrus/10", glow: "bg-citrus/25", label: "ذهبي", swatch: "#C7A252" },
  "فضي": { accent: "text-tropical", tint: "bg-tropical/10", glow: "bg-tropical/20", label: "فضي", swatch: "#BFBFBF" },
  "اسود": { accent: "text-restore-blue", tint: "bg-restore-blue/10", glow: "bg-restore-blue/20", label: "أسود", swatch: "#111111" },
  "ابيض": { accent: "text-mint", tint: "bg-mint/10", glow: "bg-mint/20", label: "أبيض", swatch: "#F5F1E8" },
  "قصير": { accent: "text-berry", tint: "bg-berry/10", glow: "bg-berry/20", label: "قصير", swatch: "#111111" },
}

const DEFAULT_DRESS_META: DressMeta = DRESS_META["ذهبي"]

export function getDressMeta(product: Pick<StoreProduct, "tags"> | null | undefined): DressMeta {
  const tags = product?.tags ?? []
  for (const key of COLOR_ORDER) {
    if (tags.includes(key)) return DRESS_META[key]
  }
  if (tags.includes("قصير")) return DRESS_META["قصير"]
  return DEFAULT_DRESS_META
}

/** All color swatches present on this specific dress (for the product-card swatch row). */
export function getColorSwatches(product: Pick<StoreProduct, "tags"> | null | undefined): { key: string; label: string; swatch: string }[] {
  const tags = product?.tags ?? []
  return COLOR_ORDER
    .filter((key) => tags.includes(key))
    .map((key) => ({ key, label: DRESS_META[key].label, swatch: DRESS_META[key].swatch }))
}
