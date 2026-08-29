// Visual identity for a product card/detail view when it has no image yet —
// a soft tinted placeholder in the product's own color, derived from a
// recognized color-name tag, beats a flat gray box. `accent`/`tint`/`glow`
// stay monochrome-adjacent (site chrome is black/white by default); `swatch`
// is the one deliberate exception — a true-color dot so shoppers can still
// tell products apart by color while a real photo is missing.
//
// This only recognizes plain English color-name tags. A workspace using a
// different tagging vocabulary (or products that aren't colored objects at
// all) will simply get the neutral fallback below — there's no dependency
// on this list for anything functional, it's a cosmetic nicety only.

import type { StoreProduct } from "@/lib/types/store"

export interface ProductAccent {
  accent: string
  tint: string
  glow: string
  label: string
  swatch: string
}

const COLOR_TAGS = ["black", "white", "gold", "silver", "red", "blue", "green", "beige", "brown", "pink"] as const

const PRODUCT_ACCENTS: Record<string, ProductAccent> = {
  black: { accent: "text-graphite", tint: "bg-graphite/10", glow: "bg-graphite/20", label: "Black", swatch: "#111111" },
  white: { accent: "text-graphite/70", tint: "bg-graphite/5", glow: "bg-graphite/10", label: "White", swatch: "#F5F1E8" },
  gold: { accent: "text-citrus", tint: "bg-citrus/10", glow: "bg-citrus/25", label: "Gold", swatch: "#C7A252" },
  silver: { accent: "text-tropical", tint: "bg-tropical/10", glow: "bg-tropical/20", label: "Silver", swatch: "#BFBFBF" },
  red: { accent: "text-berry", tint: "bg-berry/10", glow: "bg-berry/20", label: "Red", swatch: "#B23A48" },
  blue: { accent: "text-restore-blue", tint: "bg-restore-blue/10", glow: "bg-restore-blue/20", label: "Blue", swatch: "#2F5A8A" },
  green: { accent: "text-mint", tint: "bg-mint/10", glow: "bg-mint/20", label: "Green", swatch: "#3E7A55" },
  beige: { accent: "text-citrus", tint: "bg-citrus/10", glow: "bg-citrus/20", label: "Beige", swatch: "#D8C8A8" },
  brown: { accent: "text-tropical", tint: "bg-tropical/10", glow: "bg-tropical/20", label: "Brown", swatch: "#6B4A32" },
  pink: { accent: "text-berry", tint: "bg-berry/10", glow: "bg-berry/20", label: "Pink", swatch: "#D98CA0" },
}

const NEUTRAL_ACCENT: ProductAccent = {
  accent: "text-graphite/60",
  tint: "bg-graphite/[0.06]",
  glow: "bg-graphite/10",
  label: "Product",
  swatch: "#D9D5C9",
}

function matchColorTag(tags: string[] | null | undefined): string | undefined {
  if (!tags) return undefined
  const lower = tags.map((t) => t.toLowerCase())
  return COLOR_TAGS.find((c) => lower.includes(c))
}

export function getProductAccent(product: Pick<StoreProduct, "tags"> | null | undefined): ProductAccent {
  const key = matchColorTag(product?.tags)
  return key ? PRODUCT_ACCENTS[key] : NEUTRAL_ACCENT
}

/** All recognized color tags present on this product (for a product card's swatch row). */
export function getColorSwatches(product: Pick<StoreProduct, "tags"> | null | undefined): { key: string; label: string; swatch: string }[] {
  const tags = (product?.tags ?? []).map((t) => t.toLowerCase())
  return COLOR_TAGS
    .filter((key) => tags.includes(key))
    .map((key) => ({ key, label: PRODUCT_ACCENTS[key].label, swatch: PRODUCT_ACCENTS[key].swatch }))
}
