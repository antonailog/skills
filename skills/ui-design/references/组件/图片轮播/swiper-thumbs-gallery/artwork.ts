function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export type SwiperSlideItem = {
  id: number;
  title: string;
  src: string;
};

const PALETTES: [string, string, string, string, string][] = [
  ["#0f172a", "#1d4ed8", "#38bdf8", "#f472b6", "Cobalt Wave"],
  ["#1c1917", "#b45309", "#f59e0b", "#fef08a", "Amber Prism"],
  ["#064e3b", "#059669", "#34d399", "#a7f3d0", "Emerald Fold"],
  ["#3b0764", "#9333ea", "#e879f9", "#fde047", "Ultraviolet Bloom"],
  ["#4c0519", "#e11d48", "#fb7185", "#fdba74", "Crimson Ribbon"],
  ["#083344", "#0284c7", "#22d3ee", "#c4b5fd", "Cyan Horizon"],
  ["#1e1b4b", "#4f46e5", "#818cf8", "#34d399", "Indigo Orbit"],
  ["#365314", "#65a30d", "#bef264", "#38bdf8", "Citrus Flow"],
  ["#431407", "#ea580c", "#fb923c", "#f43f5e", "Solar Flare"],
  ["#18181b", "#52525b", "#a1a1aa", "#f8fafc", "Monochrome Silk"],
];

export const ABSTRACT_SLIDES: SwiperSlideItem[] = PALETTES.map(
  ([c0, c1, c2, c3, title], idx) => {
    const n = idx + 1;
    const cx1 = 220 + ((idx * 137) % 520);
    const cy1 = 140 + ((idx * 89) % 240);
    const cx2 = 160 + ((idx * 193) % 640);
    const cy2 = 220 + ((idx * 71) % 220);
    const waveY = 260 + ((idx * 43) % 140);
    return {
      id: n,
      title: `Abstract ${n} · ${title}`,
      src: svgUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${c0}"/>
              <stop offset="55%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c0}"/>
            </linearGradient>
            <radialGradient id="g1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${c2}" stop-opacity="0.92"/>
              <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="g2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${c3}" stop-opacity="0.82"/>
              <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="960" height="540" fill="url(#bg)"/>
          <circle cx="${cx1}" cy="${cy1}" r="260" fill="url(#g1)"/>
          <circle cx="${cx2}" cy="${cy2}" r="220" fill="url(#g2)"/>
          <path d="M-40 ${waveY} C 200 ${waveY - 140}, 420 ${waveY + 140}, 700 ${waveY - 80} S 920 ${waveY + 90}, 1020 ${waveY - 40}" fill="none" stroke="${c3}" stroke-width="6" opacity="0.65"/>
          <path d="M-40 ${waveY + 55} C 240 ${waveY - 90}, 480 ${waveY + 170}, 740 ${waveY - 30} S 940 ${waveY + 120}, 1020 ${waveY + 20}" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.45"/>
          <text x="42" y="492" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="600" letter-spacing="2" fill="#ffffff" fill-opacity="0.85">${String(n).padStart(2, "0")} / ${title.toUpperCase()}</text>
        </svg>
      `),
    };
  },
);
