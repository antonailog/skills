function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function landscape(top: string, mid: string, bot: string, sun: string, ridgeA: string, ridgeB: string, sunX = 140) {
  return svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${top}"/>
          <stop offset="55%" stop-color="${mid}"/>
          <stop offset="100%" stop-color="${bot}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <circle cx="${sunX}" cy="112" r="34" fill="${sun}" fill-opacity="0.88"/>
      <path d="M0 265 L95 170 L195 245 L305 155 L400 235 L400 400 L0 400 Z" fill="${ridgeA}"/>
      <path d="M0 320 L130 235 L250 300 L355 245 L400 285 L400 400 L0 400 Z" fill="${ridgeB}"/>
    </svg>
  `);
}

function hardware(bgA: string, bgB: string, accent: string, shape: "dial" | "grid" | "lens" | "chip" | "deck" | "wave") {
  const detail =
    shape === "dial"
      ? `<circle cx="200" cy="200" r="96" fill="#ffffff" fill-opacity="0.08" stroke="${accent}" stroke-width="6"/><circle cx="200" cy="200" r="56" fill="${accent}" fill-opacity="0.22"/><line x1="200" y1="200" x2="256" y2="152" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>`
      : shape === "grid"
        ? `<g fill="${accent}" fill-opacity="0.72"><rect x="84" y="84" width="66" height="66" rx="14"/><rect x="167" y="84" width="66" height="66" rx="14" fill-opacity="0.35"/><rect x="250" y="84" width="66" height="66" rx="14"/><rect x="84" y="167" width="66" height="66" rx="14" fill-opacity="0.4"/><rect x="167" y="167" width="149" height="66" rx="14"/><rect x="84" y="250" width="232" height="66" rx="14" fill-opacity="0.3"/></g>`
        : shape === "lens"
          ? `<circle cx="200" cy="200" r="118" fill="#09090b" stroke="#ffffff" stroke-opacity="0.2" stroke-width="10"/><circle cx="200" cy="200" r="76" fill="${accent}" fill-opacity="0.35"/><circle cx="200" cy="200" r="34" fill="#09090b"/><circle cx="176" cy="176" r="12" fill="#ffffff" fill-opacity="0.65"/>`
          : shape === "chip"
            ? `<rect x="115" y="115" width="170" height="170" rx="22" fill="#18181b" stroke="${accent}" stroke-width="5"/><rect x="155" y="155" width="90" height="90" rx="12" fill="${accent}" fill-opacity="0.75"/>`
            : shape === "deck"
              ? `<rect x="72" y="110" width="256" height="180" rx="24" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.28"/><circle cx="150" cy="200" r="44" fill="${accent}" fill-opacity="0.8"/><rect x="220" y="162" width="76" height="18" rx="9" fill="#ffffff" fill-opacity="0.7"/><rect x="220" y="198" width="54" height="12" rx="6" fill="#ffffff" fill-opacity="0.38"/><rect x="220" y="224" width="68" height="12" rx="6" fill="${accent}" fill-opacity="0.6"/>`
              : `<path d="M40 240 Q 120 120 200 200 T 360 175" fill="none" stroke="${accent}" stroke-width="12" stroke-linecap="round"/><path d="M40 280 Q 120 170 200 240 T 360 220" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round"/>`;
  return svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="h" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgA}"/>
          <stop offset="100%" stop-color="${bgB}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#h)"/>
      ${detail}
    </svg>
  `);
}

function architecture(skyA: string, skyB: string, bA: string, bB: string, accent: string, style: number) {
  const towers =
    style % 3 === 0
      ? `<polygon points="70,400 70,130 200,85 200,400" fill="${bA}"/><polygon points="200,400 200,85 320,145 320,400" fill="${bB}"/><rect x="108" y="165" width="56" height="180" fill="${accent}" fill-opacity="0.35"/>`
      : style % 3 === 1
        ? `<rect x="55" y="140" width="120" height="260" fill="${bA}"/><rect x="195" y="90" width="150" height="310" fill="${bB}"/><line x1="220" y1="90" x2="220" y2="400" stroke="${accent}" stroke-width="4" stroke-opacity="0.55"/><line x1="265" y1="90" x2="265" y2="400" stroke="${accent}" stroke-width="4" stroke-opacity="0.55"/><line x1="310" y1="90" x2="310" y2="400" stroke="${accent}" stroke-width="4" stroke-opacity="0.55"/>`
        : `<path d="M50 400 L50 185 A 150 150 0 0 1 350 185 L350 400 Z" fill="${bA}"/><path d="M125 400 L125 220 A 75 75 0 0 1 275 220 L275 400 Z" fill="${accent}" fill-opacity="0.72"/>`;
  return svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="a" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="${skyA}"/>
          <stop offset="100%" stop-color="${skyB}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#a)"/>
      ${towers}
    </svg>
  `);
}

function abstractArt(c1: string, c2: string, c3: string, c4: string, variant: number) {
  const shapes =
    variant % 2 === 0
      ? `<circle cx="135" cy="145" r="115" fill="${c3}" fill-opacity="0.78"/><circle cx="285" cy="255" r="128" fill="${c4}" fill-opacity="0.74"/><rect x="120" y="170" width="160" height="160" rx="80" fill="#ffffff" fill-opacity="0.16"/>`
      : `<path d="M0 240 C 110 90, 290 320, 400 140 L 400 400 L 0 400 Z" fill="${c3}" fill-opacity="0.76"/><circle cx="265" cy="135" r="82" fill="${c4}" fill-opacity="0.82"/><circle cx="120" cy="290" r="64" fill="#ffffff" fill-opacity="0.22"/>`;
  return svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="ab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#ab)"/>
      ${shapes}
    </svg>
  `);
}

export interface Photo {
  id: string;
  src: string;
}

export interface Collection {
  id: string;
  title: string;
  subtitle: string;
  photos: Photo[];
}

export const COLLECTIONS: Collection[] = [
  {
    id: "c1",
    title: "Travel & Exploration",
    subtitle: "Private",
    photos: [
      { id: "p1-1", src: landscape("#1d3557", "#457b9d", "#a8dadc", "#f1faee", "#264653", "#1b2f3a", 285) },
      { id: "p1-2", src: landscape("#3a1c71", "#d76d77", "#ffaf7b", "#fff1e6", "#4a2545", "#24132a", 125) },
      { id: "p1-3", src: landscape("#0b3d2e", "#2d6a4f", "#95d5b2", "#fefae0", "#1b4332", "#081c15", 200) },
      { id: "p1-4", src: landscape("#7f4f24", "#b08968", "#ddb892", "#fff3b0", "#582f0e", "#3d220a", 110) },
      { id: "p1-5", src: landscape("#0f172a", "#334155", "#94a3b8", "#e2e8f0", "#1e293b", "#0f172a", 290) },
      { id: "p1-6", src: landscape("#164e63", "#0891b2", "#67e8f9", "#ecfeff", "#155e75", "#083344", 180) },
    ],
  },
  {
    id: "c2",
    title: "Industrial Design",
    subtitle: "Private",
    photos: [
      { id: "p2-1", src: hardware("#18181b", "#27272a", "#f97316", "dial") },
      { id: "p2-2", src: hardware("#0f172a", "#1e293b", "#38bdf8", "grid") },
      { id: "p2-3", src: hardware("#1c1917", "#292524", "#e11d48", "lens") },
      { id: "p2-4", src: hardware("#111827", "#1f2937", "#10b981", "chip") },
      { id: "p2-5", src: hardware("#1e1b4b", "#312e81", "#a78bfa", "deck") },
      { id: "p2-6", src: hardware("#09090b", "#18181b", "#facc15", "wave") },
    ],
  },
  {
    id: "c3",
    title: "Modern Architecture",
    subtitle: "Private",
    photos: [
      { id: "p3-1", src: architecture("#dbeafe", "#93c5fd", "#1e293b", "#334155", "#60a5fa", 0) },
      { id: "p3-2", src: architecture("#f5f5f4", "#d6d3d1", "#44403c", "#292524", "#f59e0b", 1) },
      { id: "p3-3", src: architecture("#ffedd5", "#fdba74", "#7c2d12", "#431407", "#fef3c7", 2) },
      { id: "p3-4", src: architecture("#e2e8f0", "#cbd5e1", "#0f172a", "#1e293b", "#38bdf8", 3) },
      { id: "p3-5", src: architecture("#ecfdf5", "#a7f3d0", "#064e3b", "#022c22", "#34d399", 4) },
      { id: "p3-6", src: architecture("#f3e8ff", "#d8b4fe", "#3b0764", "#1e1b4b", "#c084fc", 5) },
    ],
  },
  {
    id: "c4",
    title: "Abstract Art",
    subtitle: "Public",
    photos: [
      { id: "p4-1", src: abstractArt("#312e81", "#4f46e5", "#f472b6", "#38bdf8", 0) },
      { id: "p4-2", src: abstractArt("#7c2d12", "#ea580c", "#fde047", "#fb7185", 1) },
      { id: "p4-3", src: abstractArt("#064e3b", "#0d9488", "#a3e635", "#22d3ee", 2) },
      { id: "p4-4", src: abstractArt("#4c1d95", "#be185d", "#fb923c", "#e879f9", 3) },
      { id: "p4-5", src: abstractArt("#111827", "#1d4ed8", "#2dd4bf", "#f43f5e", 4) },
    ],
  },
];
