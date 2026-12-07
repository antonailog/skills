import type { ReactNode } from "react";

export interface PopsicleItem {
  id: string;
  title: string;
  flavor: string;
  palette: string;
  bg: string;
  bgBottom: string;
  accent: string;
  renderSvg: () => ReactNode;
}

function Stick({ twin = false }: { twin?: boolean }) {
  if (twin) {
    return (
      <g>
        <rect x="64" y="168" width="14" height="58" rx="6" fill="#e8c79b" />
        <rect x="64" y="168" width="4" height="58" rx="2" fill="#f3d8b3" opacity="0.6" />
        <rect x="74" y="168" width="4" height="58" rx="2" fill="#c9a374" opacity="0.5" />
        <rect x="102" y="168" width="14" height="58" rx="6" fill="#e8c79b" />
        <rect x="102" y="168" width="4" height="58" rx="2" fill="#f3d8b3" opacity="0.6" />
        <rect x="112" y="168" width="4" height="58" rx="2" fill="#c9a374" opacity="0.5" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="98" cy="226" rx="28" ry="5" fill="#000" opacity="0.09" />
      <rect x="82" y="168" width="16" height="58" rx="7" fill="#e7c69c" />
      <rect x="82" y="168" width="5" height="58" rx="2.5" fill="#f5dcbb" opacity="0.65" />
      <rect x="93" y="168" width="5" height="58" rx="2.5" fill="#c39c6b" opacity="0.45" />
      <rect x="82" y="168" width="16" height="10" fill="#a87c4b" opacity="0.22" />
    </g>
  );
}

export const POPSICLE_ITEMS: PopsicleItem[] = [
  {
    id: "blue-twist",
    title: "Cobalt Swirl",
    flavor: "Blueberry & Sweet Cream",
    palette: "#FFE885",
    bg: "#ffea8a",
    bgBottom: "#f5d76b",
    accent: "#2563eb",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-bt-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffec94" />
            <stop offset="100%" stopColor="#f7da73" />
          </linearGradient>
          <clipPath id="mgd-bt-clip">
            <rect x="64" y="34" width="52" height="142" rx="24" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-bt-bg)" />
        <Stick />
        <g clipPath="url(#mgd-bt-clip)">
          <rect x="64" y="34" width="52" height="142" fill="#e0f2fe" />
          <path d="M52 44 L132 22 L132 48 L52 70 Z" fill="#1d4ed8" />
          <path d="M52 74 L132 52 L132 76 L52 98 Z" fill="#60a5fa" />
          <path d="M52 104 L132 82 L132 108 L52 130 Z" fill="#1e40af" />
          <path d="M52 134 L132 112 L132 136 L52 158 Z" fill="#3b82f6" />
          <path d="M52 162 L132 140 L132 172 L52 186 Z" fill="#1d4ed8" />
          <rect x="70" y="40" width="10" height="128" rx="5" fill="#fff" opacity="0.26" />
          <rect x="106" y="34" width="10" height="142" fill="#0f172a" opacity="0.16" />
        </g>
      </svg>
    ),
  },
  {
    id: "lime-slice",
    title: "Mojito Lime",
    flavor: "Pressed Key Lime",
    palette: "#CCB9EB",
    bg: "#ccb9eb",
    bgBottom: "#bba3e2",
    accent: "#84cc16",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-ls-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d1c0ef" />
            <stop offset="100%" stopColor="#b89ee0" />
          </linearGradient>
          <linearGradient id="mgd-ls-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bef264" />
            <stop offset="55%" stopColor="#84cc16" />
            <stop offset="100%" stopColor="#65a30d" />
          </linearGradient>
          <clipPath id="mgd-ls-clip">
            <path d="M62 60 C62 36 118 36 118 60 L122 166 C122 174 116 178 108 178 L72 178 C64 178 58 174 58 166 Z" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-ls-bg)" />
        <Stick />
        <g clipPath="url(#mgd-ls-clip)">
          <rect x="55" y="34" width="70" height="150" fill="url(#mgd-ls-body)" />
          <circle cx="84" cy="76" r="24" fill="#d9f99d" opacity="0.6" stroke="#4d7c0f" strokeWidth="3" />
          <circle cx="84" cy="76" r="18" fill="none" stroke="#ecfccb" strokeWidth="1.5" strokeDasharray="6 4" />
          <circle cx="102" cy="130" r="26" fill="#d9f99d" opacity="0.55" stroke="#4d7c0f" strokeWidth="3" />
          <circle cx="102" cy="130" r="20" fill="none" stroke="#ecfccb" strokeWidth="1.5" strokeDasharray="6 4" />
          <rect x="65" y="46" width="9" height="122" rx="4.5" fill="#fff" opacity="0.3" />
        </g>
      </svg>
    ),
  },
  {
    id: "twin-cherry",
    title: "Double Berry",
    flavor: "Tart Cherry & Hibiscus",
    palette: "#C9EADB",
    bg: "#c9eadb",
    bgBottom: "#b1dcc8",
    accent: "#dc2626",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-tc-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfeede" />
            <stop offset="100%" stopColor="#b0dac6" />
          </linearGradient>
          <linearGradient id="mgd-tc-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-tc-bg)" />
        <Stick twin />
        <rect x="52" y="38" width="37" height="138" rx="16" fill="url(#mgd-tc-body)" />
        <rect x="91" y="38" width="37" height="138" rx="16" fill="url(#mgd-tc-body)" />
        <rect x="86" y="46" width="8" height="126" fill="#7f1d1d" opacity="0.65" />
        <rect x="59" y="48" width="7" height="114" rx="3.5" fill="#fca5a5" opacity="0.32" />
        <rect x="98" y="48" width="7" height="114" rx="3.5" fill="#fca5a5" opacity="0.28" />
        <circle cx="70" cy="82" r="5" fill="#7f1d1d" opacity="0.45" />
        <circle cx="110" cy="116" r="7" fill="#7f1d1d" opacity="0.45" />
        <circle cx="66" cy="138" r="4" fill="#fca5a5" opacity="0.3" />
      </svg>
    ),
  },
  {
    id: "wavy-mango",
    title: "Solar Wave",
    flavor: "Alphonso Mango Sorbet",
    palette: "#C98076",
    bg: "#c98076",
    bgBottom: "#b36960",
    accent: "#f59e0b",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-wm-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cf887e" />
            <stop offset="100%" stopColor="#b2685f" />
          </linearGradient>
          <linearGradient id="mgd-wm-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-wm-bg)" />
        <Stick />
        <path
          d="M66 36 C74 32 82 38 90 34 C98 32 106 38 114 36 C122 40 124 54 120 68 C126 84 124 98 118 112 C125 128 124 146 118 164 C116 174 108 178 90 178 C72 178 64 174 62 164 C56 146 57 128 62 112 C56 98 56 84 60 68 C56 54 58 40 66 36 Z"
          fill="url(#mgd-wm-body)"
        />
        <path d="M74 44 Q66 74 74 104 Q82 134 74 166" fill="none" stroke="#fef08a" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
        <path d="M92 42 Q84 74 92 104 Q100 134 92 168" fill="none" stroke="#fbbf24" strokeWidth="8" strokeLinecap="round" opacity="0.5" />
        <path d="M108 46 Q102 76 108 106 Q114 136 108 164" fill="none" stroke="#b45309" strokeWidth="6" strokeLinecap="round" opacity="0.3" />
      </svg>
    ),
  },
  {
    id: "berry-marble",
    title: "Velvet Ripple",
    flavor: "Raspberry Yogurt Swirl",
    palette: "#2EC6E2",
    bg: "#2ec6e2",
    bgBottom: "#1daecb",
    accent: "#e11d48",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-bm-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3ad0ea" />
            <stop offset="100%" stopColor="#1ca8c5" />
          </linearGradient>
          <clipPath id="mgd-bm-clip">
            <path d="M64 60 C64 30 116 30 116 60 L120 164 C120 174 114 178 104 178 L76 178 C66 178 60 174 60 164 Z" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-bm-bg)" />
        <Stick />
        <g clipPath="url(#mgd-bm-clip)">
          <rect x="55" y="28" width="70" height="154" fill="#fff7ed" />
          <path d="M56 58 Q88 38 118 70 Q94 94 60 88 Z" fill="#be123c" opacity="0.82" />
          <path d="M124 94 Q88 84 62 122 Q98 136 122 118 Z" fill="#e11d48" opacity="0.72" />
          <path d="M56 138 Q92 126 116 156 Q88 176 58 166 Z" fill="#9f1239" opacity="0.8" />
          <path d="M68 42 Q82 68 74 102 Q90 132 76 168" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
        </g>
      </svg>
    ),
  },
  {
    id: "triple-grape",
    title: "Concord Stack",
    flavor: "Blackberry & Plum",
    palette: "#FFC794",
    bg: "#ffc794",
    bgBottom: "#f5b076",
    accent: "#7e22ce",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-tg-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffcea0" />
            <stop offset="100%" stopColor="#f4ac70" />
          </linearGradient>
          <radialGradient id="mgd-tg-orb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="55%" stopColor="#701a75" />
            <stop offset="100%" stopColor="#4a044e" />
          </radialGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-tg-bg)" />
        <Stick />
        <circle cx="90" cy="60" r="24" fill="url(#mgd-tg-orb)" />
        <circle cx="90" cy="104" r="26" fill="url(#mgd-tg-orb)" />
        <circle cx="90" cy="150" r="25" fill="url(#mgd-tg-orb)" />
        <ellipse cx="81" cy="52" rx="6" ry="9" fill="#f5d0fe" opacity="0.32" transform="rotate(-18 81 52)" />
        <ellipse cx="80" cy="96" rx="7" ry="10" fill="#f5d0fe" opacity="0.28" transform="rotate(-18 80 96)" />
        <ellipse cx="81" cy="142" rx="6" ry="9" fill="#f5d0fe" opacity="0.26" transform="rotate(-18 81 142)" />
      </svg>
    ),
  },
  {
    id: "orange-loop",
    title: "Creamsicle Arch",
    flavor: "Blood Orange & Vanilla",
    palette: "#B5C8FF",
    bg: "#b5c8ff",
    bgBottom: "#9db4f9",
    accent: "#f97316",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-ol-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bccdff" />
            <stop offset="100%" stopColor="#99b0f7" />
          </linearGradient>
          <linearGradient id="mgd-ol-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-ol-bg)" />
        <Stick />
        <path
          fillRule="evenodd"
          d="M54 88 C54 46 126 46 126 88 L126 164 C126 174 118 180 108 180 L72 180 C62 180 54 174 54 164 Z M82 94 L82 142 C82 147 98 147 98 142 L98 94 C98 86 82 86 82 94 Z"
          fill="url(#mgd-ol-body)"
        />
        <path d="M64 88 C64 62 116 62 116 88" fill="none" stroke="#ffedd5" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      </svg>
    ),
  },
  {
    id: "kiwi-pop",
    title: "Emerald Kiwi",
    flavor: "Sun-Ripened Kiwi",
    palette: "#FFA4A8",
    bg: "#ffa4a8",
    bgBottom: "#f58a90",
    accent: "#65a30d",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-kp-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffadb1" />
            <stop offset="100%" stopColor="#f3868d" />
          </linearGradient>
          <linearGradient id="mgd-kp-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a3e635" />
            <stop offset="100%" stopColor="#65a30d" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-kp-bg)" />
        <Stick />
        <rect x="58" y="38" width="64" height="140" rx="28" fill="url(#mgd-kp-body)" />
        <ellipse cx="90" cy="112" rx="26" ry="30" fill="#d9f99d" opacity="0.6" />
        <ellipse cx="90" cy="112" rx="11" ry="15" fill="#fefce8" opacity="0.9" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const x = 90 + Math.cos(angle) * 17;
          const y = 112 + Math.sin(angle) * 20;
          return <circle key={i} cx={x} cy={y} r="2.2" fill="#1a2e05" />;
        })}
        <rect x="66" y="48" width="8" height="118" rx="4" fill="#fff" opacity="0.28" />
      </svg>
    ),
  },
  {
    id: "lightning-bolt",
    title: "Volt Pineapple",
    flavor: "Yuzu & Pineapple",
    palette: "#A98EE0",
    bg: "#a98ee0",
    bgBottom: "#9374d4",
    accent: "#facc15",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-lb-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b096e5" />
            <stop offset="100%" stopColor="#8f6fd2" />
          </linearGradient>
          <linearGradient id="mgd-lb-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-lb-bg)" />
        <Stick />
        <path
          d="M84 36 L112 36 C117 36 119 42 116 46 L98 84 L120 84 C126 84 129 91 125 96 L84 172 C80 179 69 175 71 167 L81 116 L60 116 C54 116 51 109 55 104 L79 41 C80 38 82 36 84 36 Z"
          fill="url(#mgd-lb-body)"
        />
        <path d="M84 48 L67 104" stroke="#fffbeb" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      </svg>
    ),
  },
  {
    id: "berry-stripe",
    title: "Sorbet Stripe",
    flavor: "Strawberry & Coconut Milk",
    palette: "#FF8274",
    bg: "#ff8274",
    bgBottom: "#f06a5c",
    accent: "#e11d48",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-bs-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff8a7c" />
            <stop offset="100%" stopColor="#ee6759" />
          </linearGradient>
          <clipPath id="mgd-bs-clip">
            <rect x="58" y="38" width="64" height="140" rx="22" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-bs-bg)" />
        <Stick />
        <g clipPath="url(#mgd-bs-clip)">
          <rect x="58" y="38" width="64" height="46" fill="#dc2626" />
          <rect x="58" y="84" width="64" height="44" fill="#fffbeb" />
          <rect x="58" y="128" width="64" height="50" fill="#e11d48" />
          <line x1="78" y1="44" x2="78" y2="170" stroke="#000" strokeWidth="3" opacity="0.08" />
          <line x1="102" y1="44" x2="102" y2="170" stroke="#000" strokeWidth="3" opacity="0.08" />
          <rect x="64" y="46" width="8" height="122" rx="4" fill="#fff" opacity="0.28" />
        </g>
      </svg>
    ),
  },
  {
    id: "citrus-pop",
    title: "Tangerine Ice",
    flavor: "Valencia Orange & Lemon",
    palette: "#89D7FF",
    bg: "#89d7ff",
    bgBottom: "#6cc5f5",
    accent: "#f97316",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-cp-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94dcff" />
            <stop offset="100%" stopColor="#69c2f4" />
          </linearGradient>
          <linearGradient id="mgd-cp-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <clipPath id="mgd-cp-clip">
            <rect x="60" y="38" width="60" height="140" rx="22" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-cp-bg)" />
        <Stick />
        <g clipPath="url(#mgd-cp-clip)">
          <rect x="60" y="38" width="60" height="140" fill="url(#mgd-cp-body)" />
          <circle cx="96" cy="76" r="24" fill="#fef08a" opacity="0.55" stroke="#fff7ed" strokeWidth="2.5" />
          <circle cx="84" cy="134" r="26" fill="#fed7aa" opacity="0.45" stroke="#fff7ed" strokeWidth="2.5" />
          <rect x="66" y="46" width="8" height="122" rx="4" fill="#fff" opacity="0.34" />
        </g>
      </svg>
    ),
  },
  {
    id: "watermelon-wedge",
    title: "Melon Slice",
    flavor: "Seeded Watermelon & Mint",
    palette: "#FFD2A6",
    bg: "#ffd2a6",
    bgBottom: "#f7bc85",
    accent: "#ef4444",
    renderSvg: () => (
      <svg viewBox="0 0 180 245" className="h-full w-full">
        <defs>
          <linearGradient id="mgd-ww-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd7b0" />
            <stop offset="100%" stopColor="#f5b77e" />
          </linearGradient>
          <clipPath id="mgd-ww-clip">
            <path d="M90 36 L136 164 C138 172 132 178 124 178 L56 178 C48 178 42 172 44 164 Z" />
          </clipPath>
        </defs>
        <rect width="180" height="245" fill="url(#mgd-ww-bg)" />
        <Stick />
        <g clipPath="url(#mgd-ww-clip)">
          <rect x="40" y="34" width="100" height="122" fill="#ef4444" />
          <rect x="40" y="154" width="100" height="10" fill="#ecfccb" />
          <rect x="40" y="164" width="100" height="16" fill="#3f6212" />
          <circle cx="88" cy="76" r="3" fill="#1c1917" />
          <circle cx="76" cy="104" r="3" fill="#1c1917" />
          <circle cx="102" cy="108" r="3" fill="#1c1917" />
          <circle cx="68" cy="134" r="3" fill="#1c1917" />
          <circle cx="92" cy="136" r="3" fill="#1c1917" />
          <circle cx="112" cy="132" r="3" fill="#1c1917" />
          <path d="M84 52 L60 144" stroke="#fca5a5" strokeWidth="7" strokeLinecap="round" opacity="0.32" />
        </g>
      </svg>
    ),
  },
];
