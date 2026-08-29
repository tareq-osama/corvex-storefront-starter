import { Globe } from "lucide-react"
import { getLocale } from "@/lib/locale"

const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  ar: "العربية",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
}

const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "USD"

/**
 * A simple language/currency indicator. This template doesn't implement
 * real multi-locale or multi-currency switching (that's a workspace-level
 * concern, driven by `NEXT_PUBLIC_LOCALE` and the store's own currency) — so
 * rather than show a dropdown of options that don't actually work, this just
 * states what's active.
 */
export function RegionSwitcher() {
  const locale = getLocale()
  const label = LOCALE_LABELS[locale] ?? locale.toUpperCase()

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-graphite/[0.12] px-3.5 py-2 text-[12px] font-medium text-graphite/70">
      <Globe className="h-3.5 w-3.5" />
      {label} · {DEFAULT_CURRENCY}
    </div>
  )
}
