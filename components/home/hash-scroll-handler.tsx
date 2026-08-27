"use client"

import { useEffect } from "react"
import { useLenis } from "lenis/react"
import { usePathname } from "next/navigation"
import { HASH_SCROLL_OPTIONS } from "@/lib/lenis-config"

export function HashScrollHandler() {
  const pathname = usePathname()
  const lenis = useLenis()

  useEffect(() => {
    const hash = window.location.hash
    if (hash) {
      const el = document.querySelector(hash)
      if (el) {
        setTimeout(() => {
          if (lenis) {
            lenis.scrollTo(el as HTMLElement, HASH_SCROLL_OPTIONS)
            return
          }
          el.scrollIntoView({ behavior: "smooth", block: "start" })
        }, 120)
      }
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [pathname, lenis])

  return null
}
