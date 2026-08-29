/**
 * Public workspace branding info (name/logo/favicon) for this storefront's
 * company, fetched from the CMS's public, no-auth `/api/hub/workspace/{id}/info`
 * endpoint. Used to render a workspace's real name/logo instead of a
 * hardcoded brand — this is what makes the template reusable per workspace
 * instead of requiring a source edit per customer.
 */
import { getWorkspaceId } from './client'

export interface WorkspaceInfo {
  id: number
  name: string
  logo_url: string | null
  logo_light_url: string | null
  logo_dark_url: string | null
  favicon_url: string | null
  website: string | null
}

const FALLBACK_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Storefront'

function getApiUrl(): string {
  const url = process.env.CORVEX_API_URL
  if (!url) throw new Error('CORVEX_API_URL is not configured')
  return url.replace(/\/$/, '')
}

/**
 * Never throws — a metadata fetch failing must not take down the storefront.
 * Falls back to a generic name with no logo (BrandMark renders a text mark).
 */
export async function getWorkspaceInfo(): Promise<WorkspaceInfo> {
  const fallback: WorkspaceInfo = {
    id: 0,
    name: FALLBACK_NAME,
    logo_url: null,
    logo_light_url: null,
    logo_dark_url: null,
    favicon_url: null,
    website: null,
  }

  try {
    const workspaceId = getWorkspaceId()
    const res = await fetch(`${getApiUrl()}/api/hub/workspace/${workspaceId}/info`, {
      // Branding rarely changes; cache for an hour but let a manual redeploy
      // or revalidation pick up a fresh value sooner if needed.
      next: { revalidate: 3600 },
    })
    if (!res.ok) return fallback

    const data = (await res.json()) as { company?: Partial<WorkspaceInfo> }
    if (!data.company) return fallback

    return {
      id: data.company.id ?? 0,
      name: data.company.name || FALLBACK_NAME,
      logo_url: data.company.logo_url ?? null,
      logo_light_url: data.company.logo_light_url ?? null,
      logo_dark_url: data.company.logo_dark_url ?? null,
      favicon_url: data.company.favicon_url ?? null,
      website: data.company.website ?? null,
    }
  } catch {
    return fallback
  }
}
