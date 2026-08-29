import Image from "next/image"
import { cn } from "@/lib/utils"
import { toProxiedImageSrc } from "@/lib/image"

/**
 * Renders the workspace's own logo when one is configured (`companies.logo_*`
 * in the CMS), falling back to a plain text word-mark built from the
 * workspace name — so a freshly-installed store never has to ship a logo
 * file to look presentable.
 */
export function BrandMark({
  className,
  variant = "dark",
  name,
  logoUrl,
  logoLightUrl,
  logoDarkUrl,
}: {
  className?: string
  variant?: "dark" | "light"
  /**
   * Workspace display name — used as the text fallback and image alt text.
   * Optional because a few standalone pages (login/signup) render this
   * without threading live workspace data through; everywhere else should
   * pass the real `workspace.name` from `getWorkspaceInfo()`.
   */
  name?: string
  /** Used when no light/dark-specific variant is configured. */
  logoUrl?: string | null
  logoLightUrl?: string | null
  logoDarkUrl?: string | null
}) {
  const displayName = name || process.env.NEXT_PUBLIC_SITE_NAME || "Storefront"
  const rawSrc =
    variant === "light"
      ? (logoLightUrl ?? logoUrl)
      : (logoDarkUrl ?? logoUrl)
  const src = toProxiedImageSrc(rawSrc)

  if (src) {
    return (
      <Image
        src={src}
        alt={displayName}
        width={2169}
        height={170}
        priority
        unoptimized
        className={cn("h-6 w-auto object-contain", className)}
      />
    )
  }

  return (
    <span
      className={cn(
        "font-display font-semibold tracking-tight leading-none text-lg flex items-center",
        variant === "light" ? "text-white" : "text-graphite",
        className
      )}
    >
      {displayName}
    </span>
  )
}
