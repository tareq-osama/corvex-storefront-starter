// Snapshot of recent posts from https://www.instagram.com/levelsevin/
// Instagram has no public API for arbitrary accounts, so this is a manual
// snapshot (image + permalink) rather than a live feed. Refresh periodically
// by re-capturing the profile grid.

export interface InstagramPost {
  id: string
  src: string
  href: string
}

export const INSTAGRAM_HANDLE = "levelsevin"
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/levelsevin/"

export const INSTAGRAM_POSTS: InstagramPost[] = [
  { id: "1", src: "/v/vault-uploads/1787856543373-bw69gc.png", href: "https://www.instagram.com/levelsevin/reel/DcgvklmIl7F/" },
  { id: "2", src: "/v/vault-uploads/1787856543974-8ae879.png", href: "https://www.instagram.com/levelsevin/reel/DcgSw7dIo-C/" },
  { id: "3", src: "/v/vault-uploads/1787856544471-wlmc0s.png", href: "https://www.instagram.com/levelsevin/reel/Dcf8-jCIhzi/" },
  { id: "4", src: "/v/vault-uploads/1787856545118-ugg4ww.png", href: "https://www.instagram.com/levelsevin/reel/DcbvVLSRofd/" },
]
