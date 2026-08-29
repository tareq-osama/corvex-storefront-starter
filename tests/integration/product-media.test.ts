import { describe, expect, it } from "vitest"

import { getProductMedia } from "@/lib/product-media"
import type { StoreProduct } from "@/lib/types/store"

const baseProduct = {
  name: "Original Aqua",
  thumbnail_url: "/v/product-thumbnails/thumb.png",
  metadata: {
    gallery_images: ["/v/product-gallery/one.png", "/v/product-gallery/two.png"],
  },
} satisfies Pick<StoreProduct, "name" | "thumbnail_url" | "metadata">

describe("getProductMedia", () => {
  it("combines thumbnail, API images, metadata gallery images, and variant images", () => {
    const media = getProductMedia({
      ...baseProduct,
      images: [{ id: 1, product_id: 1, url: "/v/product-gallery/api.png", alt: null, sort_order: 0 }],
      variants: [
        {
          id: 1,
          product_id: 1,
          company_id: 1,
          title: "Single",
          sku: null,
          price: 2.99,
          compare_at_price: null,
          currency: "USD",
          inventory_quantity: null,
          options: {},
          image_url: "/v/product-gallery/variant.png",
          sort_order: 0,
          is_active: true,
          created_at: "2026-06-15T00:00:00Z",
        },
      ],
    })

    expect(media.map((item) => item.url)).toEqual([
      "/v/product-thumbnails/thumb.png",
      "/v/product-gallery/api.png",
      "/v/product-gallery/one.png",
      "/v/product-gallery/two.png",
      "/v/product-gallery/variant.png",
    ])
  })

  it("deduplicates repeated image URLs while preserving order", () => {
    const media = getProductMedia({
      ...baseProduct,
      images: [{ id: 1, product_id: 1, url: "/v/product-gallery/one.png", alt: null, sort_order: 0 }],
    })

    expect(media.map((item) => item.url)).toEqual([
      "/v/product-thumbnails/thumb.png",
      "/v/product-gallery/one.png",
      "/v/product-gallery/two.png",
    ])
  })
})
