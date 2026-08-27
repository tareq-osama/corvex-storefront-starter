import { describe, expect, it } from "vitest"

import { COLLECTION_PHOTOS, getCollectionMarqueePhotos } from "@/lib/collection-gallery"

describe("collection gallery photo manifest", () => {
  it("lists real Balrin product photos", () => {
    expect(COLLECTION_PHOTOS.length).toBeGreaterThan(0)
    expect(COLLECTION_PHOTOS.every((photo) => photo.src.startsWith("/v/vault-uploads/"))).toBe(true)
    expect(COLLECTION_PHOTOS.every((photo) => photo.alt.includes("بالرين"))).toBe(true)
  })

  it("duplicates photos with unique keys for a seamless marquee", () => {
    const marqueePhotos = getCollectionMarqueePhotos()

    expect(marqueePhotos).toHaveLength(COLLECTION_PHOTOS.length * 2)
    expect(marqueePhotos.at(0)).toMatchObject({
      key: `collection-photo-${COLLECTION_PHOTOS[0].id}-a`,
      src: COLLECTION_PHOTOS[0].src,
    })
    expect(marqueePhotos.at(COLLECTION_PHOTOS.length)).toMatchObject({
      key: `collection-photo-${COLLECTION_PHOTOS[0].id}-b`,
      src: COLLECTION_PHOTOS[0].src,
    })
  })
})
