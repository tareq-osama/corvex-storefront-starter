"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

const LANGUAGES = [
  { code: "ar", label: "العربية", available: true },
  { code: "en", label: "English", available: false },
]

const CURRENCIES = [
  { code: "TRY", label: "TRY — ليرة تركية", available: true },
  { code: "USD", label: "USD — دولار أمريكي", available: false },
  { code: "SAR", label: "SAR — ريال سعودي", available: false },
  { code: "AED", label: "AED — درهم إماراتي", available: false },
]

export function RegionSwitcher() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onClickOutside)
    document.addEventListener("keydown", onEscape)
    return () => {
      document.removeEventListener("mousedown", onClickOutside)
      document.removeEventListener("keydown", onEscape)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full border border-graphite/[0.12] px-3.5 py-2 text-[12px] font-medium text-graphite/70 hover:text-graphite hover:border-graphite/25 transition-colors"
      >
        <Globe className="h-3.5 w-3.5" />
        العربية · TRY
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute bottom-full end-0 mb-2 w-64 rounded-2xl border border-graphite/[0.08] bg-white p-4 shadow-[0_18px_50px_rgba(18,31,34,0.14)] z-20">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-graphite/45 mb-2.5">
            اللغة
          </p>
          <ul className="space-y-1 mb-4">
            {LANGUAGES.map((lang) => (
              <li key={lang.code}>
                <button
                  type="button"
                  disabled={!lang.available}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                    lang.available
                      ? "text-graphite hover:bg-graphite/[0.04] cursor-pointer"
                      : "text-graphite/30 cursor-not-allowed"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {lang.label}
                    {!lang.available && (
                      <span className="text-[10px] rounded-full bg-graphite/[0.06] px-1.5 py-0.5">قريبًا</span>
                    )}
                  </span>
                  {lang.available && <Check className="h-3.5 w-3.5" />}
                </button>
              </li>
            ))}
          </ul>

          <p className="text-[11px] font-semibold uppercase tracking-wide text-graphite/45 mb-2.5">
            العملة
          </p>
          <ul className="space-y-1">
            {CURRENCIES.map((currency) => (
              <li key={currency.code}>
                <button
                  type="button"
                  disabled={!currency.available}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                    currency.available
                      ? "text-graphite hover:bg-graphite/[0.04] cursor-pointer"
                      : "text-graphite/30 cursor-not-allowed"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {currency.label}
                    {!currency.available && (
                      <span className="text-[10px] rounded-full bg-graphite/[0.06] px-1.5 py-0.5">قريبًا</span>
                    )}
                  </span>
                  {currency.available && <Check className="h-3.5 w-3.5" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
