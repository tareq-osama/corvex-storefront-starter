// Homepage marquee showcasing real LEVELSEVIN evening-dress pieces
// (AI-generated model photography, not stock/customer content).

export type CollectionPhoto = {
  id: number
  src: string
  alt: string
}

export type CollectionMarqueePhoto = CollectionPhoto & {
  key: string
}

export const COLLECTION_PHOTOS: CollectionPhoto[] = [
  { id: 87, src: "/v/vault-uploads/1787862042699-6hssej.png", alt: "فستان سهرة اسود مع فضي وذهبي" },
  { id: 108, src: "/v/vault-uploads/1787862043880-8n7zql.png", alt: "فستان سهرة اسود وذهبي وفضي" },
  { id: 89, src: "/v/vault-uploads/1787862044888-pmpo6v.png", alt: "فستان سهرة ذهبي" },
  { id: 109, src: "/v/vault-uploads/1787862046676-6xfmv0.png", alt: "فستان سهرة ذهبي وفضي" },
  { id: 111, src: "/v/vault-uploads/1787862048569-5qvgs4.png", alt: "فستان سهرة ذهبي مع اسود وفضي" },
  { id: 113, src: "/v/vault-uploads/1787862050124-6ujiq6.png", alt: "فستان سهرة فضي مع اسود" },
  { id: 115, src: "/v/vault-uploads/1787862052755-i6qv32.png", alt: "فستان سهرة اسود" },
  { id: 117, src: "/v/vault-uploads/1787862054774-8v1gnr.png", alt: "فستان سهرة فضي بنقشة ذهبية" },
  { id: 119, src: "/v/vault-uploads/1787862056238-el9rhn.png", alt: "فستان سهرة ابيض" },
  { id: 121, src: "/v/vault-uploads/1787862057876-fujmwp.png", alt: "فستان سهرة ذهبي مع فضي واسود" },
  { id: 123, src: "/v/vault-uploads/1787862059940-k3ljm3.png", alt: "فستان سهرة فضي مع اسود" },
  { id: 120, src: "/v/vault-uploads/1787862057064-lsdmgw.png", alt: "فستان سهرة قصير ابيض" },
]

export function getCollectionMarqueePhotos(): CollectionMarqueePhoto[] {
  return ["a", "b"].flatMap((loop) =>
    COLLECTION_PHOTOS.map((photo) => ({
      ...photo,
      key: `collection-photo-${photo.id}-${loop}`,
    }))
  )
}
