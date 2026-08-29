import { describe, expect, it } from "vitest"

import { HASH_SCROLL_OPTIONS, LENIS_OPTIONS } from "@/lib/lenis-config"

describe("Lenis smooth scroll config", () => {
  it("enables app-wide smooth wheel scrolling and anchor offsets", () => {
    expect(LENIS_OPTIONS).toMatchObject({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      anchors: {
        offset: -88,
      },
    })
  })

  it("uses the same header offset for hash scroll fallback", () => {
    expect(HASH_SCROLL_OPTIONS.offset).toBe(-88)
    expect(HASH_SCROLL_OPTIONS.duration).toBeGreaterThan(0)
  })
})
