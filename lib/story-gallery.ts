// Photo shown alongside the homepage "story" section.
// This starts empty by default — a generic template ships with no real
// lifestyle/product photo baked in. A workspace that wants the story section
// to include an image fills in its own photo key (R2 vault path) + alt text
// here. `story-section.tsx` hides its visual (or the whole section) when
// `STORY_GALLERY_PHOTOS` is empty, so leaving this unset is a normal,
// supported state — not a placeholder to "fix".

export type StoryGalleryPhoto = {
  id: number
  src: string
  alt: string
}

export const STORY_GALLERY_PHOTOS: readonly StoryGalleryPhoto[] = []
