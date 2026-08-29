import { NextRequest } from "next/server"

/**
 * Range-request proxy for CMS-hosted videos.
 *
 * Corvex's `/v/` vault proxy ignores the `Range` header and always returns
 * the full file over chunked transfer encoding, with no `Accept-Ranges` or
 * `Content-Length`. Browsers rely on byte-range support to read a video's
 * duration and to play/seek it at all, so a `<video>` pointed directly at
 * a `/v/` URL never gets past `readyState: HAVE_NOTHING`. This route fetches
 * the file once (cached via Next's Data Cache, keyed by the upstream URL)
 * and serves byte ranges out of the buffered copy itself.
 */

const CORVEX_HOST = (process.env.NEXT_PUBLIC_CORVEX_API_URL ?? "").replace(/\/$/, "")

function parseRange(rangeHeader: string | null, size: number): { start: number; end: number } | null {
  if (!rangeHeader) return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader)
  if (!match) return null

  const [, startStr, endStr] = match
  if (!startStr && !endStr) return null

  let start: number
  let end: number

  if (!startStr) {
    // Suffix range: last N bytes.
    const suffixLength = parseInt(endStr, 10)
    start = Math.max(size - suffixLength, 0)
    end = size - 1
  } else {
    start = parseInt(startStr, 10)
    end = endStr ? Math.min(parseInt(endStr, 10), size - 1) : size - 1
  }

  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start < 0) return null
  return { start, end }
}

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src")
  if (!src || !CORVEX_HOST || !/^\/v\/[a-zA-Z0-9/_.-]+$/.test(src)) {
    return new Response("Invalid src", { status: 400 })
  }

  const upstreamUrl = `${CORVEX_HOST}${src}`

  let upstreamRes: Response
  try {
    upstreamRes = await fetch(upstreamUrl, { next: { revalidate: 3600, tags: ["hero-videos"] } })
  } catch {
    return new Response("Upstream fetch failed", { status: 502 })
  }
  if (!upstreamRes.ok) {
    return new Response("Upstream error", { status: 502 })
  }

  const buffer = Buffer.from(await upstreamRes.arrayBuffer())
  const contentType = upstreamRes.headers.get("content-type") ?? "application/octet-stream"
  const size = buffer.byteLength

  const range = parseRange(req.headers.get("range"), size)

  if (range) {
    const chunk = buffer.subarray(range.start, range.end + 1)
    return new Response(new Uint8Array(chunk), {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(chunk.byteLength),
        "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=3600",
      },
    })
  }

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
