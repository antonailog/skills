// 来源: https://smoothui.dev/docs/components/expandable-cards | 许可: MIT（educlopez/smoothui 仓库 LICENSE）
// 移植改动: 修正原作在 shadcn 主题下 text-primary-foreground 撞白底的问题为 text-muted-foreground；改用容器内横向 scrollTo 居中避免触发整页滚跳；补齐点击卡片外部自动收起与内联 SVG 封面/头像图

import ExpandableCards, { type Card } from "./expandable-cards";

function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function avatarUri(bg1: string, bg2: string, initials: string) {
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="96" height="96" fill="url(#g)"/>
      <circle cx="48" cy="36" r="16" fill="rgba(255,255,255,0.22)"/>
      <path d="M22 86c4-16 14-24 26-24s22 8 26 24" fill="rgba(255,255,255,0.18)"/>
      <text x="48" y="54" text-anchor="middle" fill="#fff" font-family="ui-sans-serif,system-ui,sans-serif" font-size="24" font-weight="600">${initials}</text>
    </svg>`,
  );
}

const DEMO_CARDS: Card[] = [
  {
    id: 1,
    title: "Summer Opening",
    image: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#f97316"/>
            <stop offset="48%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <radialGradient id="sun" cx="55%" cy="34%" r="36%">
            <stop offset="0%" stop-color="#fef3c7"/>
            <stop offset="55%" stop-color="#fde68a" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="400" height="600" fill="url(#sky)"/>
        <rect width="400" height="600" fill="url(#sun)"/>
        <circle cx="220" cy="200" r="64" fill="#fffbeb" opacity="0.9"/>
        <path d="M0 410 Q110 355 215 395 T400 370 L400 600 L0 600 Z" fill="#0f172a" opacity="0.58"/>
        <path d="M0 465 Q140 425 270 460 T400 445 L400 600 L0 600 Z" fill="#090d16" opacity="0.82"/>
      </svg>`,
    ),
    content:
      "Join us for the Summer Opening event, where we celebrate the start of a vibrant season filled with art, music, and outdoor installations.",
    author: {
      name: "Eduardo Calvo",
      role: "Software Engineer",
      image: avatarUri("#f97316", "#c2410c", "EC"),
    },
  },
  {
    id: 2,
    title: "Fashion",
    image: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="55%" stop-color="#7c3aed"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#bg)"/>
        <path d="M-20 520 C120 330 220 260 420 120" stroke="#f5d0fe" stroke-width="58" stroke-linecap="round" fill="none" opacity="0.28"/>
        <path d="M20 580 C150 400 240 310 420 210" stroke="#ffffff" stroke-width="18" stroke-linecap="round" fill="none" opacity="0.24"/>
        <circle cx="140" cy="215" r="88" fill="#fdf4ff" opacity="0.16"/>
        <rect x="64" y="340" width="272" height="1" fill="#ffffff" opacity="0.35"/>
      </svg>`,
    ),
    content:
      "Explore the latest trends in editorial fashion, pairing sculptural tailoring with sustainable textiles at our exclusive showcase.",
    author: {
      name: "Clara Jensen",
      role: "Creative Director",
      image: avatarUri("#7c3aed", "#db2777", "CJ"),
    },
  },
  {
    id: 3,
    title: "Gallery Art",
    image: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="gal" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#0f766e"/>
            <stop offset="52%" stop-color="#0d9488"/>
            <stop offset="100%" stop-color="#134e4a"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#gal)"/>
        <rect x="54" y="130" width="160" height="230" rx="14" fill="#ccfbf1" opacity="0.22"/>
        <rect x="148" y="210" width="196" height="245" rx="14" fill="#fef3c7" opacity="0.26"/>
        <circle cx="245" cy="300" r="54" fill="#fbbf24" opacity="0.65"/>
        <path d="M54 440 L344 260" stroke="#ffffff" stroke-width="3" opacity="0.4"/>
      </svg>`,
    ),
    content:
      "Immerse yourself in contemporary spatial works and kinetic sculptures curated across four sunlit architectural rooms.",
    author: {
      name: "Kenji Sato",
      role: "Curator",
      image: avatarUri("#0d9488", "#0f766e", "KS"),
    },
  },
  {
    id: 4,
    title: "Dreams",
    image: svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="dr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="55%" stop-color="#1d4ed8"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#dr)"/>
        <circle cx="280" cy="170" r="46" fill="#e0f2fe" opacity="0.9"/>
        <ellipse cx="200" cy="410" rx="230" ry="70" fill="#bae6fd" opacity="0.24"/>
        <ellipse cx="140" cy="495" rx="210" ry="60" fill="#0c4a6e" opacity="0.5"/>
        <circle cx="92" cy="140" r="3" fill="#fff" opacity="0.8"/>
        <circle cx="155" cy="96" r="2" fill="#fff" opacity="0.7"/>
        <circle cx="320" cy="112" r="2.5" fill="#fff" opacity="0.75"/>
      </svg>`,
    ),
    content:
      "A nocturnal visual essay on memory, horizon lines, and ambient soundscapes recorded across northern coastal towns.",
    author: {
      name: "Maya Lin",
      role: "Visual Designer",
      image: avatarUri("#2563eb", "#0284c7", "ML"),
    },
  },
];

export default function SmoothuiExpandableCardsDemo() {
  return (
    <div className="w-full">
      <ExpandableCards cards={DEMO_CARDS} />
    </div>
  );
}
