export type StoryGalleryPhoto = {
  id: number
  src: string
  alt: string
}

export const STORY_GALLERY_PHOTOS = [
  {
    id: 1,
    src: "/gallery/chosen/ChatGPT%20Image%20Jun%2015%2C%202026%2C%2010_59_30%20PM%20%282%29.png",
    alt: "creestal lifestyle story photo",
  },
] as const satisfies readonly StoryGalleryPhoto[]
