import type { LightboxImage } from "./morphing-lightbox";

function svgDataUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const GALLERY_IMAGES: LightboxImage[] = [
  {
    id: "nordic-ridge",
    alt: "Nordic Ridge at Dusk",
    caption: "Nordic Ridge — 35mm · f/4 · Lofoten Alpine Study",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="52%" stop-color="#312e81"/>
          <stop offset="82%" stop-color="#f97316"/>
          <stop offset="100%" stop-color="#fde68a"/>
        </linearGradient>
        <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#090d16"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g1)"/>
      <circle cx="840" cy="250" r="76" fill="#fef3c7" opacity="0.9"/>
      <circle cx="840" cy="250" r="130" fill="#fb923c" opacity="0.22"/>
      <path d="M0 540 L210 340 L410 470 L660 280 L910 460 L1080 350 L1200 440 L1200 800 L0 800 Z" fill="#1e293b" opacity="0.72"/>
      <path d="M0 610 L170 460 L380 560 L590 390 L830 570 L1030 430 L1200 540 L1200 800 L0 800 Z" fill="url(#m1)"/>
      <rect x="64" y="64" width="170" height="32" rx="16" fill="#ffffff" opacity="0.16"/>
      <text x="149" y="85" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,monospace" font-size="14" letter-spacing="2">01 · LOFOTEN</text>
    </svg>`),
  },
  {
    id: "concrete-atrium",
    alt: "Concrete Atrium Lightwell",
    caption: "Concrete Atrium — Brutalist Daylight Geometry, Zurich",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5e5e5"/>
          <stop offset="55%" stop-color="#a3a3a3"/>
          <stop offset="100%" stop-color="#262626"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g2)"/>
      <polygon points="0,0 760,0 520,800 0,800" fill="#171717" opacity="0.88"/>
      <polygon points="760,0 1200,0 1200,800 660,800" fill="#f5f5f4" opacity="0.9"/>
      <polygon points="520,800 760,0 820,0 660,800" fill="#fbbf24" opacity="0.85"/>
      <rect x="110" y="130" width="240" height="540" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
      <circle cx="940" cy="400" r="145" fill="#171717" opacity="0.09"/>
      <text x="86" y="728" fill="#e5e5e5" font-family="ui-monospace,monospace" font-size="15" letter-spacing="3">02 · ATRIUM STUDY</text>
    </svg>`),
  },
  {
    id: "pacific-swell",
    alt: "Pacific Swell Aerial",
    caption: "Pacific Swell — Overhead Tidal Current, Big Sur",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#042f2e"/>
          <stop offset="50%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g3)"/>
      <path d="M-40 220 C220 120, 420 320, 720 220 C940 150, 1080 260, 1240 190 L1240 840 L-40 840 Z" fill="#0d9488" opacity="0.45"/>
      <path d="M-40 380 C260 280, 480 480, 790 360 C980 290, 1110 410, 1240 350 L1240 840 L-40 840 Z" fill="#14b8a6" opacity="0.42"/>
      <path d="M-40 540 C240 460, 500 630, 820 520 C1020 450, 1140 560, 1240 500 L1240 840 L-40 840 Z" fill="#e0f2fe" opacity="0.22"/>
      <path d="M-40 532 C240 452, 500 622, 820 512 C1020 442, 1140 552, 1240 492" fill="none" stroke="#f0fdfa" stroke-width="6" opacity="0.72"/>
      <text x="72" y="92" fill="#ccfbf1" font-family="ui-monospace,monospace" font-size="15" letter-spacing="3">03 · PACIFIC SWELL</text>
    </svg>`),
  },
  {
    id: "kyoto-pavilion",
    alt: "Kyoto Vermilion Corridor",
    caption: "Vermilion Corridor — Perspective Rhythm, Fushimi",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1c1917"/>
          <stop offset="100%" stop-color="#450a0a"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g4)"/>
      <rect x="90" y="70" width="1020" height="660" fill="none" stroke="#ef4444" stroke-width="26" opacity="0.9"/>
      <rect x="210" y="150" width="780" height="500" fill="none" stroke="#dc2626" stroke-width="20" opacity="0.78"/>
      <rect x="330" y="230" width="540" height="340" fill="none" stroke="#f97316" stroke-width="14" opacity="0.72"/>
      <rect x="440" y="300" width="320" height="200" fill="#fef3c7" opacity="0.9"/>
      <circle cx="600" cy="400" r="46" fill="#dc2626" opacity="0.88"/>
      <text x="600" y="766" text-anchor="middle" fill="#fecaca" font-family="ui-monospace,monospace" font-size="14" letter-spacing="3">04 · VERMILION CORRIDOR</text>
    </svg>`),
  },
  {
    id: "sahara-dunes",
    alt: "Desert Dune Ridge",
    caption: "Erg Chebbi — Wind-Carved S-Curve at Golden Hour",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef3c7"/>
          <stop offset="48%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g5)"/>
      <path d="M0 440 Q320 260 620 430 T1200 370 L1200 800 L0 800 Z" fill="#d97706"/>
      <path d="M0 530 Q260 400 580 540 T1200 470 L1200 800 L0 800 Z" fill="#92400e"/>
      <path d="M620 430 Q540 590 420 800 L1200 800 L1200 370 Q920 510 620 430 Z" fill="#451a03" opacity="0.45"/>
      <circle cx="260" cy="180" r="56" fill="#fffbeb" opacity="0.92"/>
      <text x="72" y="740" fill="#fef3c7" font-family="ui-monospace,monospace" font-size="14" letter-spacing="3">05 · ERG CHEBBI</text>
    </svg>`),
  },
  {
    id: "botanical-glass",
    alt: "Botanical Conservatory Dome",
    caption: "Conservatory Glass — Botanical Canopy in Morning Mist",
    width: 1200,
    height: 800,
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g6" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#052e16"/>
          <stop offset="55%" stop-color="#15803d"/>
          <stop offset="100%" stop-color="#bbf7d0"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g6)"/>
      <g stroke="#dcfce7" stroke-opacity="0.28" stroke-width="2" fill="none">
        <circle cx="600" cy="640" r="480"/>
        <circle cx="600" cy="640" r="360"/>
        <circle cx="600" cy="640" r="240"/>
        <line x1="600" y1="160" x2="600" y2="800"/>
        <line x1="120" y1="640" x2="1080" y2="640"/>
        <line x1="260" y1="300" x2="940" y2="800"/>
        <line x1="940" y1="300" x2="260" y2="800"/>
      </g>
      <ellipse cx="420" cy="540" rx="140" ry="70" transform="rotate(-24 420 540)" fill="#166534" opacity="0.78"/>
      <ellipse cx="770" cy="510" rx="160" ry="75" transform="rotate(20 770 510)" fill="#14532d" opacity="0.72"/>
      <text x="72" y="90" fill="#dcfce7" font-family="ui-monospace,monospace" font-size="14" letter-spacing="3">06 · CONSERVATORY</text>
    </svg>`),
  },
];
