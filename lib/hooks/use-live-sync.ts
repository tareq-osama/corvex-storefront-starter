"use client"

import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { productKeys } from "./use-products"

interface UseProductLiveSyncOptions {
  /** Scope to one product handle. Omit to refresh the entire product catalog. */
  handle?: string
  /** Polling interval in ms. Default: 20 000 (20 s). */
  interval?: number
  /** Disable the hook without unmounting. Default: true */
  enabled?: boolean
}

/**
 * Keeps product data fresh in real-time by:
 *  1. Polling the API on a configurable interval.
 *  2. Refetching immediately whenever the browser tab regains visibility
 *     (so publishing in a background tab and switching back shows changes at once).
 *
 * Drop this into any component that displays product data.
 */
export function useProductLiveSync({
  handle,
  interval = 20_000,
  enabled = true,
}: UseProductLiveSyncOptions = {}) {
  const queryClient = useQueryClient()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!enabled) return

    const refresh = () => {
      if (handle) {
        queryClient.invalidateQueries({ queryKey: productKeys.detail(handle) })
      } else {
        queryClient.invalidateQueries({ queryKey: productKeys.all })
      }
    }

    // Periodic poll
    timerRef.current = setInterval(refresh, interval)

    // Instant refresh when the user switches back to this tab
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh()
    }
    const onFocus = () => refresh()

    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("focus", onFocus)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("focus", onFocus)
    }
  }, [queryClient, handle, interval, enabled])
}
