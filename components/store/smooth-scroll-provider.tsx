"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { ReactLenis, useLenis } from "lenis/react"

import { LENIS_OPTIONS } from "@/lib/lenis-config"

/**
 * Lenis keeps its own virtual scroll position and measured content height.
 * Neither is recalculated on a Next.js client-side route change, so
 * navigating from a tall page to a short one leaves Lenis scrolled into
 * empty space, and navigating to a new page keeps the previous scroll
 * offset instead of landing at the top.
 */
function ResetScrollOnNavigate() {
  const pathname = usePathname()
  const lenis = useLenis()

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true })
    const raf = requestAnimationFrame(() => lenis?.resize())
    return () => cancelAnimationFrame(raf)
  }, [pathname, lenis])

  return null
}

/**
 * Lenis caches the page's scrollable height (`limit`) at resize time and
 * clamps scroll position to it on every animation frame. Content below the
 * fold that loads or reflows afterwards — async product grids, images,
 * fonts, GSAP-triggered layout shifts — grows the real document height
 * without Lenis knowing, so its stale (too-small) limit clamps the user's
 * scroll back down to that ceiling every frame: scrolling stalls partway
 * down the page, and dragging the native scrollbar past it snaps right
 * back. A ResizeObserver on <body> keeps Lenis's limit in sync whenever
 * the document's actual height changes.
 */
function LenisContentResize() {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return

    let raf: number | null = null
    const scheduleResize = () => {
      if (raf !== null) return
      raf = requestAnimationFrame(() => {
        lenis.resize()
        raf = null
      })
    }

    const observer = new ResizeObserver(scheduleResize)
    observer.observe(document.body)

    window.addEventListener("load", scheduleResize)

    return () => {
      observer.disconnect()
      window.removeEventListener("load", scheduleResize)
      if (raf !== null) cancelAnimationFrame(raf)
    }
  }, [lenis])

  return null
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={LENIS_OPTIONS}>
      <ResetScrollOnNavigate />
      <LenisContentResize />
      {children}
    </ReactLenis>
  )
}
