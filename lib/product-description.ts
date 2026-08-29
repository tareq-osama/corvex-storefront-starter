import { toProxiedImageSrc } from "@/lib/image"

const IMAGE_SRC_ATTRIBUTE = /(<img\b[^>]*?\bsrc\s*=\s*)(["'])(.*?)\2/gi

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

export function normalizeProductDescriptionHtml(description: string | null | undefined): string {
  if (!description) return ""

  return description.replace(IMAGE_SRC_ATTRIBUTE, (match, prefix: string, quote: string, src: string) => {
    const nextSrc = toProxiedImageSrc(src) ?? src
    if (nextSrc === src) return match

    return `${prefix}${quote}${escapeHtmlAttribute(nextSrc)}${quote}`
  })
}
