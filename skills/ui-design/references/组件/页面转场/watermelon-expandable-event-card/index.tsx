// 来源：https://ui.watermelon.sh/animated-components/expandable-event-card （registry expandable-event-card.json），许可证 MIT（Watermelon UI）
// 移植：完整保留卡片外框、海报容器、海报图、标题、描述的多槽位共享 layoutId 与弹簧模糊展开动效；
// 将展开遮罩 fixed inset-0 改为经 portal 挂载在 560px 迷你应用框内的 absolute inset-0，
// 并以原作「Neon Nights Festival」为主卡搭配两张同规格活动海报卡呈现完整活动列表页；外部海报图改用离线内联 SVG。
import { useState } from "react";
import { LayoutGroup } from "motion/react";
import { ExpandableEventCard } from "./expandable-event-card";

function posterUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const NEON_POSTER = posterUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="n1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#09071a"/>
        <stop offset="50%" stop-color="#221048"/>
        <stop offset="100%" stop-color="#4c125e"/>
      </linearGradient>
      <radialGradient id="nsun" cx="50%" cy="48%" r="36%">
        <stop offset="0%" stop-color="#ff5ec4" stop-opacity="0.95"/>
        <stop offset="55%" stop-color="#a855f7" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#09071a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill="url(#n1)"/>
    <rect width="800" height="500" fill="url(#nsun)"/>
    <circle cx="400" cy="225" r="108" fill="#f43f5e" fill-opacity="0.88"/>
    <g fill="#190c33">
      <rect x="275" y="232" width="250" height="8"/>
      <rect x="275" y="252" width="250" height="10"/>
      <rect x="275" y="274" width="250" height="12"/>
      <rect x="275" y="298" width="250" height="15"/>
    </g>
    <g stroke="#22d3ee" stroke-opacity="0.35" stroke-width="1.5">
      <line x1="0" y1="330" x2="800" y2="330"/>
      <line x1="0" y1="365" x2="800" y2="365"/>
      <line x1="0" y1="410" x2="800" y2="410"/>
      <line x1="0" y1="465" x2="800" y2="465"/>
      <line x1="400" y1="330" x2="400" y2="500"/>
      <line x1="320" y1="330" x2="180" y2="500"/>
      <line x1="480" y1="330" x2="620" y2="500"/>
      <line x1="240" y1="330" x2="0" y2="470"/>
      <line x1="560" y1="330" x2="800" y2="470"/>
    </g>
    <g stroke="#f472b6" stroke-opacity="0.6" stroke-width="2">
      <line x1="120" y1="0" x2="290" y2="330"/>
      <line x1="680" y1="0" x2="510" y2="330"/>
    </g>
  </svg>
`);

const SOLSTICE_POSTER = posterUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="s1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#111827"/>
        <stop offset="55%" stop-color="#1e3a5f"/>
        <stop offset="100%" stop-color="#9a3412"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#s1)"/>
    <circle cx="400" cy="240" r="145" fill="none" stroke="#fdba74" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="400" cy="240" r="96" fill="#fb923c" fill-opacity="0.82"/>
    <path d="M0 365 Q 200 285 400 345 T 800 315 L 800 500 L 0 500 Z" fill="#0f172a" fill-opacity="0.88"/>
    <path d="M0 415 Q 240 355 480 410 T 800 385 L 800 500 L 0 500 Z" fill="#020617"/>
  </svg>
`);

const CHROMA_POSTER = posterUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="c1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#052e2b"/>
        <stop offset="55%" stop-color="#0f766e"/>
        <stop offset="100%" stop-color="#14b8a6"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#c1)"/>
    <rect x="130" y="75" width="210" height="350" rx="26" fill="#fef08a" fill-opacity="0.85"/>
    <rect x="295" y="105" width="210" height="290" rx="26" fill="#fb7185" fill-opacity="0.78"/>
    <rect x="460" y="75" width="210" height="350" rx="26" fill="#38bdf8" fill-opacity="0.8"/>
    <circle cx="400" cy="250" r="56" fill="#042f2e" fill-opacity="0.65" stroke="#ffffff" stroke-opacity="0.6" stroke-width="2"/>
  </svg>
`);

const EVENTS = [
  {
    imageSrc: NEON_POSTER,
    title: "Neon Nights Festival",
    description:
      "Experience the ultimate electronic music festival with top DJs and immersive visual arts.",
    dates: "August 15-17, 2026",
    location: "Downtown Arena",
    ageNote: "18+ only",
    summary:
      "Join us for three unforgettable nights of pulsating beats and breathtaking light shows. The Neon Nights Festival brings together the best electronic music artists from around the globe.",
  },
  {
    imageSrc: SOLSTICE_POSTER,
    title: "Solstice Sound Summit",
    description:
      "Open-air twilight showcase pairing live modular synthesizers with architectural projection mapping.",
    dates: "September 21-22, 2026",
    location: "Harbor Amphitheater",
    ageNote: "All ages welcome",
    summary:
      "Watch sunset turn into a spatial audio canvas across three waterfront stages. Curated acoustic sets transition into late-night ambient performances.",
  },
  {
    imageSrc: CHROMA_POSTER,
    title: "Chroma Design Expo",
    description:
      "Interactive installations, kinetic typography labs, and live talks with motion designers.",
    dates: "October 9-11, 2026",
    location: "Pier 27 Pavilion",
    ageNote: "Open admission with pass",
    summary:
      "Explore forty hands-on rooms dedicated to color systems, shader choreography, and tactile interface craft from studios worldwide.",
  },
];

export default function Demo() {
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);

  return (
    <LayoutGroup id="watermelon-expandable-event-card">
      <div
        ref={setFrameEl}
        className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-6 py-3.5">
          <div>
            <p className="text-sm font-semibold tracking-tight text-foreground">
              Upcoming Events
            </p>
            <p className="text-xs text-muted-foreground">
              点击任意海报卡片，观察卡片框、封面、标题与副标题独立插值展开成详情页
            </p>
          </div>
          <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            3 Events
          </span>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-6">
          <div className="grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-3">
            {EVENTS.map((ev) => (
              <ExpandableEventCard
                key={ev.title}
                {...ev}
                portalContainer={frameEl}
              />
            ))}
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
}
