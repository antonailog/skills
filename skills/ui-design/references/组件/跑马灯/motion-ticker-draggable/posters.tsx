export interface RetroBoxPoster {
  id: string;
  title: string;
  subtitle: string;
  code: string;
  svgUri: string;
}

function toUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Original retro 64-bit cartridge box-art illustrations (offline inline SVG)
export const RETRO_BOX_POSTERS: RetroBoxPoster[] = [
  {
    id: "golden-cipher",
    title: "CIPHER 007",
    subtitle: "COVERT OPS",
    code: "ACT-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b91c1c"/>
          <stop offset="52%" stop-color="#450a0a"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
        <radialGradient id="glow1" cx="50%" cy="62%" r="48%">
          <stop offset="0%" stop-color="#fb923c"/>
          <stop offset="55%" stop-color="#dc2626" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="220" height="312" fill="url(#bg1)"/>
      <rect x="6" y="6" width="208" height="300" fill="none" stroke="#ef4444" stroke-width="2.5"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#fee2e2" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#ffffff"/>
      <text x="189" y="33" text-anchor="middle" fill="#18181b" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <rect x="14" y="50" width="192" height="145" fill="#09090b"/>
      <rect x="14" y="50" width="192" height="145" fill="url(#glow1)"/>
      <circle cx="110" cy="108" r="36" fill="#e5e7eb" opacity="0.92"/>
      <path d="M72 195 Q110 135 148 195 Z" fill="#18181b"/>
      <circle cx="62" cy="96" r="22" fill="#d4d4d8" opacity="0.72"/>
      <circle cx="158" cy="96" r="22" fill="#d4d4d8" opacity="0.72"/>
      <path d="M24 190 L80 144 L132 182 L196 138 L196 195 L24 195 Z" fill="#f97316" opacity="0.45"/>
      <line x1="22" y1="222" x2="198" y2="222" stroke="#f59e0b" stroke-width="2"/>
      <text x="110" y="256" text-anchor="middle" fill="#fbbf24" font-family="Impact,system-ui,sans-serif" font-size="42" font-weight="900" letter-spacing="2">007</text>
      <text x="110" y="276" text-anchor="middle" fill="#fef3c7" font-family="system-ui,sans-serif" font-size="11" font-weight="700" letter-spacing="3">GOLDEN CIPHER</text>
      <rect x="16" y="288" width="44" height="10" rx="2" fill="#991b1b"/>
      <text x="38" y="296" text-anchor="middle" fill="#fecaca" font-family="monospace" font-size="7">1-4P OPS</text>
    </svg>`),
  },
  {
    id: "sky-jumper",
    title: "SKY JUMPER 64",
    subtitle: "3D PLATFORM",
    code: "PLT-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <rect width="220" height="312" fill="#fafafa"/>
      <rect x="6" y="6" width="208" height="300" fill="none" stroke="#e5e7eb" stroke-width="2"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#18181b" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#18181b" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#111827"/>
      <text x="189" y="33" text-anchor="middle" fill="#38bdf8" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <circle cx="110" cy="128" r="78" fill="#38bdf8"/>
      <circle cx="110" cy="128" r="78" fill="none" stroke="#16a34a" stroke-width="8" stroke-dasharray="12 6"/>
      <ellipse cx="66" cy="148" rx="28" ry="12" fill="#ffffff" opacity="0.9"/>
      <ellipse cx="154" cy="100" rx="24" ry="10" fill="#ffffff" opacity="0.88"/>
      <path d="M52 126 Q110 56 172 114 Q146 164 82 162 Z" fill="#ef4444"/>
      <circle cx="112" cy="108" r="24" fill="#fde68a"/>
      <path d="M88 98 Q112 72 138 98 Z" fill="#dc2626"/>
      <circle cx="112" cy="86" r="9" fill="#ffffff"/>
      <path d="M132 106 L186 78 L168 118 Z" fill="#ffffff"/>
      <text x="110" y="236" text-anchor="middle" fill="#dc2626" font-family="Impact,system-ui,sans-serif" font-size="24" font-weight="900" letter-spacing="1">SUPER</text>
      <text x="110" y="268" text-anchor="middle" fill="#2563eb" font-family="Impact,system-ui,sans-serif" font-size="34" font-weight="900" letter-spacing="1">JUMPER</text>
      <text x="110" y="288" text-anchor="middle" fill="#16a34a" font-family="system-ui,sans-serif" font-size="10" font-weight="800" letter-spacing="2">WORLD 64</text>
    </svg>`),
  },
  {
    id: "chronicle-blade",
    title: "CHRONICLE BLADE",
    subtitle: "OCARINA MYTH",
    code: "RPG-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <defs>
        <linearGradient id="sky3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e2e8f0"/>
          <stop offset="55%" stop-color="#64748b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="220" height="312" fill="url(#sky3)"/>
      <path d="M0 70 Q55 30 95 95 T190 80 L220 312 L0 312 Z" fill="#0f172a" opacity="0.82"/>
      <path d="M35 20 Q110 85 170 40 T210 210 L110 300 L15 240 Z" fill="#f8fafc" opacity="0.72"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#1e293b" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#0f172a" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#ffffff"/>
      <text x="189" y="33" text-anchor="middle" fill="#0f172a" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <polygon points="104,58 134,104 118,162 84,142 74,98" fill="#1e293b"/>
      <line x1="114" y1="150" x2="48" y2="256" stroke="#93c5fd" stroke-width="6" stroke-linecap="round"/>
      <polygon points="48,188 86,204 76,256 38,246" fill="#1d4ed8" stroke="#fbbf24" stroke-width="2.5"/>
      <polygon points="110,192 124,218 96,218" fill="#fbbf24"/>
      <text x="115" y="248" text-anchor="middle" fill="#b91c1c" font-family="Georgia,serif" font-size="34" font-weight="900" letter-spacing="1">VALKYR</text>
      <text x="115" y="268" text-anchor="middle" fill="#1e293b" font-family="Georgia,serif" font-size="10" font-weight="700" letter-spacing="2.5">HYMN OF TIME</text>
    </svg>`),
  },
  {
    id: "clash-royale",
    title: "MEGA CLASH",
    subtitle: "COMIC ARENA",
    code: "FIG-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <rect width="220" height="312" fill="#fef3c7"/>
      <rect x="8" y="8" width="204" height="296" fill="none" stroke="#18181b" stroke-width="3"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="#ffffff" stroke="#18181b" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#18181b" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#ffffff" stroke="#18181b" stroke-width="1.5"/>
      <text x="189" y="33" text-anchor="middle" fill="#ea580c" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <rect x="16" y="48" width="90" height="68" fill="#fbcfe8" stroke="#18181b" stroke-width="2.5"/>
      <circle cx="60" cy="82" r="22" fill="#f472b6" stroke="#18181b" stroke-width="2"/>
      <rect x="112" y="48" width="92" height="68" fill="#bfdbfe" stroke="#18181b" stroke-width="2.5"/>
      <circle cx="158" cy="82" r="22" fill="#3b82f6" stroke="#18181b" stroke-width="2"/>
      <rect x="16" y="122" width="188" height="72" fill="#fde047" stroke="#18181b" stroke-width="2.5"/>
      <polygon points="110,128 124,152 152,148 134,168 148,190 110,176 72,190 86,168 68,148 96,152" fill="#f97316" stroke="#18181b" stroke-width="2"/>
      <text x="110" y="165" text-anchor="middle" fill="#ffffff" font-family="Impact,sans-serif" font-size="18" font-weight="900">BAM!</text>
      <text x="110" y="244" text-anchor="middle" fill="#ea580c" stroke="#18181b" stroke-width="1.5" font-family="Impact,system-ui,sans-serif" font-size="34" font-weight="900">SMASH</text>
      <text x="110" y="274" text-anchor="middle" fill="#18181b" font-family="Impact,system-ui,sans-serif" font-size="22" font-weight="900" letter-spacing="2">BRAWLERS</text>
    </svg>`),
  },
  {
    id: "alpine-1080",
    title: "1080° ALPINE",
    subtitle: "SNOWBOARDING",
    code: "SPT-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <defs>
        <linearGradient id="ice5" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="50%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#bae6fd"/>
        </linearGradient>
      </defs>
      <rect width="220" height="312" fill="url(#ice5)"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#0f172a" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#0f172a" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#0284c7"/>
      <text x="189" y="33" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <polygon points="10,165 110,48 210,175 180,220 20,210" fill="#1e3a8a" opacity="0.9"/>
      <polygon points="88,82 146,66 178,154 128,168" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>
      <circle cx="96" cy="74" r="16" fill="#0f172a"/>
      <path d="M58 134 L126 112 L152 178 L80 184 Z" fill="#0ea5e9"/>
      <text x="110" y="226" text-anchor="middle" fill="#0369a1" stroke="#ffffff" stroke-width="2" font-family="Impact,system-ui,sans-serif" font-size="48" font-style="italic" font-weight="900">1080°</text>
      <text x="110" y="256" text-anchor="middle" fill="#dc2626" font-family="Georgia,serif" font-size="16" font-style="italic" font-weight="700">TenEighty</text>
      <text x="110" y="278" text-anchor="middle" fill="#0f172a" font-family="system-ui,sans-serif" font-size="9" font-weight="800" letter-spacing="2.5">SNOWBOARDING</text>
    </svg>`),
  },
  {
    id: "twilight-mask",
    title: "MASK OF DUSK",
    subtitle: "DARK FABLE",
    code: "ADV-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <defs>
        <radialGradient id="mask6" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#7c3aed"/>
          <stop offset="55%" stop-color="#2e1065"/>
          <stop offset="100%" stop-color="#09090b"/>
        </radialGradient>
      </defs>
      <rect width="220" height="312" fill="url(#mask6)"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#c4b5fd" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#ede9fe" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#ffffff"/>
      <text x="189" y="33" text-anchor="middle" fill="#4c1d95" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <path d="M110 66 L154 114 L142 174 L110 198 L78 174 L66 114 Z" fill="#581c87" stroke="#f59e0b" stroke-width="3"/>
      <circle cx="90" cy="126" r="14" fill="#fbbf24"/>
      <circle cx="90" cy="126" r="7" fill="#dc2626"/>
      <circle cx="130" cy="126" r="14" fill="#fbbf24"/>
      <circle cx="130" cy="126" r="7" fill="#dc2626"/>
      <path d="M62 92 L42 74 M158 92 L178 74 M62 152 L42 164 M158 152 L178 164" stroke="#ec4899" stroke-width="5" stroke-linecap="round"/>
      <text x="110" y="244" text-anchor="middle" fill="#f472b6" font-family="Georgia,serif" font-size="30" font-weight="900" letter-spacing="1.5">ECLIPSE</text>
      <text x="110" y="266" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-size="10" font-weight="700" letter-spacing="2">MAJORAS DUSK</text>
      <rect x="132" y="280" width="72" height="18" rx="3" fill="#dc2626"/>
      <text x="168" y="292" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="9" font-weight="800">LIMITED</text>
    </svg>`),
  },
  {
    id: "crimson-noir",
    title: "PERFECT ZERO",
    subtitle: "CYBER STEALTH",
    code: "FPS-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <defs>
        <linearGradient id="noir7" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dc2626"/>
          <stop offset="48%" stop-color="#991b1b"/>
          <stop offset="72%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#050505"/>
        </linearGradient>
      </defs>
      <rect width="220" height="312" fill="url(#noir7)"/>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#fecaca" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#ffffff"/>
      <text x="189" y="33" text-anchor="middle" fill="#991b1b" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <polygon points="20,175 78,108 130,132 184,96 206,175" fill="#09090b"/>
      <line x1="20" y1="184" x2="200" y2="184" stroke="#ef4444" stroke-width="1.5" opacity="0.7"/>
      <text x="110" y="218" text-anchor="middle" fill="#fafafa" font-family="system-ui,sans-serif" font-size="22" font-weight="900" letter-spacing="4">DARK</text>
      <text x="110" y="238" text-anchor="middle" fill="#f87171" font-family="monospace" font-size="10" letter-spacing="3">PROTOCOL 2023</text>
      <rect x="18" y="264" width="108" height="28" rx="4" fill="#18181b" stroke="#52525b" stroke-width="1.5"/>
      <text x="72" y="282" text-anchor="middle" fill="#e4e4e7" font-family="monospace" font-size="9">EXPANSION PAK</text>
    </svg>`),
  },
  {
    id: "turbo-kart",
    title: "TURBO KART 64",
    subtitle: "GRAND PRIX",
    code: "RAC-64",
    svgUri: toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 312">
      <rect width="220" height="312" fill="#f1f5f9"/>
      <g fill="#cbd5e1">
        <rect x="0" y="220" width="22" height="22"/><rect x="44" y="220" width="22" height="22"/><rect x="88" y="220" width="22" height="22"/><rect x="132" y="220" width="22" height="22"/><rect x="176" y="220" width="22" height="22"/>
        <rect x="22" y="242" width="22" height="22"/><rect x="66" y="242" width="22" height="22"/><rect x="110" y="242" width="22" height="22"/><rect x="154" y="242" width="22" height="22"/><rect x="198" y="242" width="22" height="22"/>
        <rect x="0" y="264" width="22" height="22"/><rect x="44" y="264" width="22" height="22"/><rect x="88" y="264" width="22" height="22"/><rect x="132" y="264" width="22" height="22"/><rect x="176" y="264" width="22" height="22"/>
      </g>
      <rect x="14" y="14" width="60" height="14" rx="7" fill="none" stroke="#18181b" stroke-width="1.5"/>
      <text x="44" y="24" text-anchor="middle" fill="#18181b" font-family="system-ui,sans-serif" font-size="8" font-weight="800">ARCADE</text>
      <rect x="172" y="12" width="34" height="32" rx="3" fill="#111827"/>
      <text x="189" y="33" text-anchor="middle" fill="#facc15" font-family="system-ui,sans-serif" font-size="14" font-weight="900">64</text>
      <circle cx="110" cy="128" r="76" fill="#18181b"/>
      <circle cx="110" cy="128" r="56" fill="#334155"/>
      <circle cx="110" cy="128" r="34" fill="#ef4444"/>
      <rect x="68" y="146" width="84" height="26" rx="12" fill="#facc15" stroke="#18181b" stroke-width="3"/>
      <circle cx="76" cy="174" r="14" fill="#09090b" stroke="#e2e8f0" stroke-width="3"/>
      <circle cx="144" cy="174" r="14" fill="#09090b" stroke="#e2e8f0" stroke-width="3"/>
      <text x="110" y="246" text-anchor="middle" fill="#2563eb" stroke="#ffffff" stroke-width="2" font-family="Impact,system-ui,sans-serif" font-size="30" font-style="italic" font-weight="900">TURBO KART</text>
      <text x="110" y="280" text-anchor="middle" fill="#dc2626" font-family="Impact,system-ui,sans-serif" font-size="32" font-style="italic" font-weight="900">64</text>
    </svg>`),
  },
];
