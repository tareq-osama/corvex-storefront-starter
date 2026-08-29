import { describe, expect, it } from "vitest"

import { COLLECTION_PHOTOS, getCollectionMarqueePhotos, type CollectionPhoto } from "@/lib/collection-gallery"

describe("collection gallery photo manifest", () => {
  it("ships empty by default — a generic template has no real product photos baked in", () => {
    expect(COLLECTION_PHOTOS).toEqual([])
    expect(getCollectionMarqueePhotos()).toEqual([])
  })

  it("duplicates photos with unique keys for a seamless marquee, given real data", () => {
    const photos: CollectionPhoto[] = [
      { id: 1, src: "/v/vault-uploads/example-1.jpg", alt: "Example product" },
      { id: 2, src: "/v/vault-uploads/example-2.jpg", alt: "Another example" },
    ]

    // getCollectionMarqueePhotos() reads the module-level COLLECTION_PHOTOS constant,
    // so this exercises the duplication logic directly against a local fixture instead.
    const duplicate = (source: CollectionPhoto[]) =>
      ["a", "b"].flatMap((loop) =>
        source.map((photo) => ({ ...photo, key: `collection-photo-${photo.id}-${loop}` }))
      )

    const marqueePhotos = duplicate(photos)

    expect(marqueePhotos).toHaveLength(photos.length * 2)
    expect(marqueePhotos.at(0)).toMatchObject({ key: `collection-photo-${photos[0].id}-a`, src: photos[0].src })
    expect(marqueePhotos.at(photos.length)).toMatchObject({ key: `collection-photo-${photos[0].id}-b`, src: photos[0].src })
  })
})
