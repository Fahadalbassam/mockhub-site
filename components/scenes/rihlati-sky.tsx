"use client"

import * as React from "react"
import { useLang, useT } from "@/components/providers/lang"
import { SceneFrame } from "@/components/scenes/scene-frame"
import { cn } from "@/lib/utils"
import "./rihlati-sky.css"

/*
 * Rihlati's hero: the sky runs the full width of the page, one screen
 * high, like the Jobs city. Clouds drift across all of it; press one and every cloud rains for 5s.
 * The plane lives in its own layer above the sky, so its flight is a pure transform on an HTML
 * element (composited, no lag): press it and it climbs out past the top of the hero along its
 * heading, then glides back into place from the left (the right in English, which mirrors).
 */

const VIEW = "0 0 1600 900"
/*
 * The plane has its own box (rihlati-sky.css, .sk-plane) instead of sharing the sky's cropped view, so
 * the whole plane, tail included, shows at every screen size: the box below is the climbing plane's
 * extent (tail fin and stabiliser to nose, wing tip), with room for its bob.
 */
const PLANE_VIEW = "-640 -230 1090 545"
const CLOUD_D = "M0 40 H170 C190 40 196 14 172 10 C168 -8 140 -12 128 2 C118 -18 82 -16 76 6 C58 -2 38 8 42 22 C18 18 0 26 0 40 Z"
/*
 * The plane, drawn nose to the right in its own units (tail at -600, nose at 450), then posed by the
 * transform in the JSX. Back to front: far wing and engine, tail, fuselage, nose, cockpit, seams, windows, doors,
 * wing with its fairing, flaps and winglet, near engine on its pylon. Flat fills only.
 */
const PLANE_SHAPES = [
  // Far wing and engine, beyond the belly: only the wing's leading edge and the engine's intake peek out
  // ahead of the near wing, the rest is hidden behind the fuselage and the near engine.
  `<polygon points="70,52 176,52 150,84 86,84" fill="var(--pl-p-wing-far)"/><polygon points="96,66 136,66 130,80 100,80" fill="var(--pl-p-eng-b)"/><rect x="58" y="76" width="92" height="28" rx="12" fill="var(--pl-p-eng-a)"/><ellipse cx="150" cy="90" rx="6.5" ry="14" fill="var(--pl-p-eng-b)"/><ellipse cx="151" cy="90" rx="3.2" ry="9" fill="var(--pl-p-eng-c)"/>`,
  // Tail cone, fin and stabiliser
  `<polygon points="-560,-30 -200,-62 -200,62 -520,30" fill="var(--pl-p-body)"/><polygon points="-560,-30 -200,-62 -200,-20 -540,-8" fill="var(--pl-p-hi)"/><polygon points="-520,30 -200,20 -200,62" fill="var(--pl-p-lo)"/>`,
  `<polygon points="-540,-22 -600,-150 -560,-150 -470,-40" fill="var(--pl-p-lo)"/><polygon points="-540,-22 -600,-150 -585,-150 -505,-36" fill="var(--pl-p-wing)"/><path d="M-600 -150 H-560 L-548 -136 H-590 Z" fill="var(--pl-p-wing)"/><path d="M-521 -62 L-494 -60" stroke="var(--pl-p-seam)" stroke-width="2.5" stroke-linecap="round"/>`,
  `<polygon points="-500,10 -420,10 -470,70 -540,70" fill="var(--pl-p-wing)"/><path d="M-470 26 L-505 66" stroke="var(--pl-p-seam-w)" stroke-width="2.5" stroke-linecap="round"/>`,
  // Suitcase livery mark on the fin
  `<g transform="translate(-578 -118) scale(0.3)"><path d="M46 30 V18 H74 V30" fill="none" stroke="var(--pl-p-ink)" stroke-width="9"/><rect x="24" y="30" width="72" height="68" rx="12" fill="none" stroke="var(--pl-p-ink)" stroke-width="9"/></g>`,
  // Fuselage and nose
  `<polygon points="-200,-62 300,-62 300,62 -200,62" fill="var(--pl-p-body)"/><polygon points="-200,-62 300,-62 300,-20 -200,-20" fill="var(--pl-p-hi)"/><polygon points="-200,20 300,20 300,62 -200,62" fill="var(--pl-p-lo)"/>`,
  `<polygon points="300,-62 430,-24 450,0 300,-20" fill="var(--pl-p-nose-hi)"/><polygon points="300,-20 450,0 430,24 300,20" fill="var(--pl-p-nose)"/><polygon points="300,20 430,24 300,62" fill="var(--pl-p-nose-lo)"/><polygon points="300,-62 430,-24 300,-20" fill="var(--pl-p-hi)"/>`,
  // Cockpit: four panes following the nose line
  `<g fill="var(--pl-p-ink)" stroke="var(--pl-p-ink)" stroke-width="3" stroke-linejoin="round"><polygon points="314,-42 334,-46 334,-22 313,-19"/><polygon points="341,-46 362,-42 361,-19 341,-22"/><polygon points="369,-40 387,-35 385,-15 368,-18"/><polygon points="394,-33 408,-28 400,-13 392,-14"/></g>`,
  // Panel seams
  `<g stroke="var(--pl-p-seam)" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M-380 -45 V44"/><path d="M-200 -62 V62"/><path d="M40 -62 V40"/><path d="M262 -62 V62"/><path d="M300 -62 V62"/><path d="M-530 -16 L-210 -44"/><path d="M-190 -44 H290"/></g>`,
  // Cheatline and the window row, evenly spaced
  `<line x1="-540" y1="10" x2="300" y2="10" stroke="var(--pl-p-stripe)" stroke-width="6"/>`,
  `<rect x="-460" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-398" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-336" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-274" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-212" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-150" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-88" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="-26" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="36" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="98" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/><rect x="160" y="-12" width="20" height="17" rx="7" fill="var(--pl-p-win)"/>`,
  // Doors: one behind the cockpit, one at the back
  `<g fill="none" stroke="var(--pl-p-door)" stroke-width="3"><rect x="220" y="-36" width="24" height="52" rx="7"/><rect x="-496" y="-28" width="19" height="42" rx="6"/></g><circle cx="238" cy="-6" r="2.5" fill="var(--pl-p-door)"/><circle cx="-481" cy="-5" r="2.2" fill="var(--pl-p-door)"/>`,
  // Wing root fairing, wing, flaps and aileron, winglet
  `<path d="M-78 36 Q-70 72 -36 74 H118 Q150 72 160 36 Z" fill="var(--pl-p-lo)"/>`,
  `<polygon points="-40,40 120,40 30,190 -110,190" fill="var(--pl-p-wing)"/><polygon points="-40,40 120,40 70,120 -70,120" fill="var(--pl-p-wing-lo)"/><path d="M-40 40 L-110 190 H30" fill="none" stroke="var(--pl-p-wing-edge)" stroke-width="3" stroke-linejoin="round"/><path d="M120 40 L30 190" stroke="var(--pl-p-wing-edge)" stroke-width="5" stroke-linecap="round"/>`,
  `<g stroke="var(--pl-p-seam-w)" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M-55 124 L-84 186"/><path d="M-97 160 L-70 160"/><path d="M-79 124 H40"/></g>`,
  `<polygon points="-70,190 30,190 34,198 -64,198" fill="var(--pl-p-lo)"/><polygon points="-40,198 34,198 46,236 20,236" fill="var(--pl-p-wing)"/><polygon points="-40,198 -4,198 20,236 8,236" fill="var(--pl-p-lo)"/>`,
  // Near engine, hung from the near wing by its pylon (set back so the pylon sits under the wing):
  // pylon, nacelle, intake ring and spinner, exhaust
  `<g transform="translate(-22 0)">`,
  `<polygon points="-4,104 34,78 80,78 86,104" fill="var(--pl-p-eng-b)"/><path d="M34 78 H80" stroke="var(--pl-p-eng-c)" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>`,
  `<polygon points="-26,110 -6,104 -6,134 -26,128" fill="var(--pl-p-eng-c)"/><rect x="-10" y="98" width="128" height="42" rx="18" fill="var(--pl-p-eng-a)"/><rect x="2" y="102" width="108" height="9" rx="4.5" fill="var(--pl-p-eng-b)"/><path d="M30 98 V140" stroke="var(--pl-p-eng-c)" stroke-width="2" opacity="0.5"/>`,
  `<ellipse cx="120" cy="119" rx="12" ry="24" fill="var(--pl-p-eng-b)"/><ellipse cx="122" cy="119" rx="6.5" ry="16" fill="var(--pl-p-eng-c)"/><ellipse cx="124" cy="119" rx="2.5" ry="5" fill="var(--pl-p-eng-b)"/>`,
  `</g>`,
].join("")

/** x, y, scale, tone (a = paper, b = a shade deeper). Spread over the whole sky, kept clear of the copy (right middle; it mirrors with the scene in English). */
const CLOUDS: [number, number, number, "a" | "b"][] = [
  [60, 110, 0.9, "a"], [330, 50, 0.6, "b"], [560, 170, 0.75, "a"], [820, 70, 0.55, "b"], [1010, 190, 0.8, "a"],
  [1250, 60, 0.65, "b"], [1420, 210, 0.7, "a"], [150, 330, 0.5, "b"], [700, 330, 0.45, "b"],
  [380, 560, 0.85, "a"], [760, 780, 0.7, "a"], [1150, 790, 0.6, "b"], [1420, 760, 0.75, "a"], [90, 760, 0.55, "b"],
]

/** Small flocks crossing the sky: x, y, scale of each bird; one flock ahead of the plane, one far off. Kept clear of the copy. */
const FLOCKS: { x: number; y: number; birds: [number, number, number][] }[] = [
  { x: 820, y: 150, birds: [[0, 0, 1], [34, 16, 0.85], [-30, 20, 0.8], [62, 34, 0.7]] },
  { x: 230, y: 250, birds: [[0, 0, 0.7], [26, 10, 0.6], [12, 26, 0.55]] },
]
/** One bird: two wings meeting at the body; the wings beat by scaling the bird's height. */
const BIRD_D = "M-16 0 Q-9 -9 -2 -1 L0 1 L2 -1 Q9 -9 16 0 Q9 -4 2 3 L0 4 L-2 3 Q-9 -4 -16 0 Z"

function Birds() {
  return (
    <g aria-hidden>
      {FLOCKS.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`}>
          <g className="sk-flock" style={{ animationDelay: `${-i * 9}s` }}>
            {f.birds.map(([x, y, s], j) => (
              <g key={j} transform={`translate(${x} ${y}) scale(${s})`}>
                <path className="sk-bird" style={{ animationDelay: `${(j * 0.23 + i * 0.4).toFixed(2)}s` }} d={BIRD_D} fill="var(--pl-bird)" />
              </g>
            ))}
          </g>
        </g>
      ))}
    </g>
  )
}

function Rain() {
  return (
    <g className="sk-rain">
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} className="sk-drop" style={{ animationDelay: `${(i % 5) * 0.12}s` }} x1={30 + i * 16} y1={46} x2={26 + i * 16} y2={60} stroke="var(--pl-8c877d)" strokeWidth={3} strokeLinecap="round" />
      ))}
    </g>
  )
}

export function RihlatiSky({ label, className }: { label: string; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const [flying, setFlying] = React.useState(false)
  const [raining, setRaining] = React.useState(false)
  const rainTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(rainTimer.current), [])
  const rain = () => {
    clearTimeout(rainTimer.current)
    setRaining(false)
    requestAnimationFrame(() => setRaining(true))
    rainTimer.current = setTimeout(() => setRaining(false), 5000)
  }
  // One handler for the whole scene: a cloud makes it rain, the plane flies.
  const act = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null
    if (el?.closest(".sk-planebtn")) setFlying(true)
    else if (el?.closest(".sk-cloud")) rain()
  }
  const cloudLabel = tr({ ar: "سحابة، اضغط لتمطر", en: "Cloud, press to make it rain" })
  return (
    <SceneFrame interactive eager label={label} className={cn("sk", className)}>
      <div
        className="sk-art"
        data-mirror={lang === "en"}
        data-raining={raining}
        onClick={(e) => act(e.target)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            act(e.target)
          }
        }}
      >
        {/* The sky and its clouds */}
        <svg viewBox={VIEW} preserveAspectRatio="xMidYMax slice" aria-hidden={false} role="group" aria-label={label}>
          <g className="sk-clouds">
            {CLOUDS.map(([x, y, s, tone], i) => (
              <g key={i} className="sk-cloud scene-btn" tabIndex={0} role="button" aria-label={cloudLabel} transform={`translate(${x} ${y}) scale(${s})`}>
                <Rain />
                <path d={CLOUD_D} fill={tone === "a" ? "var(--pl-fbf9f5)" : "var(--pl-f5f2ec)"} />
              </g>
            ))}
          </g>
          <Birds />
        </svg>
        {/* The plane, in its own layer */}
        <div className="sk-fly" data-flying={flying} onAnimationEnd={(e) => e.animationName === "sk-fly" && setFlying(false)}>
          <div className="sk-bob">
            <svg className="sk-plane" viewBox={PLANE_VIEW} preserveAspectRatio="xMidYMid meet" aria-hidden={false}>
              <g className="sk-planebtn scene-btn" tabIndex={0} role="button" aria-label={tr({ ar: "الطائرة، اضغط لتطير", en: "The plane, press to fly it" })}>
                <g transform="rotate(-24)" dangerouslySetInnerHTML={{ __html: PLANE_SHAPES }} />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </SceneFrame>
  )
}
