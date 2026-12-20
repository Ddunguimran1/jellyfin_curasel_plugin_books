// An original painted-style dusk landscape, drawn as separate layers so each can drift at its own
// speed (parallax) as the page scrolls sideways. Pure SVG: no image downloads, and only transforms
// change while scrolling, so it stays cheap.
const VB = "0 0 1600 1000"

// deterministic pseudo-random, so the stars and clouds look the same on every load
function rand(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
}

const r = rand(7)
const STARS = Array.from({ length: 140 }, () => ({ x: r() * 1600, y: r() * 520, s: r() < 0.08 ? 1.6 : 0.5 + r() * 0.7, o: 0.3 + r() * 0.7 }))

// a cumulus heap: many puffs piled into a mound, smaller toward the top, like real cauliflower cloud
function cloud(cx: number, cy: number, w: number, seed: number) {
  const q = rand(seed)
  return Array.from({ length: 120 }, () => {
    const t = q()
    const lift = Math.pow(Math.sin(t * Math.PI), 0.8)
    const h = q() * lift * w * 0.3
    const rad = w * (0.025 + 0.045 * q()) * (1 - (0.45 * h) / (w * 0.3))
    return { x: cx + (t - 0.5) * w, y: cy - h, rad }
  }).sort((a, b) => b.y - a.y) // draw low puffs first so the lit tops sit in front
}
const CLOUDS = [
  { cx: 180, cy: 520, w: 560, seed: 3 },
  { cx: 1420, cy: 490, w: 620, seed: 11 },
]

// a scatter of warm windows in the valley: tells the eye how far away the hills are
const v = rand(21)
const LIGHTS = Array.from({ length: 46 }, () => {
  const x = 560 + v() * 480
  return { x, y: 712 + Math.abs(x - 800) * 0.06 + v() * 22, s: 0.8 + v() * 1.3, o: 0.45 + v() * 0.55 }
})

const layer = "absolute top-[9%] left-[-12%] h-full w-[124%] will-change-transform"
const drift = (px: number) => ({ translate: `calc(var(--p, 0) * ${-px}px) 0` })

export default function NightScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0b1424]">
      {/* sky: deep night overhead, warm dusk glow at the horizon */}
      <svg className={layer} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1424" />
            <stop offset=".38" stopColor="#16253d" />
            <stop offset=".58" stopColor="#3a4561" />
            <stop offset=".7" stopColor="#c98f72" />
            <stop offset=".78" stopColor="#f1bf93" />
          </linearGradient>
          <radialGradient id="glow" cx=".5" cy=".72" r=".45">
            <stop offset="0" stopColor="#ffd9ae" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffd9ae" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#sky)" />
        <rect width="1600" height="1000" fill="url(#glow)" />
      </svg>

      {/* stars and a thin crescent moon */}
      <svg className={layer} style={drift(12)} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".3" stopColor="#fff" />
            <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="starMask">
            <rect width="1600" height="1000" fill="url(#fade)" />
          </mask>
          <mask id="crescent">
            <circle cx="1050" cy="150" r="34" fill="#fff" />
            <circle cx="1060" cy="144" r="33" fill="#000" />
          </mask>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#fff1d6" stopOpacity=".16" />
            <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g mask="url(#starMask)" fill="#fff6e8">
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={s.o} />
          ))}
        </g>
        <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff6e8" stopOpacity="0" />
          <stop offset="1" stopColor="#fff6e8" stopOpacity=".85" />
        </linearGradient>
        <path d="M250 95 L420 175" stroke="url(#streak)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="420" cy="175" r="1.8" fill="#fff6e8" />
        <circle cx="1050" cy="150" r="110" fill="url(#halo)" />
        <rect width="1600" height="1000" fill="#fff4de" mask="url(#crescent)" />
      </svg>

      {/* clouds, lit from below by the sunset: bright tops, dusky bases */}
      <svg className={layer} style={drift(40)} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          {CLOUDS.map((c, i) => (
            <linearGradient key={i} id={"puff" + i} gradientUnits="userSpaceOnUse" x1="0" y1={c.cy - c.w * 0.36} x2="0" y2={c.cy + c.w * 0.06}>
              <stop offset="0" stopColor="#fbe0bd" />
              <stop offset=".45" stopColor="#e3a98a" />
              <stop offset=".8" stopColor="#8d6f7a" />
              <stop offset="1" stopColor="#4a4b63" />
            </linearGradient>
          ))}
          <filter id="soft" x="-15%" y="-30%" width="130%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves="4" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="2.6" />
          </filter>
        </defs>
        <g filter="url(#soft)" opacity=".9">
          {CLOUDS.map((c, i) => (
            <g key={i} fill={`url(#puff${i})`}>
              {cloud(c.cx, c.cy, c.w, c.seed).map((p, k) => (
                <circle key={k} cx={p.x} cy={p.y} r={p.rad} />
              ))}
            </g>
          ))}
        </g>
      </svg>

      {/* far ridge, blue with distance */}
      <svg className={layer} style={drift(70)} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          <filter id="ridge" x="0" y="-5%" width="100%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="far" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".56" stopColor="#6a6c86" />
            <stop offset=".75" stopColor="#3b4660" />
          </linearGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e8b48e" stopOpacity="0" />
            <stop offset=".5" stopColor="#e8b48e" stopOpacity=".14" />
            <stop offset="1" stopColor="#e8b48e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path filter="url(#ridge)" d="M0 640 C120 600 210 560 330 585 S520 650 640 640 S800 600 900 618 S1120 660 1250 600 S1480 560 1600 600 V1000 H0Z" fill="url(#far)" />
        <rect y="560" width="1600" height="180" fill="url(#haze)" />
      </svg>

      {/* middle hills */}
      <svg className={layer} style={drift(130)} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".62" stopColor="#34405a" />
            <stop offset=".85" stopColor="#1b2538" />
          </linearGradient>
          <radialGradient id="lamp">
            <stop offset="0" stopColor="#ffd08a" />
            <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path filter="url(#ridge)" d="M0 660 C160 610 300 640 420 690 S640 760 800 735 S1060 690 1200 700 S1450 640 1600 660 V1000 H0Z" fill="url(#mid)" />
        <g>
          {LIGHTS.map((l, i) => (
            <circle key={i} cx={l.x} cy={l.y} r={l.s * 3} fill="url(#lamp)" opacity={l.o * 0.5} />
          ))}
          {LIGHTS.map((l, i) => (
            <circle key={i} cx={l.x} cy={l.y} r={l.s * 0.6} fill="#fff1d0" opacity={l.o} />
          ))}
        </g>
      </svg>

      {/* near meadow, catching a last warm rim of light */}
      <svg className={layer} style={drift(230)} viewBox={VB} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b4a3c" />
            <stop offset=".25" stopColor="#1d2a2c" />
            <stop offset="1" stopColor="#0b111a" />
          </linearGradient>
        </defs>
        <path filter="url(#ridge)" d="M0 720 C220 700 420 760 640 790 S1000 800 1180 770 S1460 720 1600 740 V1000 H0Z" fill="url(#meadow)" />
        <path d="M0 720 C220 700 420 760 640 790 S1000 800 1180 770 S1460 720 1600 740" fill="none" stroke="#e9b98c" strokeOpacity=".22" strokeWidth="2" />
      </svg>

      {/* keep the edges deep so covers and titles stay the brightest things on screen */}
      <div className="absolute inset-0 bg-[radial-gradient(90%_75%_at_50%_45%,transparent_40%,rgba(8,12,20,.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#080c14]/80 to-transparent" />
      <div
        className="absolute inset-0 opacity-[.16] mix-blend-overlay"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")" }}
      />
    </div>
  )
}
