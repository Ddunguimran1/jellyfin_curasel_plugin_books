import { cleanName } from "@/lib/clean-name"

export type Book = { id: string; title: string; subtitle: string; author: string; added: string }

// dev: Vite proxies /jf to Jellyfin; built: the plugin serves this page from Jellyfin itself
export const API = import.meta.env.DEV ? "/jf" : ""
const WEB = import.meta.env.DEV ? "http://localhost:8096" : ""
export const SIGN_IN = `${WEB}/web/`
export const cover = (id: string, h = 700) => `${API}/Items/${id}/Images/Primary?maxHeight=${h}`
export const details = (id: string) => `${WEB}/web/#/details?id=${id}`

type Server = { AccessToken?: string; UserId?: string; DateLastAccessed?: number }

/** The sign-in Jellyfin's own web app saved in this browser (same origin as the plugin page). */
function session(): { token: string; userId?: string } | null {
  // dev runs on another origin, so it can't see that sign-in; use an API key from .env.local instead
  const devToken = import.meta.env.VITE_JELLYFIN_TOKEN as string | undefined
  if (import.meta.env.DEV && devToken) return { token: devToken }
  try {
    const servers: Server[] = JSON.parse(localStorage.getItem("jellyfin_credentials") ?? "{}").Servers ?? []
    const s = servers.filter((x) => x.AccessToken).sort((a, b) => (b.DateLastAccessed ?? 0) - (a.DateLastAccessed ?? 0))[0]
    return s ? { token: s.AccessToken!, userId: s.UserId } : null
  } catch {
    return null
  }
}

/** Newest first. Throws "signin" when there is no usable Jellyfin sign-in. */
export async function loadBooks(): Promise<Book[]> {
  const s = session()
  if (!s) throw new Error("signin")
  const q = new URLSearchParams({ IncludeItemTypes: "Book", Recursive: "true", SortBy: "DateCreated", SortOrder: "Descending", Fields: "DateCreated" })
  if (s.userId) q.set("userId", s.userId)
  const res = await fetch(`${API}/Items?${q}`, { headers: { Authorization: `MediaBrowser Token="${s.token}"` } })
  if (res.status === 401) throw new Error("signin")
  if (!res.ok) throw new Error(`Jellyfin answered ${res.status}`)
  const items: { Id: string; Name: string; DateCreated?: string }[] = (await res.json()).Items
  return items.map((i) => {
    const [title, subtitle, author] = cleanName(i.Name)
    return { id: i.Id, title, subtitle, author, added: i.DateCreated?.slice(0, 10) ?? "" }
  })
}
