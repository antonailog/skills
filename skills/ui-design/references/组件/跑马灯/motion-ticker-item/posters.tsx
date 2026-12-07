export interface ArcadePoster {
  id: string;
  title: string;
  genre: string;
  svgUri: string;
}

function toUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Original retro 16-bit cartridge box-art illustrations (offline inline SVG)
export const ARCADE_POSTERS: ArcadePoster[] = [
  {
    id: "streets-fury",
    title: "STREETS OF FURY II",
    genre: "16-BIT BRAWLER",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <defs>
        <linearGradient id="md1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="55%" stop-color="#4338ca"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
      </defs>
      <rect width="220" height="316" fill="url(#md1)"/>
      <rect x="0" y="0" width="220" height="22" fill="#09090b"/>
      <text x="110" y="15" text-anchor="middle" fill="#a5b4fc" font-family="system-ui,sans-serif" font-size="10" font-weight="900" letter-spacing="3">MEGA 16-BIT</text>
      <rect x="14" y="34" width="38" height="170" fill="#1e293b" opacity="0.7"/>
      <rect x="166" y="48" width="40" height="156" fill="#0f172a" opacity="0.75"/>
      <circle cx="110" cy="116" r="64" fill="#f97316" opacity="0.22"/>
      <path d="M46 218 L74 96 L112 128 L148 84 L182 218 Z" fill="#f59e0b" opacity="0.88"/>
      <circle cx="80" cy="84" r="18" fill="#fed7aa"/>
      <circle cx="144" cy="76" r="16" fill="#fdba74"/>
      <path d="M56 174 L164 148 L174 188 L46 206 Z" fill="#dc2626"/>
      <text x="110" y="236" text-anchor="middle" fill="#ef4444" stroke="#ffffff" stroke-width="1.8" font-family="Impact,system-ui,sans-serif" font-size="28" font-style="italic" font-weight="900">STREETS</text>
      <text x="110" y="264" text-anchor="middle" fill="#facc15" font-family="Impact,system-ui,sans-serif" font-size="24" font-style="italic" font-weight="900">OF FURY II</text>
      <rect x="0" y="290" width="220" height="26" fill="#09090b"/>
      <text x="14" y="307" fill="#cbd5e1" font-family="monospace" font-size="8" font-weight="700">16-BIT CARTRIDGE</text>
      <text x="206" y="307" text-anchor="end" fill="#38bdf8" font-family="system-ui,sans-serif" font-size="10" font-weight="900">MEGA</text>
    </svg>`),
  },
  {
    id: "sonic-pulse",
    title: "PULSE 3",
    genre: "HIGH SPEED",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <rect width="220" height="316" fill="#ffffff"/>
      <g stroke="#18181b" stroke-width="1.5" opacity="0.18">
        <line x1="0" y1="40" x2="220" y2="40"/><line x1="0" y1="80" x2="220" y2="80"/><line x1="0" y1="120" x2="220" y2="120"/><line x1="0" y1="160" x2="220" y2="160"/>
        <line x1="55" y1="0" x2="55" y2="316"/><line x1="110" y1="0" x2="110" y2="316"/><line x1="165" y1="0" x2="165" y2="316"/>
      </g>
      <polygon points="0,68 220,30 220,124 0,158" fill="#111827"/>
      <text x="108" y="102" text-anchor="middle" fill="#ffffff" font-family="Impact,system-ui,sans-serif" font-size="38" font-style="italic" font-weight="900">PULSE 3</text>
      <text x="108" y="122" text-anchor="middle" fill="#facc15" font-family="system-ui,sans-serif" font-size="10" font-weight="900" letter-spacing="2.5">THE SPEEDSTER</text>
      <circle cx="80" cy="206" r="46" fill="#2563eb"/>
      <polygon points="44,184 22,196 48,208 26,222 54,228" fill="#1d4ed8"/>
      <circle cx="152" cy="196" r="40" fill="#dc2626"/>
      <circle cx="86" cy="200" r="14" fill="#ffffff"/>
      <circle cx="90" cy="200" r="6" fill="#09090b"/>
      <circle cx="146" cy="190" r="12" fill="#ffffff"/>
      <circle cx="144" cy="190" r="5" fill="#09090b"/>
      <path d="M52 254 L168 254 L154 282 L66 282 Z" fill="#f59e0b"/>
      <rect x="0" y="290" width="220" height="26" fill="#111827"/>
      <text x="14" y="307" fill="#e5e7eb" font-family="monospace" font-size="8" font-weight="700">TURBO TEAM</text>
      <text x="206" y="307" text-anchor="end" fill="#60a5fa" font-family="system-ui,sans-serif" font-size="10" font-weight="900">MEGA</text>
    </svg>`),
  },
  {
    id: "cyber-shinobi",
    title: "NIGHT SHINOBI II",
    genre: "SHADOW ACTION",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <defs>
        <radialGradient id="moon3" cx="55%" cy="28%" r="45%">
          <stop offset="0%" stop-color="#93c5fd"/>
          <stop offset="45%" stop-color="#1e3a8a"/>
          <stop offset="100%" stop-color="#020617"/>
        </radialGradient>
      </defs>
      <rect width="220" height="316" fill="url(#moon3)"/>
      <circle cx="122" cy="86" r="38" fill="#dbeafe" opacity="0.88"/>
      <g stroke="#0f172a" stroke-width="6" opacity="0.72">
        <line x1="20" y1="0" x2="20" y2="260"/><line x1="56" y1="0" x2="56" y2="260"/><line x1="176" y1="0" x2="176" y2="260"/><line x1="204" y1="0" x2="204" y2="260"/>
      </g>
      <path d="M56 238 L94 114 L132 126 L168 238 Z" fill="#e2e8f0"/>
      <circle cx="106" cy="116" r="20" fill="#f8fafc"/>
      <rect x="92" y="110" width="28" height="8" rx="3" fill="#0f172a"/>
      <circle cx="101" cy="114" r="2" fill="#ef4444"/>
      <circle cx="111" cy="114" r="2" fill="#ef4444"/>
      <line x1="68" y1="172" x2="174" y2="118" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
      <text x="110" y="256" text-anchor="middle" fill="#67e8f9" font-family="Georgia,serif" font-size="11" font-style="italic" font-weight="700">The Super</text>
      <text x="110" y="282" text-anchor="middle" fill="#f59e0b" stroke="#020617" stroke-width="1.5" font-family="Impact,system-ui,sans-serif" font-size="30" letter-spacing="2">SHINOBI II</text>
      <rect x="0" y="294" width="220" height="22" fill="#020617"/>
      <text x="206" y="309" text-anchor="end" fill="#60a5fa" font-family="system-ui,sans-serif" font-size="10" font-weight="900">MEGA</text>
    </svg>`),
  },
  {
    id: "neo-dash",
    title: "NEO DASH 91",
    genre: "CLASSIC RUN",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <rect width="220" height="316" fill="#f8fafc"/>
      <rect x="0" y="198" width="220" height="62" fill="#ef4444"/>
      <rect x="0" y="260" width="220" height="56" fill="#1d4ed8"/>
      <circle cx="54" cy="96" r="44" fill="#fde047"/>
      <polygon points="10,70 120,42 104,132" fill="#facc15" opacity="0.8"/>
      <path d="M18 148 Q95 112 186 154" fill="none" stroke="#18181b" stroke-width="4" stroke-dasharray="10 6"/>
      <circle cx="144" cy="158" r="46" fill="#2563eb"/>
      <circle cx="144" cy="166" r="24" fill="#fed7aa"/>
      <circle cx="136" cy="148" r="10" fill="#ffffff"/>
      <circle cx="152" cy="148" r="10" fill="#ffffff"/>
      <circle cx="138" cy="148" r="4" fill="#09090b"/>
      <circle cx="150" cy="148" r="4" fill="#09090b"/>
      <text x="16" y="286" fill="#ffffff" font-family="Impact,system-ui,sans-serif" font-size="26" letter-spacing="1.5">DASH 91</text>
      <text x="206" y="302" text-anchor="end" fill="#93c5fd" font-family="system-ui,sans-serif" font-size="10" font-weight="900">MEGA</text>
    </svg>`),
  },
  {
    id: "outdrive-89",
    title: "OUTDRIVE 89",
    genre: "TURBO ARCADE",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <defs>
        <linearGradient id="sun5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="52%" stop-color="#f43f5e"/>
          <stop offset="53%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
      </defs>
      <rect width="220" height="316" fill="url(#sun5)"/>
      <circle cx="110" cy="128" r="44" fill="#fde047"/>
      <rect x="60" y="138" width="100" height="5" fill="#f43f5e"/>
      <rect x="60" y="148" width="100" height="6" fill="#f43f5e"/>
      <polygon points="88,168 132,168 205,290 15,290" fill="#334155"/>
      <line x1="110" y1="168" x2="110" y2="290" stroke="#facc15" stroke-width="4" stroke-dasharray="14 10"/>
      <rect x="66" y="210" width="88" height="30" rx="8" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
      <rect x="78" y="218" width="18" height="8" fill="#fef08a"/>
      <rect x="124" y="218" width="18" height="8" fill="#fef08a"/>
      <text x="110" y="64" text-anchor="middle" fill="#ffffff" font-family="Impact,system-ui,sans-serif" font-size="32" font-style="italic" font-weight="900">OUTDRIVE</text>
      <rect x="0" y="290" width="220" height="26" fill="#09090b"/>
      <text x="14" y="307" fill="#fda4af" font-family="monospace" font-size="8">COASTAL GRAND PRIX</text>
    </svg>`),
  },
  {
    id: "emerald-axe",
    title: "GOLDEN BLADE",
    genre: "FANTASY CO-OP",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <defs>
        <linearGradient id="gold6" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="55%" stop-color="#047857"/>
          <stop offset="100%" stop-color="#022c22"/>
        </linearGradient>
      </defs>
      <rect width="220" height="316" fill="url(#gold6)"/>
      <circle cx="110" cy="118" r="64" fill="#fbbf24" opacity="0.22"/>
      <polygon points="110,42 128,170 110,206 92,170" fill="#e2e8f0" stroke="#fbbf24" stroke-width="3"/>
      <rect x="74" y="166" width="72" height="14" rx="4" fill="#f59e0b"/>
      <polygon points="50,104 94,120 74,174 36,144" fill="#fbbf24" opacity="0.9"/>
      <polygon points="170,104 126,120 146,174 184,144" fill="#fbbf24" opacity="0.9"/>
      <text x="110" y="246" text-anchor="middle" fill="#fde047" stroke="#022c22" stroke-width="1.5" font-family="Georgia,serif" font-size="26" font-weight="900">GOLDEN</text>
      <text x="110" y="274" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-size="22" font-weight="900" letter-spacing="3">BLADE</text>
      <rect x="0" y="292" width="220" height="24" fill="#022c22"/>
      <text x="206" y="308" text-anchor="end" fill="#34d399" font-family="system-ui,sans-serif" font-size="10" font-weight="900">MEGA</text>
    </svg>`),
  },
  {
    id: "valkyrie-mech",
    title: "CRIMSON MECH",
    genre: "STEEL SHOOTER",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <rect width="220" height="316" fill="#18181b"/>
      <polygon points="0,0 220,0 220,170 0,224" fill="#7f1d1d"/>
      <polygon points="110,46 168,128 144,202 76,202 52,128" fill="#e4e4e7" stroke="#18181b" stroke-width="3"/>
      <polygon points="78,108 142,108 130,136 90,136" fill="#ef4444"/>
      <rect x="92" y="118" width="36" height="8" fill="#38bdf8"/>
      <line x1="20" y1="226" x2="200" y2="226" stroke="#f59e0b" stroke-width="3"/>
      <text x="110" y="262" text-anchor="middle" fill="#fafafa" font-family="Impact,system-ui,sans-serif" font-size="28" letter-spacing="2">VALKYR-X</text>
      <text x="110" y="282" text-anchor="middle" fill="#f87171" font-family="monospace" font-size="9" letter-spacing="2">HEAVY ARMOR</text>
    </svg>`),
  },
  {
    id: "star-vector",
    title: "STAR VECTOR IV",
    genre: "GALACTIC SHMUP",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 316">
      <defs>
        <radialGradient id="cos8" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#312e81"/>
          <stop offset="55%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#020617"/>
        </radialGradient>
      </defs>
      <rect width="220" height="316" fill="url(#cos8)"/>
      <circle cx="44" cy="58" r="2" fill="#ffffff"/><circle cx="176" cy="46" r="2.5" fill="#93c5fd"/><circle cx="190" cy="144" r="2" fill="#f472b6"/><circle cx="32" cy="176" r="2" fill="#fde047"/>
      <circle cx="110" cy="118" r="52" fill="#6366f1" opacity="0.32"/>
      <polygon points="110,44 134,158 176,184 110,166 44,184 86,158" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>
      <polygon points="110,84 120,142 100,142" fill="#f43f5e"/>
      <text x="110" y="246" text-anchor="middle" fill="#38bdf8" font-family="Impact,system-ui,sans-serif" font-size="28" letter-spacing="1.5">STAR VECTOR</text>
      <text x="110" y="274" text-anchor="middle" fill="#f472b6" font-family="monospace" font-size="11" font-weight="700" letter-spacing="3">EPISODE IV</text>
    </svg>`),
  },
];
