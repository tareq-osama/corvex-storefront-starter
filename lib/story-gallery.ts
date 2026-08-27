export type StoryGalleryPhoto = {
  id: number
  src: string
  alt: string
}

export const STORY_GALLERY_PHOTOS = [
  {
    id: 1,
    src: "/v/vault-uploads/1787862056238-el9rhn.png",
    alt: "فستان سهرة أبيض طويل من مجموعة بالرين",
  },
] as const satisfies readonly StoryGalleryPhoto[]
