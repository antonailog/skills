function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export type WensitySlide = {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  src: string;
};

export const WENSITY_SLIDES: WensitySlide[] = [
  {
    id: "aurora",
    tag: "01 · Alpine Studio",
    title: "Glacial Light & Atmospheric Depth",
    subtitle: "Hover or focus anywhere inside the carousel to pause timing.",
    src: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="50%" stop-color="#1e3a5f"/>
            <stop offset="100%" stop-color="#0f766e"/>
          </linearGradient>
          <radialGradient id="glow" cx="72%" cy="28%" r="48%">
            <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky)"/>
        <rect width="800" height="450" fill="url(#glow)"/>
        <path d="M0 330 L170 210 L320 295 L500 165 L680 275 L800 220 L800 450 L0 450 Z" fill="#0b132b" opacity="0.7"/>
        <path d="M0 375 L230 265 L410 355 L615 240 L800 325 L800 450 L0 450 Z" fill="#060b19" opacity="0.9"/>
      </svg>
    `),
  },
  {
    id: "dune",
    tag: "02 · Terracotta Forms",
    title: "Warm Dune Geometry at Golden Hour",
    subtitle: "Drag horizontally or press arrow keys to scrub between slides.",
    src: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stop-color="#451a03"/>
            <stop offset="50%" stop-color="#b45309"/>
            <stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky)"/>
        <circle cx="620" cy="128" r="56" fill="#fef3c7" opacity="0.9"/>
        <path d="M0 295 Q220 205 460 280 T800 245 L800 450 L0 450 Z" fill="#7c2d12" opacity="0.82"/>
        <path d="M0 355 Q270 285 520 350 T800 315 L800 450 L0 450 Z" fill="#431407" opacity="0.92"/>
      </svg>
    `),
  },
  {
    id: "forest",
    tag: "03 · Botanical Canopy",
    title: "Layered Mist Over Cedar Ridges",
    subtitle: "Active dot stretches into a real-time synchronized progress track.",
    src: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#052e16"/>
            <stop offset="55%" stop-color="#065f46"/>
            <stop offset="100%" stop-color="#10b981"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky)"/>
        <ellipse cx="260" cy="180" rx="260" ry="120" fill="#a7f3d0" opacity="0.18"/>
        <path d="M0 305 C160 245, 320 330, 500 260 C650 205, 730 270, 800 240 L800 450 L0 450 Z" fill="#064e3b" opacity="0.85"/>
        <path d="M0 365 C200 315, 420 385, 620 325 C710 300, 760 325, 800 310 L800 450 L0 450 Z" fill="#022c22"/>
      </svg>
    `),
  },
  {
    id: "twilight",
    tag: "04 · Nocturne Horizon",
    title: "Velvet Indigo & Violet Afterglow",
    subtitle: "Supports controlled index, looping, thumbnails, and vertical axis.",
    src: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e1b4b"/>
            <stop offset="50%" stop-color="#581c87"/>
            <stop offset="100%" stop-color="#be185d"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#sky)"/>
        <circle cx="240" cy="160" r="145" fill="#f472b6" opacity="0.22"/>
        <path d="M0 320 Q240 250 480 310 T800 275 L800 450 L0 450 Z" fill="#1e1b4b" opacity="0.88"/>
        <path d="M0 370 Q280 335 560 375 T800 350 L800 450 L0 450 Z" fill="#0f0d26"/>
      </svg>
    `),
  },
];
