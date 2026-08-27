export type UgcPhoto = {
  id: number
  src: string
  alt: string
}

export type UgcMarqueePhoto = UgcPhoto & {
  key: string
}

export const UGC_PHOTOS = [
  {
    id: 1,
    src: "/ugc/UGC.png",
    alt: "creestal customer photo 1",
  },
  {
    id: 2,
    src: "/ugc/UGC%201.png",
    alt: "creestal customer photo 2",
  },
  {
    id: 3,
    src: "/ugc/UGC2.png",
    alt: "creestal customer photo 3",
  },
  {
    id: 4,
    src: "/ugc/UGC%203.png",
    alt: "creestal customer photo 4",
  },
  {
    id: 5,
    src: "/ugc/UGC%204.png",
    alt: "creestal customer photo 5",
  },
  {
    id: 6,
    src: "/ugc/UGC%205.png",
    alt: "creestal customer photo 6",
  },
  {
    id: 7,
    src: "/ugc/UGC%206.png",
    alt: "creestal customer photo 7",
  },
  {
    id: 8,
    src: "/ugc/UGC%207.png",
    alt: "creestal customer photo 8",
  },
  {
    id: 9,
    src: "/ugc/UGC%208.png",
    alt: "creestal customer photo 9",
  },
] as const satisfies readonly UgcPhoto[]

export function getUgcMarqueePhotos(): UgcMarqueePhoto[] {
  return ["a", "b"].flatMap((loop) =>
    UGC_PHOTOS.map((photo) => ({
      ...photo,
      key: `ugc-photo-${photo.id}-${loop}`,
    }))
  )
}
