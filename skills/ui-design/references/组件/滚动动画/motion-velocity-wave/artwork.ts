export interface GalleryFrame {
  id: number;
  indexLabel: string;
  title: string;
  subtitle: string;
  camera: string;
  location: string;
  accent: string;
  image: string;
}

interface ArtSpec {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  glowA: string;
  glowB: string;
  accentC: string;
  composition: number;
}

function createCinematicPosterSvg(spec: ArtSpec): string {
  const { skyTop, skyMid, skyBot, glowA, glowB, accentC, composition } = spec;

  let scene = "";
  switch (composition % 8) {
    case 0:
      // Warm rim-lit chiaroscuro light column + organic soft portrait shadows & anamorphic flare
      scene = `
        <circle cx="248" cy="182" r="145" fill="${glowA}" opacity="0.72" filter="url(#b28)"/>
        <ellipse cx="212" cy="196" rx="76" ry="118" fill="${glowB}" opacity="0.52" filter="url(#b18)"/>
        <ellipse cx="74" cy="312" rx="115" ry="145" fill="${accentC}" opacity="0.32" filter="url(#b28)"/>
        <path d="M118 440 C124 344 152 286 196 268 C176 238 178 184 204 156 C228 130 264 140 278 176 C290 210 278 252 258 274 C298 296 320 356 328 440 Z" fill="#07080a" opacity="0.86" filter="url(#b6)"/>
        <path d="M244 148 C272 162 284 206 270 250 C262 272 252 284 246 294" fill="none" stroke="${glowB}" stroke-width="5" opacity="0.88" filter="url(#b4)"/>
        <path d="M-20 176 Q160 156 340 184 L340 202 Q160 178 -20 194 Z" fill="${glowB}" opacity="0.22" filter="url(#b10)"/>
      `;
      break;
    case 1:
      // Brutalist concrete underpass with blazing perspective light shaft & architectural shadow
      scene = `
        <polygon points="0,0 320,0 320,152 0,242" fill="#070a0d" opacity="0.95"/>
        <polygon points="0,242 320,152 320,214 0,286" fill="${glowB}" opacity="0.92" filter="url(#b4)"/>
        <polygon points="0,224 320,136 320,236 0,312" fill="${glowA}" opacity="0.38" filter="url(#b18)"/>
        <polygon points="0,286 320,214 320,440 0,440" fill="#100d0b" opacity="0.86"/>
        <polygon points="0,288 320,218 320,264 0,330" fill="${glowA}" opacity="0.22" filter="url(#b10)"/>
        <line x1="0" y1="364" x2="320" y2="322" stroke="${glowB}" stroke-width="1" opacity="0.22"/>
        <line x1="0" y1="398" x2="320" y2="366" stroke="${glowA}" stroke-width="1" opacity="0.16"/>
        <rect x="86" y="256" width="16" height="96" rx="8" fill="#060709" opacity="0.92" filter="url(#b2)"/>
        <polygon points="88,350 102,350 264,394 196,404" fill="#030406" opacity="0.68" filter="url(#b6)"/>
      `;
      break;
    case 2:
      // Midnight neon canopy diagonal + wet asphalt red/cyan taillight streaks
      scene = `
        <polygon points="132,148 340,68 340,104 146,174" fill="${glowA}" opacity="0.96"/>
        <polygon points="132,148 340,68 340,124 138,190" fill="${glowA}" opacity="0.48" filter="url(#b14)"/>
        <polygon points="152,174 340,106 340,126 160,188" fill="${glowB}" opacity="0.95"/>
        <ellipse cx="226" cy="136" rx="92" ry="34" fill="${glowB}" opacity="0.34" filter="url(#b18)"/>
        <ellipse cx="96" cy="306" rx="135" ry="26" fill="${glowA}" opacity="0.56" filter="url(#b18)"/>
        <rect x="-10" y="294" width="178" height="8" rx="4" fill="${glowA}" opacity="0.95" filter="url(#b4)"/>
        <rect x="28" y="316" width="132" height="4" rx="2" fill="${glowB}" opacity="0.8" filter="url(#b4)"/>
        <rect x="18" y="362" width="146" height="22" fill="${glowA}" opacity="0.22" filter="url(#b14)"/>
        <path d="M98 228 C112 228 118 242 118 260 L124 366 L86 366 L90 256 C90 240 94 228 98 228 Z" fill="#05080d" opacity="0.9" filter="url(#b2)"/>
      `;
      break;
    case 3:
      // Golden-hour architectural windowpane slats casting warm light across cool cyan room
      scene = `
        <ellipse cx="256" cy="186" rx="115" ry="120" fill="${glowA}" opacity="0.42" filter="url(#b28)"/>
        <polygon points="204,142 248,120 248,258 204,276" fill="${glowA}" opacity="0.9"/>
        <polygon points="262,112 308,90 308,236 262,254" fill="${glowB}" opacity="0.88"/>
        <polygon points="204,142 308,90 308,248 204,284" fill="${glowA}" opacity="0.28" filter="url(#b18)"/>
        <path d="M78 440 C86 330 112 276 146 254 C132 222 134 176 154 156 C174 138 200 154 202 192 C204 224 192 252 178 272 C210 296 226 356 232 440 Z" fill="#070d14" opacity="0.92" filter="url(#b4)"/>
        <path d="M180 154 C198 168 202 204 192 238 C186 254 178 264 168 274" fill="none" stroke="${glowB}" stroke-width="6" opacity="0.9" filter="url(#b4)"/>
      `;
      break;
    case 4:
      // Nocturnal glass pane reflection — split screen cool shadow vs molten amber echo
      scene = `
        <rect x="218" y="0" width="102" height="440" fill="#180d07" opacity="0.62"/>
        <ellipse cx="268" cy="204" rx="84" ry="128" fill="${glowA}" opacity="0.72" filter="url(#b22)"/>
        <ellipse cx="264" cy="192" rx="46" ry="74" fill="${glowB}" opacity="0.56" filter="url(#b14)"/>
        <line x1="218" y1="0" x2="218" y2="440" stroke="${glowB}" stroke-width="1.5" opacity="0.52"/>
        <line x1="226" y1="0" x2="226" y2="440" stroke="${glowA}" stroke-width="1" opacity="0.28"/>
        <path d="M12 440 L30 264 C22 216 32 152 72 132 C110 114 144 146 146 190 C148 222 138 248 128 268 L162 440 Z" fill="#060709" opacity="0.94" filter="url(#b4)"/>
        <path d="M122 140 C144 160 150 202 136 244 C128 266 134 294 152 368" fill="none" stroke="${glowB}" stroke-width="4" opacity="0.92" filter="url(#b2)"/>
        <circle cx="176" cy="296" r="14" fill="${glowA}" opacity="0.62" filter="url(#b10)"/>
      `;
      break;
    case 5:
      // Editorial long-exposure gallery corridor — luminous warm projection & kinetic shadow drift
      scene = `
        <ellipse cx="212" cy="184" rx="124" ry="96" fill="${glowA}" opacity="0.68" filter="url(#b22)"/>
        <rect x="134" y="102" width="156" height="156" fill="${glowB}" opacity="0.62" filter="url(#b14)"/>
        <rect x="0" y="294" width="320" height="146" fill="#0b101b" opacity="0.72"/>
        <rect x="0" y="292" width="320" height="4" fill="${glowB}" opacity="0.26" filter="url(#b4)"/>
        <ellipse cx="184" cy="348" rx="115" ry="26" fill="${glowA}" opacity="0.26" filter="url(#b14)"/>
        <path d="M98 182 C110 182 118 194 114 210 C112 220 104 226 96 224 C88 222 84 210 88 196 C90 188 94 182 98 182 Z" fill="#07090f" filter="url(#b2)"/>
        <path d="M94 226 C114 234 128 278 158 332 C176 364 196 378 212 390 L64 394 C54 342 68 278 84 236 Z" fill="#07090f" opacity="0.86" filter="url(#b6)"/>
        <path d="M112 246 C144 274 176 318 228 364 L148 386 Z" fill="#07090f" opacity="0.34" filter="url(#b14)"/>
      `;
      break;
    case 6:
      // Iridescent specular chrome folds — sculptural metallic studio light study
      scene = `
        <ellipse cx="164" cy="206" rx="132" ry="164" fill="${glowA}" opacity="0.32" filter="url(#b28)"/>
        <path d="M44 440 C58 326 88 262 128 232 C112 184 126 122 172 106 C220 90 256 138 248 206 C244 238 232 258 222 272 C264 298 286 362 292 440 Z" fill="#10131a" opacity="0.96"/>
        <path d="M138 148 C166 116 208 118 226 154 C204 172 182 184 162 204 C144 220 132 242 126 264 C118 224 120 176 138 148 Z" fill="${glowB}" opacity="0.72" filter="url(#b6)"/>
        <path d="M158 278 C196 266 238 294 258 352 C220 368 182 350 154 316 Z" fill="${glowB}" opacity="0.62" filter="url(#b6)"/>
        <path d="M84 328 C118 304 164 318 188 370 C148 394 102 382 78 352 Z" fill="${glowA}" opacity="0.58" filter="url(#b6)"/>
        <path d="M148 134 C178 138 206 154 222 172" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.78" filter="url(#b2)"/>
        <path d="M114 298 C154 312 198 334 236 356" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.64" filter="url(#b2)"/>
        <path d="M96 368 C144 378 194 396 248 410" fill="none" stroke="${accentC}" stroke-width="2.5" opacity="0.48" filter="url(#b4)"/>
      `;
      break;
    default:
      // Kinetic whip-pan motion streaks — horizontal golden & cyan light smears
      scene = `
        <ellipse cx="176" cy="210" rx="164" ry="88" fill="${glowA}" opacity="0.68" filter="url(#b26)"/>
        <path d="M-20 144 Q160 112 340 162 L340 198 Q160 156 -20 182 Z" fill="${glowB}" opacity="0.58" filter="url(#b12)"/>
        <path d="M-20 226 Q160 198 340 246 L340 282 Q160 238 -20 264 Z" fill="${glowA}" opacity="0.62" filter="url(#b14)"/>
        <path d="M-20 314 Q160 290 340 328 L340 346 Q160 314 -20 336 Z" fill="${accentC}" opacity="0.44" filter="url(#b12)"/>
        <path d="M94 440 C102 346 126 286 160 266 C142 232 144 178 168 152 C192 126 230 138 242 178 C252 212 238 254 218 280 C252 304 270 362 276 440 Z" fill="#070a0f" opacity="0.82" filter="url(#b8)"/>
        <path d="M214 156 C244 182 252 228 228 272" fill="none" stroke="${glowB}" stroke-width="7" opacity="0.92" filter="url(#b4)"/>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 440" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="52%" stop-color="${skyMid}"/>
        <stop offset="100%" stop-color="${skyBot}"/>
      </linearGradient>
      <radialGradient id="vig" cx="50%" cy="46%" r="74%">
        <stop offset="52%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.64"/>
      </radialGradient>
      <filter id="b2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2"/></filter>
      <filter id="b4" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4.5"/></filter>
      <filter id="b6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="b8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
      <filter id="b10" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
      <filter id="b12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="15"/></filter>
      <filter id="b14" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="b18" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>
      <filter id="b22" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
      <filter id="b26" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="34"/></filter>
      <filter id="b28" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="38"/></filter>
    </defs>
    <rect width="320" height="440" fill="url(#bg)"/>
    ${scene}
    <rect width="320" height="440" fill="url(#vig)"/>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_FRAMES: Array<{
  title: string;
  subtitle: string;
  camera: string;
  location: string;
  accent: string;
  art: ArtSpec;
}> = [
  {
    title: "AFTERGLOW",
    subtitle: "Neon sodium-vapor portrait framed against deep cyan glass.",
    camera: "35MM F/1.4 · ISO 1600",
    location: "SHIBUYA, TOKYO",
    accent: "#ff6b35",
    art: { skyTop: "#081c24", skyMid: "#112f38", skyBot: "#090b10", glowA: "#ff4d1a", glowB: "#ffbe76", accentC: "#22d3ee", composition: 0 },
  },
  {
    title: "UNDERPASS",
    subtitle: "Harsh fluorescent slit cutting across concrete stillness.",
    camera: "50MM F/2.0 · ISO 800",
    location: "KOWLOON, HK",
    accent: "#e2d6c5",
    art: { skyTop: "#0b1012", skyMid: "#1a201d", skyBot: "#0b0907", glowA: "#e8d2b0", glowB: "#ffffff", accentC: "#94a3b8", composition: 1 },
  },
  {
    title: "PRISM",
    subtitle: "Refracted afternoon caustic drifting across monochrome linen.",
    camera: "85MM F/1.8 · ISO 400",
    location: "MILAN, IT",
    accent: "#f2b880",
    art: { skyTop: "#1f1712", skyMid: "#3b2c20", skyBot: "#140e0a", glowA: "#e09f5a", glowB: "#ffe2bd", accentC: "#93c5fd", composition: 7 },
  },
  {
    title: "GASLIGHT",
    subtitle: "Midnight service canopy cutting cobalt rain with red trails.",
    camera: "28MM F/1.4 · ISO 3200",
    location: "OSAKA, JP",
    accent: "#ff2a2a",
    art: { skyTop: "#040d18", skyMid: "#071d2c", skyBot: "#04070d", glowA: "#ff2e2e", glowB: "#4cc9f0", accentC: "#f97316", composition: 2 },
  },
  {
    title: "DOUBLE EXPOSURE",
    subtitle: "Overlapping shallow-focus silhouettes steeped in tungsten amber.",
    camera: "50MM F/1.2 · ISO 1250",
    location: "PARIS, FR",
    accent: "#d97736",
    art: { skyTop: "#101816", skyMid: "#1f241c", skyBot: "#090a08", glowA: "#d96b27", glowB: "#f6d6ad", accentC: "#2dd4bf", composition: 0 },
  },
  {
    title: "SUNSLIT",
    subtitle: "Late-afternoon window bars illuminating a calm studio shadow.",
    camera: "40MM F/2.0 · ISO 640",
    location: "SEOUL, KR",
    accent: "#ff9233",
    art: { skyTop: "#0a212e", skyMid: "#123447", skyBot: "#08121a", glowA: "#ff7b1c", glowB: "#ffd180", accentC: "#38bdf8", composition: 3 },
  },
  {
    title: "WINDOWLINE",
    subtitle: "Warm tram-glass reflection doubling a nocturnal silhouette.",
    camera: "50MM F/1.4 · ISO 2000",
    location: "BERLIN, DE",
    accent: "#ff8c24",
    art: { skyTop: "#0d1318", skyMid: "#1e1a18", skyBot: "#090809", glowA: "#ff6d14", glowB: "#ffc86b", accentC: "#fb7185", composition: 4 },
  },
  {
    title: "DRIFT",
    subtitle: "Long-shutter stride crossing a luminous ochre projection.",
    camera: "35MM · 1/8S · ISO 400",
    location: "LONDON, UK",
    accent: "#88c0d0",
    art: { skyTop: "#1c3b4c", skyMid: "#4d788a", skyBot: "#24273a", glowA: "#f5b041", glowB: "#fff0c4", accentC: "#7dd3fc", composition: 5 },
  },
  {
    title: "CHROME",
    subtitle: "Specular liquid-silver creases sculpted under single strobe.",
    camera: "85MM F/2.8 · ISO 200",
    location: "ANTWERP, BE",
    accent: "#cbd5e1",
    art: { skyTop: "#12151f", skyMid: "#1d2230", skyBot: "#0c0e14", glowA: "#94a3b8", glowB: "#f8fafc", accentC: "#60a5fa", composition: 6 },
  },
  {
    title: "BLUR MOTION",
    subtitle: "Panning whip-frame stretching amber hair light into ribbons.",
    camera: "35MM · 1/15S · ISO 800",
    location: "NEW YORK, US",
    accent: "#f59e0b",
    art: { skyTop: "#071822", skyMid: "#0d2836", skyBot: "#070c12", glowA: "#f59e0b", glowB: "#fde68a", accentC: "#38bdf8", composition: 7 },
  },
  {
    title: "FLUORESCENT",
    subtitle: "Overhead tube glare colliding with warm orange kinetic streaks.",
    camera: "28MM F/1.8 · ISO 1600",
    location: "TAIPEI, TW",
    accent: "#fb923c",
    art: { skyTop: "#141010", skyMid: "#291a12", skyBot: "#0b0908", glowA: "#fb923c", glowB: "#e0f7fa", accentC: "#f43f5e", composition: 2 },
  },
  {
    title: "BACKLIGHT",
    subtitle: "Rain-streaked cyan storefront halo behind a hooded figure.",
    camera: "50MM F/1.4 · ISO 2500",
    location: "SHANGHAI, CN",
    accent: "#38bdf8",
    art: { skyTop: "#061b26", skyMid: "#0e3e52", skyBot: "#050d14", glowA: "#ff6b1a", glowB: "#7dd3fc", accentC: "#38bdf8", composition: 4 },
  },
  {
    title: "RUNNER",
    subtitle: "Saffron windbreaker cutting through twilight avenue motion blur.",
    camera: "35MM · 1/30S · ISO 1250",
    location: "CHICAGO, US",
    accent: "#f97316",
    art: { skyTop: "#0a2536", skyMid: "#103242", skyBot: "#121810", glowA: "#f97316", glowB: "#facc15", accentC: "#34d399", composition: 5 },
  },
  {
    title: "HEADLIGHT",
    subtitle: "Low beam halo skimming chrome contours at dusk.",
    camera: "50MM F/1.8 · ISO 1000",
    location: "LOS ANGELES, US",
    accent: "#fb7124",
    art: { skyTop: "#141f1e", skyMid: "#1e2a28", skyBot: "#0a0c0c", glowA: "#ff5e0e", glowB: "#ffe49e", accentC: "#38bdf8", composition: 3 },
  },
  {
    title: "VELOCITY",
    subtitle: "Anamorphic streetlight smear suspended across a calm profile.",
    camera: "40MM · 1/10S · ISO 800",
    location: "TOKYO, JP",
    accent: "#f59e0b",
    art: { skyTop: "#0a1d2a", skyMid: "#173748", skyBot: "#17110c", glowA: "#f97316", glowB: "#bae6fd", accentC: "#f472b6", composition: 7 },
  },
  {
    title: "SOLAR FLARE",
    subtitle: "Direct horizon bloom washing across a stark silhouette.",
    camera: "85MM F/2.0 · ISO 200",
    location: "LISBON, PT",
    accent: "#ff8a4c",
    art: { skyTop: "#284152", skyMid: "#627382", skyBot: "#261610", glowA: "#ff7b3b", glowB: "#fff4e6", accentC: "#fb923c", composition: 0 },
  },
];

export const GALLERY_FRAMES: GalleryFrame[] = RAW_FRAMES.map((item, idx) => ({
  id: idx,
  indexLabel: String(idx).padStart(2, "0"),
  title: item.title,
  subtitle: item.subtitle,
  camera: item.camera,
  location: item.location,
  accent: item.accent,
  image: createCinematicPosterSvg(item.art),
}));
