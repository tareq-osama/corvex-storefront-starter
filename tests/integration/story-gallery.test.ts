import { describe, expect, it } from "vitest"

import { STORY_GALLERY_PHOTOS } from "@/lib/story-gallery"

describe("story gallery photo manifest", () => {
  it("uses only the chosen product photo", () => {
    expect(STORY_GALLERY_PHOTOS.map((photo) => photo.src)).toEqual([
      "/v/vault-uploads/1787851256185-7jtsvi.jpg",
    ])
    expect(STORY_GALLERY_PHOTOS.every((photo) => photo.alt.includes("بالرين"))).toBe(true)
  })
})
