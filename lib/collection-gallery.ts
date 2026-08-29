// Homepage marquee showcasing product photography.
// This starts empty by default — a generic template ships with no real
// product photos baked in. A workspace that wants the marquee section fills
// in its own photo keys (R2 vault paths) + alt text here.
// `collection-marquee.tsx` hides itself entirely when `COLLECTION_PHOTOS` is
// empty, so leaving this unset is a normal, supported state — not a
// placeholder to "fix".

export type CollectionPhoto = {
  id: number
  src: string
  alt: string
}

export type CollectionMarqueePhoto = CollectionPhoto & {
  key: string
}

export const COLLECTION_PHOTOS: CollectionPhoto[] = []

export function getCollectionMarqueePhotos(): CollectionMarqueePhoto[] {
  return ["a", "b"].flatMap((loop) =>
    COLLECTION_PHOTOS.map((photo) => ({
      ...photo,
      key: `collection-photo-${photo.id}-${loop}`,
    }))
  )
}
