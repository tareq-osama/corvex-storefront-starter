import { describe, expect, it } from "vitest"

import { getUgcMarqueePhotos, UGC_PHOTOS } from "@/lib/ugc-gallery"

describe("UGC gallery photo manifest", () => {
  it("lists the available UGC photos in display order", () => {
    expect(UGC_PHOTOS.map((photo) => photo.src)).toEqual([
      "/ugc/UGC.png",
      "/ugc/UGC%201.png",
      "/ugc/UGC2.png",
      "/ugc/UGC%203.png",
      "/ugc/UGC%204.png",
      "/ugc/UGC%205.png",
      "/ugc/UGC%206.png",
      "/ugc/UGC%207.png",
      "/ugc/UGC%208.png",
    ])
    expect(UGC_PHOTOS.every((photo) => photo.alt.startsWith("creestal customer photo"))).toBe(
      true
    )
  })

  it("duplicates photos with unique keys for a seamless marquee", () => {
    const marqueePhotos = getUgcMarqueePhotos()

    expect(marqueePhotos).toHaveLength(UGC_PHOTOS.length * 2)
    expect(marqueePhotos.at(0)).toMatchObject({
      key: "ugc-photo-1-a",
      src: "/ugc/UGC.png",
    })
    expect(marqueePhotos.at(UGC_PHOTOS.length)).toMatchObject({
      key: "ugc-photo-1-b",
      src: "/ugc/UGC.png",
    })
  })
})
