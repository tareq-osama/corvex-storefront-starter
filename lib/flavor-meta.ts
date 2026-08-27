// Per-flavor visual identity (accent colors) keyed by product handle.
// Used to give each flavor a distinct accent/tint/glow throughout the
// storefront in place of product photography.

export interface FlavorMeta {
  accent: string
  tint: string
  glow: string
  benefit: string
}

export const FLAVOR_META: Record<string, FlavorMeta> = {
  "original-aqua": {
    accent: "text-deep-teal",
    tint: "bg-crystal-aqua/10",
    glow: "bg-crystal-aqua/30",
    benefit: "Refresh",
  },
  "citrus-boost": {
    accent: "text-citrus",
    tint: "bg-citrus/10",
    glow: "bg-citrus/25",
    benefit: "Immunity",
  },
  "berry-charge": {
    accent: "text-berry",
    tint: "bg-berry/10",
    glow: "bg-berry/20",
    benefit: "Focus",
  },
  "tropical-glow": {
    accent: "text-tropical",
    tint: "bg-tropical/10",
    glow: "bg-tropical/20",
    benefit: "Glow",
  },
  "lime-refresh": {
    accent: "text-mint",
    tint: "bg-mint/10",
    glow: "bg-mint/20",
    benefit: "Hydrate",
  },
  "blue-restore": {
    accent: "text-restore-blue",
    tint: "bg-restore-blue/10",
    glow: "bg-restore-blue/20",
    benefit: "Recovery",
  },
}

const DEFAULT_FLAVOR_META: FlavorMeta = FLAVOR_META["original-aqua"]

export function getFlavorMeta(handle: string): FlavorMeta {
  return FLAVOR_META[handle] ?? DEFAULT_FLAVOR_META
}
