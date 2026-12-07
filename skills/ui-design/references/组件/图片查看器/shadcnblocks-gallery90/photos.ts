// 自建仿制素材：用于 shadcnblocks-gallery90 的离线内联矢量摄影作品（12 帧）

export interface GalleryPhoto {
  id: string;
  title: string;
  location: string;
  aspect: string;
  col: 0 | 1 | 2;
  src: string;
}

function makeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "glacier-bed",
    title: "Glacier bed",
    location: "Jostedal, Norway",
    aspect: "aspect-[10/9]",
    col: 0,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1080">
        <defs>
          <linearGradient id="g1sky" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stop-color="#0d0d0e"/>
            <stop offset="38%" stop-color="#3a3a3d"/>
            <stop offset="62%" stop-color="#b5b5b8"/>
            <stop offset="100%" stop-color="#222224"/>
          </linearGradient>
          <radialGradient id="g1glow" cx="38%" cy="46%" r="36%">
            <stop offset="0%" stop-color="#f5f5f5" stop-opacity="0.92"/>
            <stop offset="55%" stop-color="#9e9ea2" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#111112" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="g1ice" x1="0" y1="0" x2="0.1" y2="1">
            <stop offset="0%" stop-color="#d6d6d8"/>
            <stop offset="48%" stop-color="#8b8b90"/>
            <stop offset="100%" stop-color="#161618"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="1080" fill="url(#g1sky)"/>
        <rect width="1200" height="620" fill="url(#g1glow)"/>
        <path d="M0 530 L120 430 L260 470 L390 365 L520 445 L670 390 L820 455 L970 375 L1120 430 L1200 395 L1200 620 L0 620 Z" fill="#1b1b1d"/>
        <path d="M390 365 L445 420 L405 432 L370 404 Z" fill="#e5e5e7" opacity="0.8"/>
        <path d="M970 375 L1035 428 L992 436 L952 406 Z" fill="#dcdce0" opacity="0.72"/>
        <path d="M0 595 Q320 535 640 590 T1200 565 L1200 1080 L0 1080 Z" fill="url(#g1ice)"/>
        <path d="M0 720 Q280 635 580 715 T1200 675 L1200 1080 L0 1080 Z" fill="#b4b4b9" opacity="0.6"/>
        <path d="M0 845 Q340 735 720 865 T1200 810 L1200 1080 L0 1080 Z" fill="#2c2c30" opacity="0.78"/>
        <g fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2">
          <path d="M60 760 Q320 680 620 770 T1160 730"/>
          <path d="M20 820 Q350 725 690 840 T1180 795"/>
          <path d="M120 900 Q420 805 780 930 T1150 880"/>
        </g>
      </svg>
    `),
  },
  {
    id: "long-coat",
    title: "Long coat",
    location: "Oslo, Norway",
    aspect: "aspect-[3/4]",
    col: 0,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
        <defs>
          <linearGradient id="g2bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c3c3c5"/>
            <stop offset="100%" stop-color="#a8a8ac"/>
          </linearGradient>
        </defs>
        <rect width="900" height="1200" fill="url(#g2bg)"/>
        <ellipse cx="470" cy="215" rx="46" ry="56" fill="#222224"/>
        <ellipse cx="458" cy="222" rx="34" ry="44" fill="#d9d9dc"/>
        <path d="M445 270 L495 270 L508 320 L435 320 Z" fill="#18181a"/>
        <path d="M425 320 Q470 308 525 325 L555 595 L415 595 Z" fill="#1c1c1f"/>
        <path d="M415 595 L555 595 L575 1200 L405 1200 Z" fill="#121214"/>
        <rect x="415" y="582" width="142" height="22" rx="4" fill="#2d2d30"/>
        <rect x="472" y="580" width="22" height="26" rx="3" fill="#8c8c90"/>
        <path d="M430 330 Q395 455 435 585" fill="none" stroke="#303034" stroke-width="18" stroke-linecap="round"/>
        <line x1="485" y1="608" x2="480" y2="1200" stroke="#28282c" stroke-width="3"/>
      </svg>
    `),
  },
  {
    id: "green-ridge",
    title: "Green ridge",
    location: "Aurland, Norway",
    aspect: "aspect-[4/3]",
    col: 0,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
        <defs>
          <linearGradient id="g3s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e2420"/>
            <stop offset="55%" stop-color="#3c4a40"/>
            <stop offset="100%" stop-color="#131915"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="900" fill="url(#g3s)"/>
        <path d="M0 540 L240 280 L470 430 L740 190 L980 390 L1200 260 L1200 900 L0 900 Z" fill="#253329"/>
        <path d="M740 190 L860 320 L770 460 L610 900 L1200 900 L1200 380 Z" fill="#17211a" opacity="0.82"/>
        <path d="M0 640 Q300 500 620 620 T1200 560 L1200 900 L0 900 Z" fill="#324735"/>
        <path d="M0 760 Q360 640 760 770 T1200 720 L1200 900 L0 900 Z" fill="#1b291e"/>
      </svg>
    `),
  },
  {
    id: "signal",
    title: "Signal",
    location: "Bergen, Norway",
    aspect: "aspect-[4/5]",
    col: 0,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1200">
        <defs>
          <radialGradient id="g4r" cx="68%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#5a5046"/>
            <stop offset="60%" stop-color="#221e1b"/>
            <stop offset="100%" stop-color="#0b0a09"/>
          </radialGradient>
        </defs>
        <rect width="960" height="1200" fill="url(#g4r)"/>
        <circle cx="520" cy="460" r="175" fill="#111010"/>
        <path d="M350 455 Q340 310 495 275 Q650 265 685 415 Q690 540 605 630 L620 790 L380 790 L415 620 Q355 560 350 455 Z" fill="#0d0c0c"/>
        <path d="M230 1200 Q260 830 480 780 Q710 830 760 1200 Z" fill="#090909"/>
        <path d="M605 350 Q655 430 618 530" fill="none" stroke="#c7b299" stroke-width="5" opacity="0.65"/>
      </svg>
    `),
  },
  {
    id: "steps",
    title: "Steps",
    location: "Oslo Opera House",
    aspect: "aspect-[4/3]",
    col: 1,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
        <rect width="1200" height="900" fill="#f1f1f0"/>
        <polygon points="220,250 1200,250 1200,295 255,295" fill="#d5d5d3"/>
        <polygon points="255,295 1200,295 1200,475 560,475" fill="#b4b4b2"/>
        <rect x="640" y="295" width="440" height="240" fill="#232325"/>
        <g stroke="#525256" stroke-width="4">
          <line x1="760" y1="295" x2="760" y2="535"/>
          <line x1="890" y1="295" x2="890" y2="535"/>
          <line x1="1010" y1="295" x2="1010" y2="535"/>
        </g>
        <rect x="0" y="545" width="580" height="45" fill="#dadad8"/>
        <rect x="0" y="590" width="660" height="52" fill="#e5e5e3"/>
        <rect x="440" y="642" width="760" height="48" fill="#d8d8d6"/>
        <rect x="410" y="690" width="790" height="52" fill="#e4e4e2"/>
        <rect x="370" y="742" width="830" height="58" fill="#d2d2d0"/>
        <rect x="320" y="800" width="880" height="100" fill="#c7c7c5"/>
        <line x1="0" y1="690" x2="1200" y2="690" stroke="#9e9e9c" stroke-width="2"/>
        <line x1="0" y1="742" x2="1200" y2="742" stroke="#9e9e9c" stroke-width="2"/>
        <line x1="0" y1="800" x2="1200" y2="800" stroke="#8c8c8a" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: "snowmelt-river",
    title: "Snowmelt river",
    location: "Luster, Norway",
    aspect: "aspect-[16/10]",
    col: 1,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">
        <defs>
          <linearGradient id="g6sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3b82b6"/>
            <stop offset="65%" stop-color="#87c2e8"/>
            <stop offset="100%" stop-color="#d9eef8"/>
          </linearGradient>
          <linearGradient id="g6riv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6fa5c4"/>
            <stop offset="55%" stop-color="#3a6a8a"/>
            <stop offset="100%" stop-color="#193b54"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="370" fill="url(#g6sky)"/>
        <ellipse cx="860" cy="110" rx="140" ry="38" fill="#ffffff" opacity="0.88"/>
        <ellipse cx="970" cy="128" rx="95" ry="26" fill="#ffffff" opacity="0.78"/>
        <path d="M180 350 L390 120 L550 280 L740 95 L930 270 L1080 180 L1200 280 L1200 390 L180 390 Z" fill="#466985"/>
        <path d="M740 95 L805 165 L765 182 L735 152 L695 185 Z" fill="#f1f7fb" opacity="0.9"/>
        <path d="M390 120 L442 178 L410 192 L378 164 Z" fill="#eef6fb" opacity="0.88"/>
        <path d="M0 365 L450 385 L430 750 L0 750 Z" fill="#4a5f32"/>
        <path d="M760 380 L1200 355 L1200 750 L820 750 Z" fill="#3a4e28"/>
        <path d="M445 380 L765 380 L940 750 L240 750 Z" fill="url(#g6riv)"/>
        <g stroke="#e0f2fe" stroke-opacity="0.52" stroke-width="5" stroke-linecap="round">
          <line x1="510" y1="450" x2="670" y2="450"/>
          <line x1="460" y1="520" x2="710" y2="520"/>
          <line x1="410" y1="600" x2="760" y2="600"/>
          <line x1="360" y1="675" x2="800" y2="675"/>
        </g>
      </svg>
    `),
  },
  {
    id: "bouquet",
    title: "Bouquet",
    location: "Sogndal, Norway",
    aspect: "aspect-[4/5]",
    col: 1,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1200">
        <rect width="960" height="1200" fill="#e8e8e6"/>
        <ellipse cx="480" cy="480" rx="230" ry="300" fill="#2c2c2e"/>
        <ellipse cx="480" cy="520" rx="165" ry="220" fill="#c9c9cb"/>
        <ellipse cx="415" cy="470" rx="28" ry="18" fill="#2e2e30"/>
        <ellipse cx="550" cy="470" rx="28" ry="18" fill="#2e2e30"/>
        <circle cx="415" cy="470" r="10" fill="#111112"/>
        <circle cx="550" cy="470" r="10" fill="#111112"/>
        <g transform="translate(360,670)">
          <circle cx="0" cy="0" r="135" fill="#464649" opacity="0.28"/>
          <g fill="#f7f7f7" stroke="#5a5a5e" stroke-width="3">
            <ellipse cx="0" cy="-66" rx="18" ry="48"/>
            <ellipse cx="0" cy="66" rx="18" ry="48"/>
            <ellipse cx="-66" cy="0" rx="48" ry="18"/>
            <ellipse cx="66" cy="0" rx="48" ry="18"/>
            <ellipse cx="-48" cy="-48" rx="18" ry="46" transform="rotate(-45 -48 -48)"/>
            <ellipse cx="48" cy="48" rx="18" ry="46" transform="rotate(-45 48 48)"/>
            <ellipse cx="48" cy="-48" rx="18" ry="46" transform="rotate(45 48 -48)"/>
            <ellipse cx="-48" cy="48" rx="18" ry="46" transform="rotate(45 -48 48)"/>
          </g>
          <circle cx="0" cy="0" r="30" fill="#6b6b70"/>
        </g>
        <g transform="translate(565,730)" fill="#dedee0" stroke="#444448" stroke-width="2">
          <circle cx="0" cy="0" r="42"/><circle cx="-55" cy="-35" r="28"/><circle cx="52" cy="-28" r="32"/>
          <circle cx="-30" cy="52" r="26"/><circle cx="42" cy="48" r="24"/>
        </g>
      </svg>
    `),
  },
  {
    id: "poppy-field",
    title: "Poppy field",
    location: "Flåm, Norway",
    aspect: "aspect-[4/3]",
    col: 1,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
        <defs>
          <linearGradient id="g8bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e1b18"/>
            <stop offset="55%" stop-color="#3c342c"/>
            <stop offset="100%" stop-color="#141210"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="900" fill="url(#g8bg)"/>
        <path d="M0 440 Q340 350 720 460 T1200 410 L1200 900 L0 900 Z" fill="#28231d"/>
        <path d="M0 620 Q420 530 840 650 T1200 600 L1200 900 L0 900 Z" fill="#181512"/>
        <g fill="#d6453a" opacity="0.88">
          <circle cx="220" cy="640" r="18"/><circle cx="340" cy="590" r="14"/><circle cx="480" cy="680" r="22"/>
          <circle cx="640" cy="610" r="16"/><circle cx="790" cy="700" r="20"/><circle cx="940" cy="630" r="15"/>
          <circle cx="1050" cy="720" r="19"/><circle cx="390" cy="760" r="24"/><circle cx="710" cy="780" r="17"/>
        </g>
      </svg>
    `),
  },
  {
    id: "frames",
    title: "Frames",
    location: "Trondheim, Norway",
    aspect: "aspect-[3/4]",
    col: 2,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
        <defs>
          <linearGradient id="g9bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#5d5d61"/>
            <stop offset="100%" stop-color="#39393c"/>
          </linearGradient>
        </defs>
        <rect width="900" height="1200" fill="url(#g9bg)"/>
        <path d="M90 1200 Q170 930 450 900 Q730 930 820 1200 Z" fill="#141416"/>
        <ellipse cx="450" cy="510" rx="225" ry="305" fill="#9a9a9e"/>
        <path d="M225 415 Q240 165 460 155 Q685 165 690 420 Q610 295 450 300 Q300 305 225 415 Z" fill="#19191b"/>
        <path d="M250 610 Q275 815 450 845 Q625 815 650 610 Q560 710 450 715 Q340 710 250 610 Z" fill="#2a2a2d" opacity="0.72"/>
        <g fill="none" stroke="#141416" stroke-width="11">
          <circle cx="355" cy="495" r="78"/>
          <circle cx="555" cy="495" r="78"/>
          <path d="M433 495 Q455 480 477 495"/>
          <line x1="225" y1="485" x2="277" y2="492"/>
          <line x1="633" y1="492" x2="682" y2="485"/>
        </g>
        <circle cx="355" cy="495" r="18" fill="#18181a"/>
        <circle cx="555" cy="495" r="18" fill="#18181a"/>
        <path d="M398 672 Q450 694 502 672" fill="none" stroke="#303034" stroke-width="8" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: "valley-lookout",
    title: "Valley lookout",
    location: "Geiranger, Norway",
    aspect: "aspect-[4/3]",
    col: 2,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
        <defs>
          <linearGradient id="g10sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3c86b8"/>
            <stop offset="60%" stop-color="#90c7e6"/>
            <stop offset="100%" stop-color="#e3f1f8"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="540" fill="url(#g10sky)"/>
        <ellipse cx="640" cy="240" rx="190" ry="88" fill="#ffffff" opacity="0.92"/>
        <ellipse cx="520" cy="270" rx="135" ry="62" fill="#f0f7fc" opacity="0.88"/>
        <path d="M0 320 L480 650 L0 720 Z" fill="#2d4c2c"/>
        <path d="M1200 290 L720 650 L1200 720 Z" fill="#244026"/>
        <path d="M380 560 L600 450 L820 560 L720 710 L480 710 Z" fill="#7c9c6b"/>
        <path d="M0 680 Q600 580 1200 680 L1200 900 L0 900 Z" fill="#3a4c28"/>
        <g fill="#1d211a">
          <rect x="460" y="610" width="16" height="65" rx="6"/>
          <rect x="520" y="600" width="17" height="72" rx="6"/>
          <rect x="592" y="596" width="18" height="76" rx="6"/>
          <rect x="662" y="604" width="17" height="68" rx="6"/>
          <rect x="724" y="612" width="16" height="62" rx="6"/>
        </g>
      </svg>
    `),
  },
  {
    id: "white-lion",
    title: "White lion",
    location: "Ålesund, Norway",
    aspect: "aspect-[4/5]",
    col: 2,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1200">
        <defs>
          <radialGradient id="g11r" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#3a3a3d"/>
            <stop offset="100%" stop-color="#0b0b0c"/>
          </radialGradient>
        </defs>
        <rect width="960" height="1200" fill="url(#g11r)"/>
        <circle cx="465" cy="520" r="265" fill="#d8d8dc" opacity="0.24"/>
        <path d="M290 880 Q240 620 320 420 Q430 270 610 340 Q715 440 660 660 L615 920 Z" fill="#cbcbd0"/>
        <path d="M470 360 Q630 390 650 530 Q620 660 470 695 Q385 620 395 480 Z" fill="#ececef"/>
        <circle cx="565" cy="480" r="14" fill="#1c1c1f"/>
        <path d="M610 565 L658 588 L620 625 Z" fill="#2c2c30"/>
      </svg>
    `),
  },
  {
    id: "alpine-pass",
    title: "Alpine pass",
    location: "Stryn, Norway",
    aspect: "aspect-[4/3]",
    col: 2,
    src: makeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
        <defs>
          <linearGradient id="g12s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#22272c"/>
            <stop offset="60%" stop-color="#5d6870"/>
            <stop offset="100%" stop-color="#171b1e"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="900" fill="url(#g12s)"/>
        <path d="M0 640 L310 290 L560 490 L830 210 L1110 470 L1200 390 L1200 900 L0 900 Z" fill="#2c3338"/>
        <path d="M830 210 L925 325 L865 350 L820 300 L770 345 Z" fill="#e5ebef" opacity="0.82"/>
        <path d="M0 710 Q380 570 760 720 T1200 660 L1200 900 L0 900 Z" fill="#181c1f"/>
        <ellipse cx="600" cy="560" rx="540" ry="62" fill="#d9e2e8" opacity="0.22"/>
      </svg>
    `),
  },
];
