// Instagram has no public API for arbitrary accounts, so there's no way to
// show a live feed generically. This starts empty; a workspace that wants an
// Instagram section fills in its handle and a manual snapshot of post
// images/permalinks (image + permalink pairs, re-captured periodically from
// the profile grid). `instagram-section.tsx` hides itself entirely when
// `INSTAGRAM_POSTS` is empty, so leaving this unset is a normal, supported
// state — not a placeholder to "fix".

export interface InstagramPost {
  id: string
  src: string
  href: string
}

export const INSTAGRAM_HANDLE = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || ""
export const INSTAGRAM_PROFILE_URL = INSTAGRAM_HANDLE ? `https://www.instagram.com/${INSTAGRAM_HANDLE}/` : ""

export const INSTAGRAM_POSTS: InstagramPost[] = []
