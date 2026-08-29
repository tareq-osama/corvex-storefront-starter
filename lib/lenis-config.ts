import type { LenisOptions } from "lenis"

export const LENIS_OPTIONS = {
  anchors: {
    offset: -88,
  },
  autoRaf: true,
  lerp: 0.1,
  smoothWheel: true,
  syncTouch: false,
} satisfies LenisOptions

export const HASH_SCROLL_OPTIONS = {
  offset: -88,
  duration: 1.1,
} as const
