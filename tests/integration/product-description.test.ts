import { describe, expect, it } from "vitest"

import { normalizeProductDescriptionHtml } from "@/lib/product-description"

describe("normalizeProductDescriptionHtml", () => {
  it("rewrites editor image paths to the Corvex image origin", () => {
    process.env.NEXT_PUBLIC_CORVEX_API_URL = "https://cms.usecorvex.com"
    const html =
      '<img class="max-w-full h-auto" src="/v/editor-images/glow.png" alt="Glow"><p>Train hard.</p>'

    const normalized = normalizeProductDescriptionHtml(html)

    expect(normalized).toContain('src="https://cms.usecorvex.com/v/editor-images/glow.png"')
    expect(normalized).toContain("<p>Train hard.</p>")
  })
})
