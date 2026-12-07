import type { GalleryImage } from "./product-gallery";

function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function makeBootSeries(palette: {
  name: string;
  bgTop: string;
  bgBottom: string;
  upper: string;
  upperLight: string;
  gusset: string;
  sole: string;
  stitch: string;
}): GalleryImage[] {
  const { name, bgTop, bgBottom, upper, upperLight, gusset, sole, stitch } =
    palette;

  const angle1 = svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBottom}"/>
        </linearGradient>
        <linearGradient id="boot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${upperLight}"/>
          <stop offset="100%" stop-color="${upper}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bg)"/>
      <ellipse cx="410" cy="765" rx="250" ry="34" fill="#000" opacity="0.14"/>
      <path d="M250 280 L435 280 L452 540 C515 568 625 602 642 662 C652 698 634 735 588 738 L228 738 C196 736 188 708 194 672 L236 452 Z" fill="url(#boot)"/>
      <path d="M298 310 L394 310 L402 505 C382 528 318 532 292 508 Z" fill="${gusset}"/>
      <path d="M298 340 H395 M296 368 H397 M295 396 H398 M294 424 H399 M293 452 H400" stroke="#000" stroke-opacity="0.22" stroke-width="2"/>
      <path d="M190 712 H642 L636 756 H356 L342 740 H298 L292 758 H194 Z" fill="${sole}"/>
      <path d="M202 710 H634" stroke="${stitch}" stroke-width="3" stroke-dasharray="8 7"/>
      <path d="M262 246 L296 246 L290 296 L258 296 Z" fill="${upper}"/>
      <text x="54" y="88" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#52525b">01 / PROFILE · ${name.toUpperCase()}</text>
    </svg>
  `);

  const angle2 = svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBottom}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bg)"/>
      <ellipse cx="400" cy="770" rx="230" ry="30" fill="#000" opacity="0.12"/>
      <path d="M310 265 L495 265 L524 688 C524 726 484 748 402 748 C320 748 278 724 278 688 Z" fill="${upper}"/>
      <path d="M342 300 C370 288 430 288 462 300 L478 640 C444 656 362 656 324 640 Z" fill="${upperLight}" opacity="0.55"/>
      <rect x="272" y="704" width="256" height="48" rx="10" fill="${sole}"/>
      <line x1="286" y1="704" x2="514" y2="704" stroke="${stitch}" stroke-width="3" stroke-dasharray="7 6"/>
      <text x="54" y="88" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#52525b">02 / FRONT LAST</text>
    </svg>
  `);

  const angle3 = svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="${bgBottom}"/>
      <rect x="76" y="160" width="648" height="680" rx="28" fill="${upper}"/>
      <path d="M240 160 L560 160 L585 680 C520 740 280 740 215 680 Z" fill="${gusset}"/>
      <g stroke="#ffffff" stroke-opacity="0.16" stroke-width="4">
        <line x1="265" y1="220" x2="255" y2="660"/>
        <line x1="315" y1="220" x2="310" y2="675"/>
        <line x1="365" y1="220" x2="365" y2="682"/>
        <line x1="415" y1="220" x2="415" y2="682"/>
        <line x1="465" y1="220" x2="470" y2="675"/>
        <line x1="515" y1="220" x2="525" y2="660"/>
      </g>
      <path d="M235 160 L210 685 M565 160 L590 685" stroke="${stitch}" stroke-width="4" stroke-dasharray="10 9"/>
      <text x="54" y="88" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#52525b">03 / ELASTIC GUSSET MACRO</text>
    </svg>
  `);

  const angle4 = svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="${bgTop}"/>
      <rect x="230" y="185" width="340" height="640" rx="145" fill="${sole}"/>
      <g fill="#ffffff" opacity="0.12">
        <rect x="275" y="250" width="95" height="36" rx="8"/>
        <rect x="430" y="250" width="95" height="36" rx="8"/>
        <rect x="275" y="316" width="95" height="36" rx="8"/>
        <rect x="430" y="316" width="95" height="36" rx="8"/>
        <rect x="275" y="382" width="95" height="36" rx="8"/>
        <rect x="430" y="382" width="95" height="36" rx="8"/>
        <rect x="275" y="448" width="95" height="36" rx="8"/>
        <rect x="430" y="448" width="95" height="36" rx="8"/>
        <rect x="295" y="610" width="210" height="44" rx="10"/>
        <rect x="295" y="680" width="210" height="44" rx="10"/>
      </g>
      <text x="54" y="88" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#52525b">04 / VIBRAM LUG OUTSOLE</text>
    </svg>
  `);

  const angle5 = svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBottom}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#bg)"/>
      <circle cx="400" cy="510" r="245" fill="${upper}"/>
      <circle cx="400" cy="510" r="218" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 8"/>
      <path d="M235 450 Q400 370 565 450" fill="none" stroke="${upperLight}" stroke-width="18" stroke-linecap="round" opacity="0.65"/>
      <path d="M210 535 Q400 455 590 535" fill="none" stroke="${upperLight}" stroke-width="12" stroke-linecap="round" opacity="0.4"/>
      <path d="M245 615 Q400 555 555 615" fill="none" stroke="${upperLight}" stroke-width="8" stroke-linecap="round" opacity="0.3"/>
      <text x="54" y="88" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#52525b">05 / FULL-GRAIN CALFSKIN</text>
    </svg>
  `);

  return [
    { src: angle1, alt: `Vester Chelsea Boot in ${name} — side profile` },
    { src: angle2, alt: `Vester Chelsea Boot in ${name} — front silhouette` },
    { src: angle3, alt: `Vester Chelsea Boot in ${name} — elastic gusset detail` },
    { src: angle4, alt: `Vester Chelsea Boot in ${name} — lugged outsole tread` },
    { src: angle5, alt: `Vester Chelsea Boot in ${name} — calfskin leather close-up` },
  ];
}

export const OBSIDIAN_IMAGES = makeBootSeries({
  name: "Obsidian",
  bgTop: "#f4f4f5",
  bgBottom: "#e4e4e7",
  upper: "#18181b",
  upperLight: "#3f3f46",
  gusset: "#27272a",
  sole: "#09090b",
  stitch: "#a1a1aa",
});

export const COGNAC_IMAGES = makeBootSeries({
  name: "Cognac",
  bgTop: "#faf5f0",
  bgBottom: "#ece3d8",
  upper: "#7c3f1d",
  upperLight: "#b45f2c",
  gusset: "#452310",
  sole: "#29180d",
  stitch: "#eab676",
});
