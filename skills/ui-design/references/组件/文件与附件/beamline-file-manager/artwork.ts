/**
 * Bespoke offline SVG photography artwork matching the palette and composition
 * of each Northline Files media thumbnail so the demo works reliably offline
 * in single-file HTML builds with zero broken external images.
 */

function toDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;
}

export const PHOTO_ARTWORK: Record<string, string> = {
  "alpine-lake": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87a6c4"/>
          <stop offset="55%" stop-color="#c2c7cf"/>
          <stop offset="100%" stop-color="#7c8795"/>
        </linearGradient>
        <linearGradient id="peak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#dfa08e"/>
          <stop offset="55%" stop-color="#a86d60"/>
          <stop offset="100%" stop-color="#4e4b52"/>
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#354d63"/>
          <stop offset="50%" stop-color="#1d2f40"/>
          <stop offset="100%" stop-color="#121d27"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#sky)"/>
      <polygon points="100,118 168,18 228,118" fill="url(#peak)"/>
      <polygon points="168,18 192,65 228,118 178,118" fill="#6b504e" opacity="0.55"/>
      <polygon points="0,120 42,60 112,118" fill="#2c3a32"/>
      <polygon points="205,118 272,42 320,104 320,120" fill="#32414f"/>
      <rect y="118" width="320" height="82" fill="url(#water)"/>
      <polygon points="118,120 168,186 218,120" fill="#b9867b" opacity="0.28"/>
      <path d="M0 118 L55 82 L88 118 L0 168 Z" fill="#17241e"/>
      <path d="M245 118 L320 96 L320 165 L258 145 Z" fill="#152028"/>
      <g stroke="#9bb7d0" stroke-opacity="0.25" stroke-width="1.2">
        <line x1="95" y1="138" x2="225" y2="138"/>
        <line x1="115" y1="152" x2="205" y2="152"/>
        <line x1="130" y1="168" x2="195" y2="168"/>
      </g>
    </svg>
  `),

  aurora: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1021"/>
          <stop offset="55%" stop-color="#1b2847"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="aur" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a855f7" stop-opacity="0.65"/>
          <stop offset="45%" stop-color="#4ade80" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="#22d3ee" stop-opacity="0.35"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#nsky)"/>
      <path d="M-10 105 C45 30, 115 95, 175 45 C225 5, 275 55, 330 22 L330 115 C265 130, 210 78, 150 115 C95 148, 38 92, -10 138 Z" fill="url(#aur)"/>
      <path d="M60 120 C120 40, 195 105, 275 30 L290 88 C215 128, 145 86, 85 136 Z" fill="#86efac" opacity="0.45"/>
      <polygon points="0,148 58,108 118,145 182,115 248,142 320,104 320,200 0,200" fill="#182234"/>
      <polygon points="0,164 82,138 165,162 252,135 320,158 320,200 0,200" fill="#0f172a"/>
      <path d="M58 108 L76 122 L62 128 Z M182 115 L202 128 L184 134 Z M285 120 L312 135 L288 140 Z" fill="#cbd5e1" opacity="0.5"/>
    </svg>
  `),

  ceramics: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e8dcc8"/>
          <stop offset="60%" stop-color="#cbb89d"/>
          <stop offset="100%" stop-color="#9e8a71"/>
        </linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b6543"/>
          <stop offset="100%" stop-color="#4e3621"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#wall)"/>
      <rect x="0" y="148" width="320" height="52" fill="url(#wood)"/>
      <rect x="0" y="146" width="320" height="4" fill="#a8815b" opacity="0.7"/>
      <!-- Tall terracotta vase -->
      <ellipse cx="94" cy="148" rx="22" ry="5" fill="#3a2717" opacity="0.4"/>
      <path d="M84 52 L104 52 L106 72 C118 88, 120 124, 110 148 L78 148 C68 124, 70 88, 82 72 Z" fill="#b86b42"/>
      <path d="M94 52 L104 52 L106 72 C118 88, 120 124, 110 148 L96 148 C104 124, 102 88, 94 72 Z" fill="#7c4224" opacity="0.55"/>
      <!-- Round olive vessel -->
      <ellipse cx="176" cy="150" rx="34" ry="6" fill="#3a2717" opacity="0.42"/>
      <path d="M160 92 L192 92 C212 104, 214 134, 198 150 L154 150 C138 134, 140 104, 160 92 Z" fill="#636b54"/>
      <path d="M178 92 L192 92 C212 104, 214 134, 198 150 L178 150 C190 134, 190 106, 178 92 Z" fill="#3e4534" opacity="0.55"/>
      <!-- Cream jug -->
      <ellipse cx="246" cy="150" rx="26" ry="5" fill="#3a2717" opacity="0.38"/>
      <path d="M234 78 L258 78 L262 96 C276 110, 274 136, 264 150 L228 150 C218 136, 218 110, 230 96 Z" fill="#d8cbb8"/>
      <path d="M248 78 L258 78 L262 96 C276 110, 274 136, 264 150 L248 150 Z" fill="#a89882" opacity="0.5"/>
    </svg>
  `),

  "city-night": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#051c3b"/>
          <stop offset="65%" stop-color="#143a66"/>
          <stop offset="100%" stop-color="#2a4c6e"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#csky)"/>
      <rect y="128" width="320" height="72" fill="#09192b"/>
      <g fill="#121e2d">
        <rect x="12" y="68" width="24" height="60"/>
        <rect x="42" y="50" width="28" height="78"/>
        <rect x="76" y="34" width="26" height="94"/>
        <rect x="108" y="62" width="22" height="66"/>
        <rect x="136" y="26" width="30" height="102"/>
        <rect x="172" y="48" width="24" height="80"/>
        <rect x="204" y="38" width="28" height="90"/>
        <rect x="238" y="58" width="24" height="70"/>
        <rect x="268" y="44" width="34" height="84"/>
      </g>
      <g fill="#fde68a" opacity="0.85">
        <rect x="48" y="58" width="3" height="3"/><rect x="56" y="66" width="3" height="3"/><rect x="48" y="76" width="3" height="3"/>
        <rect x="82" y="44" width="3" height="3"/><rect x="90" y="54" width="3" height="3"/><rect x="82" y="68" width="3" height="3"/>
        <rect x="142" y="36" width="4" height="3"/><rect x="152" y="46" width="4" height="3"/><rect x="144" y="60" width="4" height="3"/>
        <rect x="154" y="74" width="4" height="3"/><rect x="210" y="50" width="3" height="3"/><rect x="220" y="62" width="3" height="3"/>
        <rect x="276" y="54" width="4" height="3"/><rect x="286" y="66" width="4" height="3"/><rect x="278" y="80" width="4" height="3"/>
      </g>
      <g stroke="#fbbf24" stroke-opacity="0.42" stroke-width="2">
        <line x1="54" y1="136" x2="54" y2="188"/>
        <line x1="88" y1="134" x2="88" y2="195"/>
        <line x1="150" y1="134" x2="150" y2="198"/>
        <line x1="216" y1="138" x2="216" y2="190"/>
        <line x1="282" y1="136" x2="282" y2="186"/>
      </g>
    </svg>
  `),

  coast: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="csky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8cb4d4"/>
          <stop offset="100%" stop-color="#d7e4ef"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#csky2)"/>
      <path d="M0 64 L320 64 L320 200 L0 200 Z" fill="#5e87a4"/>
      <path d="M0 105 C70 96, 130 112, 185 135 C225 152, 248 175, 255 200 L0 200 Z" fill="#779ab5"/>
      <path d="M0 132 C85 122, 145 142, 198 170 C215 178, 226 190, 232 200 L178 200 C138 170, 72 156, 0 162 Z" fill="#edf4f8" opacity="0.82"/>
      <path d="M180 200 C212 162, 232 118, 260 88 L320 72 L320 200 Z" fill="#d9c6ad"/>
      <path d="M236 105 L278 76 L320 64 L320 135 L270 154 Z" fill="#6b7358"/>
      <path d="M254 114 L290 96 L320 118 L320 185 L230 200 Z" fill="#4f483d" opacity="0.72"/>
    </svg>
  `),

  dunes: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a8b4be"/>
          <stop offset="100%" stop-color="#d4c7b4"/>
        </linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e3a663"/>
          <stop offset="55%" stop-color="#c9803f"/>
          <stop offset="100%" stop-color="#9e5a24"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#dsky)"/>
      <path d="M0 78 C65 55, 130 62, 195 48 C245 38, 285 46, 320 34 L320 200 L0 200 Z" fill="url(#sand)"/>
      <path d="M0 95 C55 82, 108 104, 152 130 C192 154, 212 178, 216 200 L0 200 Z" fill="#231c15"/>
      <path d="M152 130 C198 110, 245 90, 320 74 L320 200 L216 200 C212 178, 192 154, 152 130 Z" fill="#cf8642"/>
      <path d="M196 142 C240 128, 282 120, 320 118 L320 200 L216 200 Z" fill="#995823" opacity="0.55"/>
    </svg>
  `),

  facade: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1966b5"/>
          <stop offset="100%" stop-color="#5da1df"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#fsky)"/>
      <g>
        <path d="M0 54 C95 40, 185 8, 275 4 C295 4, 310 12, 320 22 L320 44 C260 32, 165 62, 0 80 Z" fill="#f1f5f9"/>
        <path d="M0 80 C165 62, 260 32, 320 44 L320 66 C250 56, 155 86, 0 104 Z" fill="#1e293b"/>
        <path d="M0 104 C155 86, 250 56, 320 66 L320 92 C245 84, 148 114, 0 132 Z" fill="#e2e8f0"/>
        <path d="M0 132 C148 114, 245 84, 320 92 L320 118 C242 112, 142 142, 0 158 Z" fill="#0f172a"/>
        <path d="M0 158 C142 142, 242 112, 320 118 L320 148 C238 142, 136 172, 0 186 Z" fill="#f8fafc"/>
        <path d="M0 186 C136 172, 238 142, 320 148 L320 200 L0 200 Z" fill="#334155"/>
      </g>
    </svg>
  `),

  "forest-mist": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#cfd8dd"/>
          <stop offset="100%" stop-color="#aebdc4"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#mist)"/>
      <path d="M0 78 Q80 58 160 74 T320 66 L320 200 L0 200 Z" fill="#95a7ad"/>
      <path d="M0 108 Q90 88 180 104 T320 96 L320 200 L0 200 Z" fill="#6b7f82"/>
      <path d="M0 136 Q75 118 165 134 T320 124 L320 200 L0 200 Z" fill="#465958"/>
      <path d="M0 162 L18 140 L34 162 L52 134 L70 162 L92 142 L114 164 L136 138 L158 164 L182 140 L204 166 L228 136 L252 164 L278 142 L302 162 L320 144 L320 200 L0 200 Z" fill="#273634"/>
    </svg>
  `),

  interior: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <rect width="320" height="200" fill="#dfd7cc"/>
      <rect x="0" y="148" width="320" height="52" fill="#c9baa5"/>
      <!-- Black steel-frame French window -->
      <rect x="26" y="14" width="76" height="148" fill="#18181b"/>
      <g fill="#e7e5e4" opacity="0.88">
        <rect x="31" y="19" width="30" height="44"/>
        <rect x="66" y="19" width="30" height="44"/>
        <rect x="31" y="68" width="30" height="44"/>
        <rect x="66" y="68" width="30" height="44"/>
        <rect x="31" y="117" width="30" height="40"/>
        <rect x="66" y="117" width="30" height="40"/>
      </g>
      <!-- Sunlight cast across floor -->
      <polygon points="102,148 250,148 310,200 130,200" fill="#f7f1e6" opacity="0.72"/>
      <!-- Minimalist wooden chair -->
      <g stroke="#785333" stroke-width="4" stroke-linecap="round" fill="none">
        <line x1="226" y1="126" x2="220" y2="174"/>
        <line x1="274" y1="126" x2="280" y2="174"/>
        <line x1="234" y1="128" x2="232" y2="164"/>
        <line x1="268" y1="128" x2="270" y2="164"/>
        <path d="M224 102 C240 88, 266 88, 278 102"/>
      </g>
      <rect x="220" y="122" width="58" height="8" rx="3" fill="#9a6b44"/>
    </svg>
  `),

  "ridges-dusk": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2b89b"/>
          <stop offset="42%" stop-color="#d7a7b6"/>
          <stop offset="100%" stop-color="#6d7694"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#dusk)"/>
      <path d="M0 98 L65 72 L135 94 L212 62 L280 86 L320 70 L320 200 L0 200 Z" fill="#988da6"/>
      <path d="M0 126 L88 94 L168 122 L246 90 L320 112 L320 200 L0 200 Z" fill="#626982"/>
      <path d="M0 156 L95 124 L190 152 L274 128 L320 144 L320 200 L0 200 Z" fill="#31394d"/>
    </svg>
  `),

  "sea-dusk": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="sdsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7c59f"/>
          <stop offset="46%" stop-color="#f5a78e"/>
          <stop offset="50%" stop-color="#9e87a1"/>
          <stop offset="100%" stop-color="#626d8a"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#sdsky)"/>
      <ellipse cx="115" cy="96" rx="46" ry="5" fill="#2c2a3b"/>
      <line x1="0" y1="98" x2="320" y2="98" stroke="#fde2c4" stroke-opacity="0.45" stroke-width="1.5"/>
      <g fill="#f6c7b3" opacity="0.35">
        <rect x="68" y="114" width="142" height="5" rx="2.5"/>
        <rect x="42" y="132" width="188" height="4" rx="2"/>
        <rect x="92" y="150" width="150" height="4" rx="2"/>
        <rect x="54" y="168" width="166" height="5" rx="2.5"/>
      </g>
    </svg>
  `),

  "studio-sphere": toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <defs>
        <radialGradient id="orb" cx="38%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#faf6f0"/>
          <stop offset="55%" stop-color="#c4b5a3"/>
          <stop offset="100%" stop-color="#574f47"/>
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#d8cfc4"/>
      <rect y="142" width="320" height="58" fill="#bfb4a5"/>
      <ellipse cx="164" cy="148" rx="58" ry="11" fill="#4a423a" opacity="0.35"/>
      <circle cx="160" cy="98" r="50" fill="url(#orb)"/>
    </svg>
  `),

  terraces: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
      <rect width="320" height="200" fill="#2563a6"/>
      <polygon points="0,126 170,66 320,104 320,200 0,200" fill="#d97a4a"/>
      <polygon points="48,142 195,86 320,122 320,200 48,200" fill="#b85a30"/>
      <polygon points="118,162 232,118 320,148 320,200 118,200" fill="#7c361a"/>
      <polygon points="0,165 130,124 210,164 210,200 0,200" fill="#e69a6c"/>
    </svg>
  `),
};
