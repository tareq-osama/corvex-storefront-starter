// Homepage marquee showcasing real pieces from the Balrin evening-dress
// collection (AI-generated model photography, not stock/customer content).

export type CollectionPhoto = {
  id: number
  src: string
  alt: string
}

export type CollectionMarqueePhoto = CollectionPhoto & {
  key: string
}

export const COLLECTION_PHOTOS: CollectionPhoto[] = [
  { id: 87, src: "/v/vault-uploads/1787862042699-6hssej.png", alt: "بالرين اسود مع فضي وذهبي" },
  { id: 108, src: "/v/vault-uploads/1787862043880-8n7zql.png", alt: "بالرين اسود وذهبي وفضي" },
  { id: 89, src: "/v/vault-uploads/1787862044888-pmpo6v.png", alt: "بالرين ذهبي" },
  { id: 109, src: "/v/vault-uploads/1787862046676-6xfmv0.png", alt: "بالرين ذهبي وفضي" },
  { id: 111, src: "/v/vault-uploads/1787862048569-5qvgs4.png", alt: "بالرين ذهبي مع اسود وفضي" },
  { id: 113, src: "/v/vault-uploads/1787862050124-6ujiq6.png", alt: "بالرين فضي مع اسود" },
  { id: 115, src: "/v/vault-uploads/1787862052755-i6qv32.png", alt: "بالرين اسود" },
  { id: 117, src: "/v/vault-uploads/1787862054774-8v1gnr.png", alt: "بالرين فضي بنقشة ذهبية" },
  { id: 119, src: "/v/vault-uploads/1787862056238-el9rhn.png", alt: "بالرين ابيض" },
  { id: 121, src: "/v/vault-uploads/1787862057876-fujmwp.png", alt: "بالرين ذهبي مع فضي واسود" },
  { id: 123, src: "/v/vault-uploads/1787862059940-k3ljm3.png", alt: "بالرين فضي مع اسود" },
  { id: 120, src: "/v/vault-uploads/1787862057064-lsdmgw.png", alt: "بالرين قصير ابيض" },
]

export function getCollectionMarqueePhotos(): CollectionMarqueePhoto[] {
  return ["a", "b"].flatMap((loop) =>
    COLLECTION_PHOTOS.map((photo) => ({
      ...photo,
      key: `collection-photo-${photo.id}-${loop}`,
    }))
  )
}
