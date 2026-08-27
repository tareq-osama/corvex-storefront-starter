import { corvexFetch, storePath } from "./client"

export interface HeroVideoSlide {
  id: number
  eyebrow: string
  headingLines: string[]
  body: string
  video: string
}

interface RawFieldSchema {
  id: string
  name: string
}

interface RawCollectionItem {
  id: number
  content?: { fields?: Record<string, unknown> }
}

interface RawCollectionResponse {
  collection: { field_schema: RawFieldSchema[] }
  items: RawCollectionItem[]
}

interface MediaGalleryItem {
  url?: string
  type?: string
  alt?: string
}

/** Shown only if the "Hero Videos" CMS collection has no published items yet. */
const FALLBACK_SLIDE: HeroVideoSlide = {
  id: 0,
  eyebrow: "مجموعة بالرين الجديدة",
  headingLines: ["لحظتكِ الأولى", "تبدأ من هنا."],
  body: "عشرون تصميمًا حصريًا في مجموعة بالرين، بين الذهبي والفضي والأسود، اخترناها لتكون الفستان الذي يتذكره الحضور طويلًا بعد أن تنتهي الأمسية.",
  video: "/videos/hero-vid-1.mp4",
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").trim()
}

/**
 * The Video field is a `media_gallery` — an array of { url, type, alt }
 * entries. Prefer an entry explicitly typed "video"; fall back to the
 * first entry for older/mixed data.
 */
function extractVideoUrl(value: unknown): string | undefined {
  if (Array.isArray(value)) {
    const items = value as MediaGalleryItem[]
    const videoItem = items.find((i) => i?.type === "video") ?? items[0]
    return videoItem?.url
  }
  if (value && typeof value === "object" && "url" in (value as Record<string, unknown>)) {
    return (value as MediaGalleryItem).url
  }
  return undefined
}

/**
 * Normalizes a CMS media URL to a relative `/v/...` vault path — whether it
 * arrives as one already, or as a raw R2 URL (R2 isn't publicly accessible,
 * so a raw R2 URL can't be fetched directly and must go through Corvex's
 * `/v/` proxy instead). Mirrors the R2 -> /v/ conversion in lib/image.ts.
 */
function toVaultPath(url: string): string | null {
  if (url.startsWith("/v/") || url.startsWith("/img/")) return url

  try {
    const u = new URL(url)
    const isR2Host = u.hostname.endsWith(".r2.dev") || u.hostname.endsWith("r2.cloudflarestorage.com")
    if (!isR2Host) return null

    const segments = u.pathname.replace(/^\/+/, "").split("/")
    if (u.hostname.endsWith(".r2.dev") && segments.length > 0) segments.shift()
    const fileKey = segments.join("/")
    return fileKey ? `/v/${fileKey}` : null
  } catch {
    return null
  }
}

/**
 * The "Hero Videos" Corvex collection lets the client add/reorder hero
 * slides from the CMS without a code change — see `Order` field. Each item
 * needs a Video and a Heading Line 1 to render; anything else is optional.
 */
export async function fetchHeroVideoSlides(): Promise<HeroVideoSlide[]> {
  try {
    const data = await corvexFetch<RawCollectionResponse>(storePath("/collections/hero-videos"), {
      next: { revalidate: 300, tags: ["hero-videos"] },
    })

    const nameById = new Map(data.collection.field_schema.map((f) => [f.id, f.name]))

    const slides = data.items
      .map((item) => {
        const byName: Record<string, unknown> = {}
        for (const [fieldId, value] of Object.entries(item.content?.fields ?? {})) {
          const name = nameById.get(fieldId)
          if (name) byName[name] = value
        }

        const rawVideoUrl = extractVideoUrl(byName["Video"])
        const vaultPath = rawVideoUrl ? toVaultPath(rawVideoUrl) : null
        // Routed through our own range-request proxy — Corvex's `/v/` vault
        // proxy doesn't support byte ranges, which <video> needs to play at all.
        const video = vaultPath ? `/api/media/video?src=${encodeURIComponent(vaultPath)}` : null
        const heading1 = readString(byName["Heading Line 1"])
        if (!video || !heading1) return null

        const heading2 = readString(byName["Heading Line 2"])
        const order = typeof byName["Order"] === "number" ? (byName["Order"] as number) : 0

        return {
          id: item.id,
          order,
          eyebrow: readString(byName["Eyebrow"]),
          headingLines: heading2 ? [heading1, heading2] : [heading1],
          body: stripHtml(readString(byName["Body"])),
          video,
        }
      })
      .filter((s): s is HeroVideoSlide & { order: number } => s !== null)
      .sort((a, b) => a.order - b.order || a.id - b.id)
      .map(({ order: _order, ...slide }) => slide)

    return slides.length > 0 ? slides : [FALLBACK_SLIDE]
  } catch {
    return [FALLBACK_SLIDE]
  }
}
