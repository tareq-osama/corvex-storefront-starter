"use client"

import { ReactLenis } from "lenis/react"

import { LENIS_OPTIONS } from "@/lib/lenis-config"

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={LENIS_OPTIONS}>
      {children}
    </ReactLenis>
  )
}
