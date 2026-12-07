// 自建仿制素材：用于 transitions-image-open-tilt 的暖光峡谷岩拱主图及多图画廊素材

export interface TiltPhoto {
  id: string;
  title: string;
  subtitle: string;
  src: string;
}

function makeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const TILT_PHOTOS: TiltPhoto[] = [
  {
    id: "canyon-arch",
    title: "Sunlit Canyon Arch",
    subtitle: "Morning light through red sandstone",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <radialGradient id="t1sun" cx="56%" cy="32%" r="52%">
            <stop offset="0%" stop-color="#fffdf4"/>
            <stop offset="28%" stop-color="#fde4c3"/>
            <stop offset="65%" stop-color="#e8b896"/>
            <stop offset="100%" stop-color="#b59482"/>
          </radialGradient>
          <linearGradient id="t1rockL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6b3d2c"/>
            <stop offset="48%" stop-color="#3a231c"/>
            <stop offset="100%" stop-color="#171618"/>
          </linearGradient>
          <linearGradient id="t1rockR" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#c97a54"/>
            <stop offset="42%" stop-color="#5d463e"/>
            <stop offset="78%" stop-color="#1d353c"/>
            <stop offset="100%" stop-color="#0f2026"/>
          </linearGradient>
          <linearGradient id="t1mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#dfad8d"/>
            <stop offset="100%" stop-color="#8b6961"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="860" fill="url(#t1sun)"/>
        <path d="M290 860 L440 430 L560 510 L650 385 L770 490 L860 860 Z" fill="url(#t1mid)" opacity="0.72"/>
        <path d="M180 860 L355 370 L470 490 L570 610 L650 860 Z" fill="#a27564" opacity="0.88"/>
        <path d="M0 0 L680 0 C610 135 555 210 430 230 C305 250 265 360 315 470 C355 560 330 680 205 790 L130 860 L0 860 Z" fill="url(#t1rockL)"/>
        <path d="M0 0 L590 0 C535 110 475 182 365 204 C250 226 218 340 268 460 C305 555 280 675 140 810 L0 860 Z" fill="#2b1b18" opacity="0.65"/>
        <path d="M1200 0 L920 0 C870 120 790 215 730 330 C680 425 630 530 570 675 L505 860 L1200 860 Z" fill="url(#t1rockR)"/>
        <path d="M1200 320 C1080 350 960 400 840 480 C740 548 670 660 615 860 L1200 860 Z" fill="#162e35" opacity="0.88"/>
        <path d="M980 355 Q1040 315 1110 345 Q1060 385 980 355 Z" fill="#9a8d48" opacity="0.72"/>
        <path d="M845 450 Q925 395 1020 430 Q950 482 845 450 Z" fill="#7c783c" opacity="0.68"/>
      </svg>
    `),
  },
  {
    id: "nordic-coast",
    title: "Nordic Sea Stack",
    subtitle: "Dusk mist over Atlantic cliffs",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <linearGradient id="t2s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#19283b"/>
            <stop offset="52%" stop-color="#5d7b99"/>
            <stop offset="100%" stop-color="#e8c3a3"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="540" fill="url(#t2s)"/>
        <rect y="538" width="1200" height="322" fill="#213547"/>
        <polygon points="140,560 320,250 470,560" fill="#182430"/>
        <polygon points="720,560 830,320 930,560" fill="#1d2c3a"/>
        <ellipse cx="600" cy="545" rx="520" ry="38" fill="#f3d5ba" opacity="0.34"/>
        <g stroke="#f5dfca" stroke-opacity="0.3" stroke-width="3">
          <line x1="480" y1="600" x2="720" y2="600"/>
          <line x1="430" y1="640" x2="770" y2="640"/>
          <line x1="510" y1="685" x2="690" y2="685"/>
        </g>
      </svg>
    `),
  },
  {
    id: "alpine-meadow",
    title: "Alpine Ridge",
    subtitle: "High summer pass at noon",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <linearGradient id="t3s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c6eb0"/>
            <stop offset="70%" stop-color="#96cae8"/>
            <stop offset="100%" stop-color="#eaf5fc"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="520" fill="url(#t3s)"/>
        <path d="M0 520 L250 280 L470 430 L740 210 L1020 440 L1200 340 L1200 560 L0 560 Z" fill="#516c85"/>
        <path d="M740 210 L820 295 L760 320 L710 278 Z" fill="#ffffff" opacity="0.9"/>
        <path d="M0 540 Q380 430 780 560 T1200 500 L1200 860 L0 860 Z" fill="#4f7738"/>
        <path d="M0 670 Q420 560 880 710 T1200 660 L1200 860 L0 860 Z" fill="#325224"/>
      </svg>
    `),
  },
  {
    id: "desert-dunes",
    title: "Amber Dunes",
    subtitle: "Wind-carved ridge at golden hour",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <linearGradient id="t4s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4d2638"/>
            <stop offset="55%" stop-color="#c26352"/>
            <stop offset="100%" stop-color="#f7c888"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="580" fill="url(#t4s)"/>
        <circle cx="880" cy="250" r="68" fill="#fff2c2" opacity="0.88"/>
        <path d="M0 470 Q340 340 690 460 T1200 410 L1200 860 L0 860 Z" fill="#db833b"/>
        <path d="M0 610 Q420 460 860 640 T1200 560 L1200 860 L0 860 Z" fill="#a84e1b"/>
        <path d="M690 460 Q790 610 860 860 L1200 860 L1200 560 Q1000 600 860 640 Z" fill="#5e2409" opacity="0.84"/>
      </svg>
    `),
  },
  {
    id: "kyoto-mist",
    title: "Cedar Valley",
    subtitle: "Morning fog over mountain pines",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <linearGradient id="t5s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#cfd8dc"/>
            <stop offset="100%" stop-color="#607d8b"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="860" fill="url(#t5s)"/>
        <path d="M0 430 Q300 310 620 420 T1200 380 L1200 860 L0 860 Z" fill="#455a64"/>
        <rect y="430" width="1200" height="120" fill="#eceff1" opacity="0.45"/>
        <path d="M0 570 Q380 440 780 580 T1200 520 L1200 860 L0 860 Z" fill="#263238"/>
        <path d="M0 710 Q320 610 680 730 T1200 680 L1200 860 L0 860 Z" fill="#141e22"/>
      </svg>
    `),
  },
  {
    id: "aurora-bay",
    title: "Arctic Bay",
    subtitle: "Green aurora above volcanic shore",
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 860">
        <defs>
          <linearGradient id="t6s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#07111e"/>
            <stop offset="100%" stop-color="#102937"/>
          </linearGradient>
          <linearGradient id="t6a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0"/>
            <stop offset="50%" stop-color="#2dd4bf" stop-opacity="0.78"/>
            <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="860" fill="url(#t6s)"/>
        <path d="M-40 320 C220 120 480 340 760 140 C940 20 1080 180 1240 120 L1240 380 C980 430 780 250 540 430 C300 570 120 420 -40 480 Z" fill="url(#t6a)"/>
        <path d="M0 590 L260 460 L540 550 L840 440 L1200 540 L1200 860 L0 860 Z" fill="#0b1521"/>
        <rect y="640" width="1200" height="220" fill="#060d15"/>
        <ellipse cx="600" cy="725" rx="420" ry="34" fill="#2dd4bf" opacity="0.18"/>
      </svg>
    `),
  },
];
