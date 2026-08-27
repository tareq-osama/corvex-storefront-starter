import { describe, expect, it } from "vitest"

import { STORY_GALLERY_PHOTOS } from "@/lib/story-gallery"

describe("story gallery photo manifest", () => {
  it("uses only the chosen public gallery photo", () => {
    expect(STORY_GALLERY_PHOTOS.map((photo) => photo.src)).toEqual([
      "/gallery/chosen/ChatGPT%20Image%20Jun%2015%2C%202026%2C%2010_59_30%20PM%20%282%29.png",
    ])
    expect(STORY_GALLERY_PHOTOS.every((photo) => photo.alt.includes("creestal"))).toBe(true)
  })
})
