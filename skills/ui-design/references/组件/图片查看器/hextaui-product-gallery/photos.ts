// 自建仿制素材：用于 hextaui-product-gallery 的 7 帧手工陶艺商品图（支持釉色联动）

export interface GlazeOption {
  id: string;
  name: string;
  swatch: string;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  rim: string;
}

export const GLAZES: GlazeOption[] = [
  {
    id: "sand",
    name: "Sand",
    swatch: "#d4bfa6",
    bodyLight: "#dcc6ab",
    bodyMid: "#bfa384",
    bodyDark: "#8c7256",
    rim: "#c9b092",
  },
  {
    id: "pebble",
    name: "Pebble",
    swatch: "#b6b1a9",
    bodyLight: "#ccc8c1",
    bodyMid: "#a6a199",
    bodyDark: "#75716a",
    rim: "#bdb8b0",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    swatch: "#3d3b38",
    bodyLight: "#585550",
    bodyMid: "#393734",
    bodyDark: "#1f1e1c",
    rim: "#4a4743",
  },
  {
    id: "sage",
    name: "Sage",
    swatch: "#7b8c6d",
    bodyLight: "#98a98a",
    bodyMid: "#738466",
    bodyDark: "#4e5c44",
    rim: "#859678",
  },
];

export interface ProductPhoto {
  id: string;
  alt: string;
  label: string;
  src: string;
}

function makeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function buildProductPhotos(glaze: GlazeOption): ProductPhoto[] {
  const { bodyLight, bodyMid, bodyDark, rim } = glaze;
  return [
    {
      id: "hero-ring",
      alt: `Ring Vase in ${glaze.name} glaze — front view`,
      label: "Front view",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <defs>
            <linearGradient id="h1bg" x1="0" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stop-color="#c9bfb4"/>
              <stop offset="68%" stop-color="#c3b9ae"/>
              <stop offset="100%" stop-color="#cfc6bc"/>
            </linearGradient>
            <radialGradient id="h1vase" cx="38%" cy="34%" r="64%">
              <stop offset="0%" stop-color="${bodyLight}"/>
              <stop offset="58%" stop-color="${bodyMid}"/>
              <stop offset="100%" stop-color="${bodyDark}"/>
            </radialGradient>
            <radialGradient id="h1sh" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#6b5e50" stop-opacity="0.44"/>
              <stop offset="100%" stop-color="#6b5e50" stop-opacity="0"/>
            </radialGradient>
            <mask id="h1hole">
              <rect width="1000" height="1120" fill="#ffffff"/>
              <circle cx="500" cy="605" r="128" fill="#000000"/>
            </mask>
          </defs>
          <rect width="1000" height="1120" fill="url(#h1bg)"/>
          <ellipse cx="535" cy="885" rx="345" ry="42" fill="url(#h1sh)"/>
          <g mask="url(#h1hole)">
            <path d="M446 276 L554 276 L568 362 C715 390 812 505 812 632 C812 762 722 868 595 882 L405 882 C278 868 188 762 188 632 C188 505 285 390 432 362 Z" fill="url(#h1vase)"/>
          </g>
          <ellipse cx="500" cy="276" rx="54" ry="8" fill="${rim}"/>
          <circle cx="500" cy="605" r="128" fill="none" stroke="${bodyDark}" stroke-width="10" stroke-opacity="0.34"/>
        </svg>
      `),
    },
    {
      id: "duo-sunlight",
      alt: "Pair of ceramic vessels in warm morning sunlight",
      label: "Morning light study",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <defs>
            <linearGradient id="h2bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e5d7c3"/>
              <stop offset="50%" stop-color="#d2be9f"/>
              <stop offset="100%" stop-color="#ae9777"/>
            </linearGradient>
          </defs>
          <rect width="1000" height="1120" fill="url(#h2bg)"/>
          <polygon points="0,0 440,0 180,1120 0,1120" fill="#f6ecdc" opacity="0.48"/>
          <rect x="0" y="790" width="1000" height="330" fill="#c7b295"/>
          <ellipse cx="380" cy="870" rx="145" ry="30" fill="#5e4d39" opacity="0.28"/>
          <ellipse cx="660" cy="855" rx="165" ry="32" fill="#5e4d39" opacity="0.3"/>
          <path d="M350 560 L410 560 L422 615 C478 638 505 705 495 790 C486 845 445 872 380 872 C315 872 274 845 265 790 C255 705 282 638 338 615 Z" fill="${bodyMid}"/>
          <path d="M618 475 L702 475 L716 545 C790 578 825 660 810 765 C798 830 745 860 660 860 C575 860 522 830 510 765 C495 660 530 578 604 545 Z" fill="#9a958d"/>
        </svg>
      `),
    },
    {
      id: "plinth-charcoal",
      alt: "Textured dark ceramic vase on stone plinth",
      label: "Stone plinth detail",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <rect width="1000" height="1120" fill="#d9d6cf"/>
          <rect x="0" y="0" width="380" height="1120" fill="#b7b1a6"/>
          <rect x="190" y="690" width="690" height="430" fill="#e6e4de"/>
          <rect x="190" y="690" width="690" height="30" fill="#f2f0eb"/>
          <ellipse cx="485" cy="725" rx="165" ry="26" fill="#55534e" opacity="0.26"/>
          <path d="M430 330 L540 330 L555 415 C615 470 635 605 605 720 L365 720 C335 605 355 470 415 415 Z" fill="#2b2a28"/>
          <path d="M545 430 Q625 450 618 525 Q610 590 555 600" fill="none" stroke="#2b2a28" stroke-width="26" stroke-linecap="round"/>
          <path d="M465 360 L465 690" stroke="#474542" stroke-width="4" stroke-dasharray="10 14" opacity="0.6"/>
        </svg>
      `),
    },
    {
      id: "botanical-stem",
      alt: "Vase styled with eucalyptus stem on bright linen",
      label: "Botanical styling",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <rect width="1000" height="1120" fill="#e4e4df"/>
          <rect x="0" y="820" width="1000" height="300" fill="#d5d4ce"/>
          <path d="M510 520 Q460 360 315 260" fill="none" stroke="#5e6b54" stroke-width="7" stroke-linecap="round"/>
          <path d="M515 520 Q565 390 690 315" fill="none" stroke="#5e6b54" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="320" cy="285" rx="68" ry="42" transform="rotate(-24 320 285)" fill="#7d8f71"/>
          <ellipse cx="415" cy="365" rx="58" ry="34" transform="rotate(-38 415 365)" fill="#8fa082"/>
          <ellipse cx="660" cy="340" rx="64" ry="36" transform="rotate(18 660 340)" fill="#6f8264"/>
          <ellipse cx="595" cy="430" rx="52" ry="30" transform="rotate(26 595 430)" fill="#859779"/>
          <path d="M460 515 L555 515 L600 885 L415 885 Z" fill="#4f5d4b"/>
          <ellipse cx="507" cy="895" rx="145" ry="22" fill="#52564e" opacity="0.22"/>
        </svg>
      `),
    },
    {
      id: "trio-collection",
      alt: "Three hand-thrown vessels in Sand and Stone glazes",
      label: "Size comparison",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <rect width="1000" height="1120" fill="#d8d4cc"/>
          <rect x="0" y="775" width="1000" height="345" fill="#c9c4ba"/>
          <path d="M235 555 L325 555 L350 795 L210 795 Z" fill="#c8b39a"/>
          <path d="M435 450 L555 450 L585 815 L405 815 Z" fill="${bodyMid}"/>
          <path d="M675 515 L775 515 L805 805 L645 805 Z" fill="#a8a298"/>
          <ellipse cx="500" cy="835" rx="340" ry="28" fill="#5a534a" opacity="0.22"/>
        </svg>
      `),
    },
    {
      id: "speckled-detail",
      alt: "Close-up of raw stoneware speckle and glaze transition",
      label: "Glaze texture close-up",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <defs>
            <linearGradient id="h6g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${bodyLight}"/>
              <stop offset="55%" stop-color="${bodyMid}"/>
              <stop offset="100%" stop-color="${bodyDark}"/>
            </linearGradient>
          </defs>
          <rect width="1000" height="1120" fill="#cfc5b8"/>
          <circle cx="520" cy="600" r="390" fill="url(#h6g)"/>
          <g fill="#4f4234" opacity="0.28">
            <circle cx="340" cy="420" r="6"/><circle cx="480" cy="360" r="5"/><circle cx="620" cy="440" r="7"/>
            <circle cx="410" cy="590" r="6"/><circle cx="560" cy="640" r="5"/><circle cx="690" cy="540" r="6"/>
            <circle cx="380" cy="740" r="7"/><circle cx="520" cy="790" r="5"/><circle cx="650" cy="710" r="6"/>
          </g>
          <circle cx="520" cy="600" r="150" fill="#cfc5b8"/>
        </svg>
      `),
    },
    {
      id: "studio-shelf",
      alt: "Pair of matte vessels resting on warm plaster shelf",
      label: "Studio shelf view",
      src: makeSvg(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1120">
          <rect width="1000" height="1120" fill="#ddd5ca"/>
          <rect x="0" y="760" width="1000" height="360" fill="#cfc5b8"/>
          <path d="M270 430 L395 430 L430 785 L235 785 Z" fill="#e2d9cd"/>
          <path d="M560 470 L690 470 L720 790 L530 790 Z" fill="${bodyMid}"/>
          <path d="M685 520 Q760 545 752 630 Q745 700 695 712" fill="none" stroke="${bodyDark}" stroke-width="22" stroke-linecap="round"/>
          <ellipse cx="485" cy="805" rx="310" ry="26" fill="#635648" opacity="0.22"/>
        </svg>
      `),
    },
  ];
}
