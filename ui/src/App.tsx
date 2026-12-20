import { useEffect, useMemo, useRef, useState } from "react"
import { ExternalLink } from "lucide-react"
import CurvedLensCarousel, { type LensSlide } from "@/components/ui/3d-curved-carousel"
import GlassFolder, { type ArtPreset, type FolderFile } from "@/components/ui/glass-folder-cards"
import NightScene from "@/components/night-scene"
import { type Book, SIGN_IN, cover, details, loadBooks } from "@/lib/jellyfin"

// Shelves: alphabetical by title, one glass folder each
const SHELVES: { label: string; test: RegExp; art: ArtPreset }[] = [
  { label: "A – E", test: /^[a-e]/i, art: "aurora" },
  { label: "F – L", test: /^[f-l]/i, art: "ember" },
  { label: "M – R", test: /^[m-r]/i, art: "dusk" },
  { label: "S – Z", test: /^([s-z]|[^a-z])/i, art: "verdant" },
]

const SECTIONS = ["Recently added", "Shelves"]
const folderWidth = typeof window !== "undefined" && window.innerWidth < 640 ? 260 : 320

export default function App() {
  const track = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [slide, setSlide] = useState(0)
  const [books, setBooks] = useState<Book[]>([])
  const [problem, setProblem] = useState<string | null>(null)
  useEffect(() => {
    loadBooks().then(setBooks, (e: Error) => setProblem(e.message))
  }, [])
  const recent = useMemo(() => books.slice(0, 12), [books])
  const slides = useMemo<LensSlide[]>(
    () =>
      recent.map((b) => ({
        title: b.title,
        kicker: b.author || "Unknown author",
        caption: (b.subtitle ? b.subtitle + " · " : "") + "Added " + b.added,
        image: cover(b.id),
        alt: b.title,
      })),
    [recent],
  )
  const shelves = useMemo(
    () =>
      SHELVES.map((s) => ({
        ...s,
        files: books
          .filter((b) => s.test.test(b.title))
          .map<FolderFile>((b) => ({ name: b.title, meta: b.author || undefined, image: cover(b.id, 400), href: details(b.id) })),
      })),
    [books],
  )
  useEffect(() => {
    const el = track.current
    if (!el) return
    // vertical wheel moves the page sideways; horizontal trackpad swipes work natively
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) el.scrollLeft += e.deltaY
    }
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth
      // written straight to CSS, so scrolling never re-renders the page
      root.current?.style.setProperty("--p", String(max > 0 ? el.scrollLeft / max : 0))
      const kids = Array.from(el.children) as HTMLElement[]
      const mid = el.scrollLeft + el.clientWidth / 2
      setActive(Math.max(0, kids.findLastIndex((k) => k.offsetLeft <= mid)))
    }
    el.addEventListener("wheel", onWheel, { passive: true })
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      el.removeEventListener("wheel", onWheel)
      el.removeEventListener("scroll", onScroll)
    }
  }, [])

  const goTo = (i: number) =>
    (track.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "start" })

  const current = recent[slide]
  const shelfCount = books.length

  return (
    <div ref={root} className="relative h-svh overflow-hidden bg-[#0d1626] text-[#efe6d8]">
      <NightScene />
      {problem && (
        <div role="alert" className="fixed inset-0 z-40 grid place-items-center p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-[#efe6d8]/10 bg-[#0d1626]/60 p-6 backdrop-blur-xl">
            <p className="font-display text-2xl italic">{problem === "signin" ? "Sign in to Jellyfin first" : "Couldn't load your books"}</p>
            <p className="mt-2 text-sm text-[#efe6d8]/60">
              {problem === "signin" ? "This page uses your Jellyfin sign-in from this browser." : problem}
            </p>
            {problem === "signin" && (
              <a href={SIGN_IN} className="mt-4 inline-block rounded-full bg-[#efe6d8] px-4 py-1.5 text-xs text-[#0d1626] active:scale-95 transition-transform">
                Open Jellyfin
              </a>
            )}
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 top-0 z-50 grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-[#efe6d8]/[.06] bg-[#0d1626]/35 px-4 backdrop-blur-xl md:px-10">
        <span className="hidden font-display text-lg italic text-[#efe6d8]/80 sm:block">Library</span>
        <div className="col-start-2 flex gap-1 rounded-full border border-[#efe6d8]/10 bg-[#efe6d8]/[.04] p-1 backdrop-blur-xl">
          {SECTIONS.map((s, i) => (
            <button
              key={s}
              onClick={() => goTo(i)}
              aria-current={active === i}
              className="rounded-full px-4 py-1.5 text-xs text-[#efe6d8]/55 hover:text-[#efe6d8] aria-[current=true]:bg-[#efe6d8] aria-[current=true]:text-[#0d1626] active:scale-95 transition-[color,background-color,transform] duration-150"
            >
              {s}
            </button>
          ))}
        </div>
        {active === 0 && current && (
          <a
            href={details(current.id)}
            target="_blank"
            rel="noreferrer"
            aria-label={"Open " + current.title + " in Jellyfin"}
            className="col-start-3 flex items-center gap-2 justify-self-end rounded-full border border-[#efe6d8]/15 bg-[#efe6d8]/[.06] px-3 py-1.5 text-xs text-[#efe6d8]/80 transition-colors hover:bg-[#efe6d8]/15 hover:text-[#efe6d8]"
          >
            <span className="hidden sm:inline">Open in Jellyfin</span> <ExternalLink className="size-3.5" />
          </a>
        )}
      </nav>
      <div className="fixed inset-x-0 bottom-0 z-50 h-0.5 bg-[#efe6d8]/10">
        <div className="h-full origin-left bg-[#e9c99a]/70 " style={{ transform: "scaleX(var(--p, 0))" }} />
      </div>

      <div
        ref={track}
        className="relative flex h-svh overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]"
      >
        <section className="w-screen shrink-0 pt-14" aria-label="Recently added">
          <CurvedLensCarousel
            className="lib-carousel"
            background="transparent"
            ink="#efe6d8"
            slides={slides}
            label={`Recently added · ${books.length}`}
            height="calc(100svh - 3.5rem)"
            onChange={setSlide}
          />
        </section>

        <section className="flex shrink-0 flex-col justify-center gap-8 px-6 pt-14 md:gap-10 md:px-24" aria-label="Shelves">
          <header>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#efe6d8]/50 uppercase">Shelves · {shelfCount} books</p>
            <h2 className="mt-2 font-display text-5xl italic md:text-7xl">Browse by title</h2>
          </header>
          <div className="flex items-end gap-8 md:gap-14">
            {shelves.map((s, i) => (
              <GlassFolder
                key={s.label}
                label={s.label}
                tone="dark"
                art={s.art}
                seed={i + 3}
                files={s.files}
                action="none"
                appearDelay={i * 140}
                width={folderWidth}
              />
            ))}
          </div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-[#efe6d8]/40 uppercase">Hover to lean · Click to open · Pick a book to open it in Jellyfin</p>
        </section>
      </div>
    </div>
  )
}
