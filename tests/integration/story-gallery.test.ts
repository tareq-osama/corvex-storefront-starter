import { describe, expect, it } from "vitest"

import { STORY_GALLERY_PHOTOS } from "@/lib/story-gallery"

describe("story gallery photo manifest", () => {
  it("ships empty by default — a generic template has no real lifestyle photo baked in", () => {
    expect(STORY_GALLERY_PHOTOS).toEqual([])
  })
})
