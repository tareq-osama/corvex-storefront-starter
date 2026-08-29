import type { ProductImage, ProductVariant, StoreProduct } from "@/lib/types/store"

export type ProductMedia = {
  url: string
  alt: string | null
  source: "thumbnail" | "gallery" | "variant"
}

type GalleryMetadata = {
  gallery_images?: unknown
}

function getMetadataGalleryImages(metadata: StoreProduct["metadata"]): string[] {
  const galleryImages = (metadata as GalleryMetadata | null | undefined)?.gallery_images
  return Array.isArray(galleryImages)
    ? galleryImages.filter((image): image is string => typeof image === "string" && image.length > 0)
    : []
}

function addUniqueMedia(items: ProductMedia[], item: ProductMedia) {
  if (!item.url || items.some((existing) => existing.url === item.url)) return
  items.push(item)
}

export function getProductMedia(product: Pick<StoreProduct, "name" | "thumbnail_url" | "metadata"> & {
  images?: ProductImage[]
  variants?: ProductVariant[]
}): ProductMedia[] {
  const media: ProductMedia[] = []

  if (product.thumbnail_url) {
    addUniqueMedia(media, {
      url: product.thumbnail_url,
      alt: product.name,
      source: "thumbnail",
    })
  }

  for (const image of product.images ?? []) {
    addUniqueMedia(media, {
      url: image.url,
      alt: image.alt ?? product.name,
      source: "gallery",
    })
  }

  for (const url of getMetadataGalleryImages(product.metadata)) {
    addUniqueMedia(media, {
      url,
      alt: product.name,
      source: "gallery",
    })
  }

  for (const variant of product.variants ?? []) {
    if (!variant.image_url) continue
    addUniqueMedia(media, {
      url: variant.image_url,
      alt: variant.title,
      source: "variant",
    })
  }

  return media
}
