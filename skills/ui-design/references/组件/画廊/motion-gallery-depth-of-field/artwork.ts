export interface StudioArtwork {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  material: string;
  src: string;
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svg.replace(/\s+/g, " ").trim(),
  )}`;
}

/**
 * Generates dark chiaroscuro studio still-life artwork matching the visual mood
 * of a luxury dark-room photography gallery: cool cyan key light, warm amber
 * rim bounce, architectural plinths, and crisp anamorphic specular glints.
 */
function makeStudioCard(opts: {
  id: string;
  coolX: number;
  coolY: number;
  coolColor: string;
  warmX: number;
  warmY: number;
  warmColor: string;
  plinth: string;
  subject: string;
  flare?: { x: number; y: number; scale?: number; color?: string };
  flare2?: { x: number; y: number; scale?: number; color?: string };
}): string {
  const {
    id,
    coolX,
    coolY,
    coolColor,
    warmX,
    warmY,
    warmColor,
    plinth,
    subject,
    flare,
    flare2,
  } = opts;

  const renderFlare = (
    f: { x: number; y: number; scale?: number; color?: string },
    key: string,
  ) => {
    const s = f.scale ?? 1;
    const c = f.color ?? "#ffffff";
    return `
      <g transform="translate(${f.x} ${f.y}) scale(${s})" opacity="0.95">
        <circle r="24" fill="url(#fl-${id}-${key})" opacity="0.72"/>
        <ellipse rx="46" ry="2.2" transform="rotate(-18)" fill="${c}" opacity="0.88" filter="url(#soft-${id})"/>
        <ellipse rx="2.0" ry="30" transform="rotate(-18)" fill="${c}" opacity="0.82" filter="url(#soft-${id})"/>
        <ellipse rx="22" ry="1.2" transform="rotate(28)" fill="${c}" opacity="0.55"/>
        <circle r="4.2" fill="#ffffff"/>
      </g>
    `;
  };

  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 490" width="360" height="490">
      <defs>
        <linearGradient id="bg-${id}" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stop-color="#0a1116"/>
          <stop offset="52%" stop-color="#0c0d10"/>
          <stop offset="100%" stop-color="#140c08"/>
        </linearGradient>
        <radialGradient id="cool-${id}" cx="${coolX}%" cy="${coolY}%" r="64%">
          <stop offset="0%" stop-color="${coolColor}" stop-opacity="0.88"/>
          <stop offset="38%" stop-color="${coolColor}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${coolColor}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="warm-${id}" cx="${warmX}%" cy="${warmY}%" r="62%">
          <stop offset="0%" stop-color="${warmColor}" stop-opacity="0.95"/>
          <stop offset="44%" stop-color="${warmColor}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${warmColor}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fl-${id}-a" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
          <stop offset="35%" stop-color="#e0f2fe" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fl-${id}-b" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff7ed" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="#fdba74" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="plinth-top-${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a3842" stop-opacity="0.72"/>
          <stop offset="55%" stop-color="#1a1c20" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="${warmColor}" stop-opacity="0.52"/>
        </linearGradient>
        <linearGradient id="plinth-side-${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#11171c"/>
          <stop offset="65%" stop-color="#0b0c10"/>
          <stop offset="100%" stop-color="#1c110a"/>
        </linearGradient>
        <linearGradient id="metal-${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#cbd5e1"/>
          <stop offset="28%" stop-color="#334155"/>
          <stop offset="52%" stop-color="#1e293b"/>
          <stop offset="76%" stop-color="${warmColor}"/>
          <stop offset="100%" stop-color="#7c2d12"/>
        </linearGradient>
        <filter id="soft-${id}" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.5"/>
        </filter>
        <filter id="glow-${id}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12"/>
        </filter>
        <filter id="heavy-${id}" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="24"/>
        </filter>
      </defs>
      <rect width="360" height="490" fill="url(#bg-${id})"/>
      <rect width="360" height="490" fill="url(#cool-${id})"/>
      <rect width="360" height="490" fill="url(#warm-${id})"/>
      ${plinth}
      ${subject}
      ${flare ? renderFlare(flare, "a") : ""}
      ${flare2 ? renderFlare(flare2, "b") : ""}
      <rect width="360" height="490" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>
    </svg>
  `);
}

export const STUDIO_ARTWORKS: StudioArtwork[] = [
  {
    id: "gold-torus",
    code: "01",
    title: "Braided Torus",
    subtitle: "Polished brass chain on warm studio plinth",
    material: "18k Brushed Brass",
    src: makeStudioCard({
      id: "torus",
      coolX: 16,
      coolY: 22,
      coolColor: "#7dd3fc",
      warmX: 82,
      warmY: 84,
      warmColor: "#ea580c",
      plinth: `
        <polygon points="0,310 228,236 360,295 360,490 0,490" fill="url(#plinth-top-torus)"/>
        <polygon points="0,310 228,390 228,490 0,490" fill="#0d0c0b" opacity="0.88"/>
        <ellipse cx="185" cy="276" rx="112" ry="48" fill="#090706" opacity="0.65" filter="url(#glow-torus)"/>
      `,
      subject: `
        <g transform="translate(180 238)">
          <ellipse rx="108" ry="50" fill="none" stroke="#3b2612" stroke-width="24"/>
          <ellipse rx="108" ry="50" fill="none" stroke="url(#metal-torus)" stroke-width="18" stroke-dasharray="14 6"/>
          <ellipse rx="108" ry="50" fill="none" stroke="#fde68a" stroke-width="4" stroke-dasharray="6 14" opacity="0.92"/>
          <ellipse rx="99" ry="44" fill="none" stroke="#fffbeb" stroke-width="2" stroke-dasharray="4 18" opacity="0.72"/>
        </g>
      `,
      flare: { x: 132, y: 196, scale: 1.15 },
      flare2: { x: 242, y: 274, scale: 0.65, color: "#fef3c7" },
    }),
  },
  {
    id: "titanium-flask",
    code: "02",
    title: "Monolith Flask",
    subtitle: "Anodized steel vessel catching amber rim light",
    material: "Brushed Titanium",
    src: makeStudioCard({
      id: "flask",
      coolX: 12,
      coolY: 22,
      coolColor: "#bae6fd",
      warmX: 88,
      warmY: 66,
      warmColor: "#f97316",
      plinth: `
        <rect x="0" y="388" width="360" height="102" fill="#0b151a"/>
        <rect x="0" y="386" width="360" height="4" fill="#38bdf8" opacity="0.24"/>
      `,
      subject: `
        <rect x="160" y="156" width="40" height="24" rx="6" fill="#1e293b"/>
        <rect x="166" y="148" width="28" height="12" rx="4" fill="#64748b"/>
        <rect x="98" y="182" width="164" height="206" rx="14" fill="url(#metal-flask)"/>
        <rect x="108" y="190" width="26" height="190" rx="6" fill="#0f172a" opacity="0.55"/>
        <rect x="148" y="192" width="94" height="186" rx="8" fill="#fb923c" opacity="0.52" filter="url(#glow-flask)"/>
        <rect x="102" y="184" width="6" height="202" rx="3" fill="#e0f2fe" opacity="0.62"/>
      `,
      flare: { x: 254, y: 204, scale: 0.7, color: "#fed7aa" },
    }),
  },
  {
    id: "ember-hand",
    code: "03",
    title: "Solar Gesture",
    subtitle: "Subsurface crimson sculpture in darkroom beam",
    material: "Translucent Resin",
    src: makeStudioCard({
      id: "hand",
      coolX: 82,
      coolY: 92,
      coolColor: "#38bdf8",
      warmX: 50,
      warmY: 50,
      warmColor: "#ea580c",
      plinth: `
        <rect x="0" y="405" width="360" height="85" fill="#0d171c"/>
        <line x1="0" y1="405" x2="360" y2="405" stroke="#67e8f9" stroke-opacity="0.18" stroke-width="2"/>
      `,
      subject: `
        <ellipse cx="184" cy="242" rx="82" ry="132" fill="#dc2626" opacity="0.34" filter="url(#heavy-hand)"/>
        <g fill="url(#warm-hand)" stroke="#fdba74" stroke-opacity="0.55" stroke-width="1.5">
          <path d="M148,408 C144,352 138,318 134,274 C131,246 112,216 105,192 C102,180 112,174 120,186 L142,226 L136,142 C135,126 150,124 154,140 L165,212 L168,118 C169,102 185,102 186,118 L187,208 L199,124 C202,109 217,112 214,128 L204,218 L226,154 C231,141 244,147 239,162 L214,262 C210,308 216,356 220,408 Z" fill="#f97316"/>
        </g>
        <path d="M158,395 C156,340 156,280 166,238 C176,204 196,216 196,265 C196,310 198,355 202,395 Z" fill="#fef08a" opacity="0.45" filter="url(#glow-hand)"/>
      `,
      flare: { x: 184, y: 244, scale: 0.85, color: "#ffedd5" },
    }),
  },
  {
    id: "membrane-tote",
    code: "04",
    title: "Vinyl Membrane",
    subtitle: "Frosted translucent tote pierced by studio beam",
    material: "Clear Polycarbonate",
    src: makeStudioCard({
      id: "tote",
      coolX: 20,
      coolY: 18,
      coolColor: "#cbd5e1",
      warmX: 78,
      warmY: 66,
      warmColor: "#f97316",
      plinth: `
        <polygon points="0,378 360,342 360,490 0,490" fill="#17110d"/>
        <polygon points="0,378 360,342 360,354 0,390" fill="#fb923c" opacity="0.28"/>
      `,
      subject: `
        <path d="M132,190 C132,74 152,60 176,60 C200,60 218,74 218,190" fill="none" stroke="#1e293b" stroke-width="18"/>
        <path d="M148,194 C148,88 164,74 184,74 C204,74 222,88 222,194" fill="none" stroke="#0f172a" stroke-width="14"/>
        <polygon points="82,188 278,188 266,380 96,380" fill="#e2e8f0" opacity="0.26" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
        <polygon points="102,194 176,202 152,374 96,374" fill="#ffffff" opacity="0.22"/>
        <polygon points="196,192 264,196 254,376 184,370" fill="#fed7aa" opacity="0.3"/>
        <rect x="24" y="218" width="320" height="58" transform="rotate(-11 180 250)" fill="#ffffff" opacity="0.58" filter="url(#glow-tote)"/>
      `,
      flare: { x: 222, y: 248, scale: 1.3 },
    }),
  },
  {
    id: "chrome-visor",
    code: "05",
    title: "Aerodynamic Shield",
    subtitle: "Mirrored wraparound visor hovering in cool fog",
    material: "Mirror Polycarbonate",
    src: makeStudioCard({
      id: "visor",
      coolX: 24,
      coolY: 28,
      coolColor: "#7dd3fc",
      warmX: 74,
      warmY: 64,
      warmColor: "#ea580c",
      plinth: `
        <polygon points="0,374 360,398 360,490 0,490" fill="#172027"/>
        <ellipse cx="180" cy="402" rx="92" ry="18" fill="#06080a" opacity="0.72" filter="url(#glow-visor)"/>
      `,
      subject: `
        <path d="M72,228 C92,182 158,176 238,196 C276,205 294,228 286,248 C264,254 220,248 182,256 C138,266 96,266 72,248 Z" fill="url(#metal-visor)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
        <path d="M88,224 C118,196 168,194 214,208 C176,218 134,226 88,236 Z" fill="#e0f2fe" opacity="0.75" filter="url(#soft-visor)"/>
        <path d="M180,224 C216,216 254,220 274,236 C246,242 212,238 180,240 Z" fill="#fb923c" opacity="0.62" filter="url(#soft-visor)"/>
      `,
      flare: { x: 146, y: 204, scale: 0.9 },
    }),
  },
  {
    id: "foil-cap",
    code: "06",
    title: "Crinkled Foil Cap",
    subtitle: "Reflective metallic textile with crisp studio star",
    material: "Laminated Mylar",
    src: makeStudioCard({
      id: "cap",
      coolX: 24,
      coolY: 26,
      coolColor: "#94a3b8",
      warmX: 70,
      warmY: 50,
      warmColor: "#f97316",
      plinth: `
        <polygon points="0,350 245,302 360,362 360,490 0,490" fill="#2c3339"/>
        <polygon points="0,350 245,302 360,362 210,432" fill="#475569" opacity="0.4"/>
      `,
      subject: `
        <path d="M88,286 C96,214 148,186 206,198 C248,208 274,244 274,294 L302,326 C264,344 212,344 166,326 L88,308 Z" fill="url(#metal-cap)"/>
        <polygon points="118,246 168,204 202,248 152,292" fill="#f8fafc" opacity="0.58"/>
        <polygon points="184,216 244,236 226,288 174,270" fill="#fb923c" opacity="0.52"/>
        <polygon points="104,284 164,274 190,318 112,312" fill="#0f172a" opacity="0.62"/>
      `,
      flare: { x: 122, y: 208, scale: 1.15 },
    }),
  },
  {
    id: "halo-ring",
    code: "07",
    title: "Eclipse Band",
    subtitle: "Standing tungsten band with molten interior glow",
    material: "Machined Tungsten",
    src: makeStudioCard({
      id: "ring",
      coolX: 78,
      coolY: 82,
      coolColor: "#cbd5e1",
      warmX: 52,
      warmY: 48,
      warmColor: "#ea580c",
      plinth: `
        <polygon points="0,334 360,292 360,490 0,490" fill="#272420"/>
        <ellipse cx="192" cy="364" rx="88" ry="26" fill="#090807" opacity="0.72" filter="url(#glow-ring)"/>
      `,
      subject: `
        <g transform="translate(182 246) rotate(-14)">
          <ellipse rx="56" ry="88" fill="none" stroke="#18181b" stroke-width="26"/>
          <ellipse rx="56" ry="88" fill="none" stroke="#94a3b8" stroke-width="18"/>
          <ellipse rx="46" ry="78" fill="none" stroke="#fb923c" stroke-width="9" filter="url(#soft-ring)"/>
          <ellipse rx="45" ry="77" fill="none" stroke="#fff7ed" stroke-width="2.5"/>
        </g>
      `,
      flare: { x: 146, y: 204, scale: 0.72, color: "#fed7aa" },
    }),
  },
  {
    id: "optical-lens",
    code: "08",
    title: "Smoked Cylinder",
    subtitle: "Dark borosilicate lens resting on lit block",
    material: "Smoked Borosilicate",
    src: makeStudioCard({
      id: "lens",
      coolX: 48,
      coolY: 44,
      coolColor: "#e2e8f0",
      warmX: 68,
      warmY: 74,
      warmColor: "#d97706",
      plinth: `
        <polygon points="0,342 204,296 360,344 360,490 0,490" fill="#221b14"/>
        <polygon points="0,342 204,404 204,490 0,490" fill="#0f0d0a"/>
      `,
      subject: `
        <g transform="translate(180 264)">
          <rect x="-72" y="-56" width="144" height="112" rx="48" fill="#0c0f12" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
          <ellipse cx="-48" cy="0" rx="34" ry="54" fill="#182026" stroke="#cbd5e1" stroke-width="2.5" opacity="0.88"/>
          <ellipse cx="-48" cy="0" rx="22" ry="38" fill="#07090b"/>
          <ellipse cx="48" cy="0" rx="32" ry="52" fill="#e2e8f0" opacity="0.35"/>
          <path d="M-24,-46 L42,-46" stroke="#f8fafc" stroke-width="3" opacity="0.55" filter="url(#soft-lens)"/>
          <path d="M-24,42 L42,42" stroke="#fb923c" stroke-width="4" opacity="0.65" filter="url(#soft-lens)"/>
        </g>
      `,
      flare: { x: 220, y: 240, scale: 0.65 },
    }),
  },
  {
    id: "sculpted-clog",
    code: "09",
    title: "Monoblock Form",
    subtitle: "Matte alabaster ergonomic shell on dark pedestal",
    material: "Cast Polymer",
    src: makeStudioCard({
      id: "clog",
      coolX: 28,
      coolY: 22,
      coolColor: "#cbd5e1",
      warmX: 76,
      warmY: 76,
      warmColor: "#b45309",
      plinth: `
        <polygon points="0,348 360,322 360,490 0,490" fill="#1c1813"/>
        <rect x="0" y="346" width="360" height="4" fill="#fde68a" opacity="0.22"/>
      `,
      subject: `
        <path d="M62,312 C62,280 108,268 156,232 C194,204 240,192 274,218 C294,234 298,274 294,316 C254,324 218,304 190,326 C148,332 96,330 62,312 Z" fill="#e7e5e4"/>
        <path d="M160,236 C198,214 238,210 264,230 C248,258 214,264 176,258 Z" fill="#292524" opacity="0.65"/>
        <path d="M74,306 C118,286 154,274 202,282 C238,288 268,302 288,312 L286,326 C244,332 184,334 74,318 Z" fill="#a8a29e" opacity="0.55"/>
      `,
      flare: { x: 186, y: 224, scale: 0.55, color: "#fef3c7" },
    }),
  },
  {
    id: "quilted-mitten",
    code: "10",
    title: "Quilted Chrome",
    subtitle: "Padded metallic sculpture with amber side rim",
    material: "Quilted Silver Nylon",
    src: makeStudioCard({
      id: "mitten",
      coolX: 34,
      coolY: 24,
      coolColor: "#e2e8f0",
      warmX: 84,
      warmY: 58,
      warmColor: "#f97316",
      plinth: `
        <rect x="78" y="388" width="204" height="102" fill="#26221e"/>
        <rect x="78" y="388" width="204" height="6" fill="#fed7aa" opacity="0.35"/>
      `,
      subject: `
        <path d="M116,388 L112,296 L84,254 C74,236 92,216 112,230 L128,244 L132,144 C134,88 232,88 236,144 L240,388 Z" fill="url(#metal-mitten)"/>
        <g stroke="rgba(15,23,42,0.52)" stroke-width="3" fill="none">
          <line x1="128" y1="168" x2="236" y2="168"/>
          <line x1="124" y1="224" x2="238" y2="224"/>
          <line x1="120" y1="280" x2="240" y2="280"/>
          <line x1="120" y1="336" x2="240" y2="336"/>
          <line x1="162" y1="106" x2="162" y2="386"/>
          <line x1="202" y1="106" x2="202" y2="386"/>
        </g>
        <path d="M226,138 C236,192 238,284 236,386" stroke="#fb923c" stroke-width="8" fill="none" filter="url(#soft-mitten)"/>
      `,
      flare: { x: 162, y: 158, scale: 0.95 },
    }),
  },
  {
    id: "obsidian-belt",
    code: "11",
    title: "Laser Buckle",
    subtitle: "Coiled black leather crossed by diagonal slit beam",
    material: "Saddle Leather & Steel",
    src: makeStudioCard({
      id: "belt",
      coolX: 14,
      coolY: 16,
      coolColor: "#cbd5e1",
      warmX: 94,
      warmY: 42,
      warmColor: "#f97316",
      plinth: `
        <rect x="64" y="294" width="232" height="196" fill="#0d0f12"/>
        <rect x="292" y="0" width="8" height="490" fill="#fb923c" opacity="0.72" filter="url(#soft-belt)"/>
      `,
      subject: `
        <line x1="-10" y1="44" x2="176" y2="238" stroke="#e2e8f0" stroke-width="18" opacity="0.58" filter="url(#glow-belt)"/>
        <ellipse cx="180" cy="242" rx="72" ry="34" fill="#18181b" stroke="#3f3f46" stroke-width="18"/>
        <ellipse cx="180" cy="264" rx="74" ry="34" fill="#111113" stroke="#27272a" stroke-width="16"/>
        <rect x="164" y="246" width="38" height="48" rx="6" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
        <rect x="174" y="256" width="18" height="28" rx="3" fill="#09090b"/>
      `,
      flare: { x: 170, y: 252, scale: 0.7 },
    }),
  },
  {
    id: "chrome-heel",
    code: "12",
    title: "Specular Column",
    subtitle: "Architectural chrome shaft against obsidian silhouette",
    material: "Polished Steel",
    src: makeStudioCard({
      id: "heel",
      coolX: 26,
      coolY: 44,
      coolColor: "#94a3b8",
      warmX: 74,
      warmY: 74,
      warmColor: "#c2410c",
      plinth: `
        <rect x="0" y="406" width="360" height="84" fill="#0b0d10"/>
      `,
      subject: `
        <path d="M98,74 L224,74 L244,242 L314,376 L314,406 L196,406 L166,262 L114,262 Z" fill="#101216"/>
        <polygon points="116,258 158,258 148,406 126,406" fill="url(#metal-heel)"/>
        <rect x="131" y="262" width="8" height="142" fill="#f8fafc" opacity="0.88" filter="url(#soft-heel)"/>
        <path d="M108,82 L134,254" stroke="#94a3b8" stroke-width="3" opacity="0.45"/>
      `,
      flare: { x: 136, y: 278, scale: 0.75 },
    }),
  },
  {
    id: "liquid-clutch",
    code: "13",
    title: "Mercury Clutch",
    subtitle: "Liquid chrome pouch reflecting tungsten streak",
    material: "Electroplated Alloy",
    src: makeStudioCard({
      id: "clutch",
      coolX: 28,
      coolY: 32,
      coolColor: "#7dd3fc",
      warmX: 78,
      warmY: 54,
      warmColor: "#f97316",
      plinth: `
        <polygon points="0,338 360,338 360,490 0,490" fill="#121c22"/>
        <ellipse cx="180" cy="348" rx="116" ry="22" fill="#05080a" opacity="0.72" filter="url(#glow-clutch)"/>
      `,
      subject: `
        <path d="M68,286 C72,210 112,186 180,186 C248,186 288,210 292,286 C294,322 266,340 180,340 C94,340 66,322 68,286 Z" fill="url(#metal-clutch)"/>
        <path d="M92,236 C136,214 218,214 268,242" stroke="#f8fafc" stroke-width="8" fill="none" opacity="0.65" filter="url(#soft-clutch)"/>
        <path d="M126,286 C174,270 232,276 276,298" stroke="#fb923c" stroke-width="12" fill="none" opacity="0.72" filter="url(#glow-clutch)"/>
        <rect x="148" y="168" width="64" height="22" rx="11" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      `,
      flare: { x: 122, y: 230, scale: 1.05 },
    }),
  },
  {
    id: "amber-prism",
    code: "14",
    title: "Caustic Flacon",
    subtitle: "Thick-walled amber crystal dispersing cyan key light",
    material: "Optical Crystal",
    src: makeStudioCard({
      id: "prism",
      coolX: 18,
      coolY: 20,
      coolColor: "#38bdf8",
      warmX: 78,
      warmY: 78,
      warmColor: "#f59e0b",
      plinth: `
        <polygon points="0,368 360,338 360,490 0,490" fill="#18120e"/>
        <ellipse cx="186" cy="382" rx="98" ry="20" fill="#fb923c" opacity="0.28" filter="url(#glow-prism)"/>
      `,
      subject: `
        <rect x="152" y="128" width="56" height="42" rx="6" fill="#0f172a" stroke="rgba(255,255,255,0.22)"/>
        <polygon points="116,174 244,174 262,366 98,366" fill="#1e1b18" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
        <polygon points="128,196 232,196 244,352 116,352" fill="#d97706" opacity="0.52"/>
        <polygon points="128,196 168,196 154,352 116,352" fill="#7dd3fc" opacity="0.34"/>
        <polygon points="196,214 232,214 240,348 202,348" fill="#fef08a" opacity="0.36" filter="url(#soft-prism)"/>
      `,
      flare: { x: 130, y: 184, scale: 0.85 },
      flare2: { x: 236, y: 332, scale: 0.6, color: "#fde68a" },
    }),
  },
];
