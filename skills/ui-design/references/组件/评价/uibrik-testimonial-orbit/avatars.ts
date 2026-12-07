export type OrbitTestimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
};

type PortraitSpec = {
  bg1: string;
  bg2: string;
  skin: string;
  hair: string;
  shirt: string;
  hairStyle: "long" | "short" | "bob" | "bun" | "curly" | "parted" | "buzz" | "wave";
  glasses?: boolean;
  beard?: boolean;
  mono?: boolean;
};

function makePortraitSvg(spec: PortraitSpec): string {
  const { bg1, bg2, skin, hair, shirt, hairStyle, glasses, beard, mono } = spec;
  const hairBack =
    hairStyle === "long"
      ? `<path d="M24 52 C22 24 78 24 76 52 L80 96 L20 96 Z" fill="${hair}"/>`
      : hairStyle === "wave"
        ? `<path d="M22 48 C22 20 78 20 78 48 C82 66 76 82 78 96 L22 96 C24 82 18 66 22 48 Z" fill="${hair}"/>`
        : hairStyle === "bob"
          ? `<path d="M24 50 C24 22 76 22 76 50 C78 66 73 74 68 76 L32 76 C27 74 22 66 24 50 Z" fill="${hair}"/>`
          : hairStyle === "bun"
            ? `<circle cx="50" cy="20" r="11" fill="${hair}"/><path d="M27 46 C27 24 73 24 73 46 Z" fill="${hair}"/>`
            : "";

  const hairFront =
    hairStyle === "long"
      ? `<path d="M28 44 C30 22 70 22 72 44 C66 32 54 29 50 31 C42 33 34 38 28 44 Z" fill="${hair}"/>`
      : hairStyle === "wave"
        ? `<path d="M27 45 C29 21 71 21 73 45 C65 30 46 28 36 37 Z" fill="${hair}"/>`
        : hairStyle === "bob"
          ? `<path d="M28 45 C29 23 71 23 72 45 C62 32 38 32 28 45 Z" fill="${hair}"/>`
          : hairStyle === "curly"
            ? `<path d="M26 44 C24 26 36 18 50 20 C64 18 76 26 74 44 C68 34 62 32 50 32 C38 32 32 34 26 44 Z" fill="${hair}"/>`
            : hairStyle === "parted"
              ? `<path d="M28 44 C28 24 72 22 72 44 C66 34 56 32 42 34 C35 35 31 39 28 44 Z" fill="${hair}"/>`
              : hairStyle === "buzz"
                ? `<path d="M30 41 C31 25 69 25 70 41 C63 32 37 32 30 41 Z" fill="${hair}"/>`
                : `<path d="M29 43 C30 23 70 23 71 43 C63 33 37 33 29 43 Z" fill="${hair}"/>`;

  const beardSvg = beard
    ? `<path d="M35 55 C36 68 43 73 50 73 C57 73 64 68 65 55 C62 61 56 64 50 64 C44 64 38 61 35 55 Z" fill="${hair}" opacity="0.88"/>`
    : "";

  const glassesSvg = glasses
    ? `<g fill="none" stroke="#18181b" stroke-width="1.8" opacity="0.82"><circle cx="41.5" cy="49" r="5.4"/><circle cx="58.5" cy="49" r="5.4"/><path d="M46.9 49 H53.1"/></g>`
    : "";

  const filterAttr = mono ? ` filter="url(#bw)"` : "";
  const filterDef = mono
    ? `<filter id="bw"><feColorMatrix type="saturate" values="0"/></filter>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
      <radialGradient id="light" cx="35%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.14"/>
      </radialGradient>
      ${filterDef}
    </defs>
    <g${filterAttr}>
      <rect width="100" height="100" fill="url(#bg)"/>
      ${hairBack}
      <path d="M18 102 C20 79 34 72 50 72 C66 72 80 79 82 102 Z" fill="${shirt}"/>
      <rect x="44" y="62" width="12" height="14" rx="5" fill="${skin}"/>
      <ellipse cx="50" cy="49" rx="18" ry="21" fill="${skin}"/>
      ${hairFront}
      <circle cx="42" cy="49" r="1.9" fill="#18181b"/>
      <circle cx="58" cy="49" r="1.9" fill="#18181b"/>
      <path d="M44 58 Q50 62.2 56 58" fill="none" stroke="#3f2b22" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
      ${beardSvg}
      ${glassesSvg}
      <rect width="100" height="100" fill="url(#light)"/>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ORBIT_TESTIMONIALS: OrbitTestimonial[] = [
  {
    id: "astrid",
    name: "Astrid Holm",
    role: "Design Director, Nordlys",
    quote:
      "We shipped the redesign two weeks early. The components just fit together.",
    avatar: makePortraitSvg({
      bg1: "#3b3530",
      bg2: "#211d1a",
      skin: "#f2cfb6",
      hair: "#e2c89c",
      shirt: "#18181b",
      hairStyle: "long",
    }),
  },
  {
    id: "kwame",
    name: "Kwame Mensah",
    role: "Staff Engineer, LatticePay",
    quote:
      "Every interaction feels measured and intentional. We deleted three custom animation helpers the day we adopted it.",
    avatar: makePortraitSvg({
      bg1: "#52525b",
      bg2: "#27272a",
      skin: "#7c4f35",
      hair: "#1c1917",
      shirt: "#111114",
      hairStyle: "buzz",
      beard: true,
    }),
  },
  {
    id: "kenji",
    name: "Kenji Sato",
    role: "Product Lead, Kanso",
    quote:
      "Our landing page conversion lifted after replacing static quote cards with something visitors actually want to click.",
    avatar: makePortraitSvg({
      bg1: "#44403c",
      bg2: "#1c1917",
      skin: "#e9c5a7",
      hair: "#1f1d1c",
      shirt: "#27272a",
      hairStyle: "parted",
      glasses: true,
    }),
  },
  {
    id: "linh",
    name: "Linh Nguyen",
    role: "Head of Brand, Verve",
    quote:
      "Calm typography, restrained motion, and zero visual clutter. It matches our brand language straight out of the box.",
    avatar: makePortraitSvg({
      bg1: "#d6d3d1",
      bg2: "#a8a29e",
      skin: "#f1cdb5",
      hair: "#5c4334",
      shirt: "#27272a",
      hairStyle: "long",
    }),
  },
  {
    id: "henrik",
    name: "Henrik Lind",
    role: "Co-founder, Monolith",
    quote:
      "Details like reduced-motion support and keyboard navigation are already thought through, so reviews pass on the first try.",
    avatar: makePortraitSvg({
      bg1: "#27272a",
      bg2: "#09090b",
      skin: "#e4c2a8",
      hair: "#44403c",
      shirt: "#18181b",
      hairStyle: "short",
      beard: true,
      mono: true,
    }),
  },
  {
    id: "clara",
    name: "Clara Rossi",
    role: "Creative Producer, Forma",
    quote:
      "Clients immediately notice the polish. One small orbital detail turned our social proof section into a talking point.",
    avatar: makePortraitSvg({
      bg1: "#a8a29e",
      bg2: "#78716c",
      skin: "#f0c8ae",
      hair: "#b07c4f",
      shirt: "#292524",
      hairStyle: "wave",
    }),
  },
  {
    id: "mateo",
    name: "Mateo Silva",
    role: "Design Engineer, Arcway",
    quote:
      "Finally a testimonial pattern that feels spatial without feeling gimmicky. Crisp on desktop and effortless on narrow screens.",
    avatar: makePortraitSvg({
      bg1: "#18181b",
      bg2: "#09090b",
      skin: "#dfb192",
      hair: "#272220",
      shirt: "#1c1917",
      hairStyle: "buzz",
      glasses: true,
      beard: true,
    }),
  },
  {
    id: "mei",
    name: "Mei-Ling Wu",
    role: "VP of Design, Solis",
    quote:
      "We swapped in our customer stories in ten minutes. Motion stays silky even when embedded alongside heavy product demos.",
    avatar: makePortraitSvg({
      bg1: "#788591",
      bg2: "#4b5563",
      skin: "#ecc7ad",
      hair: "#272322",
      shirt: "#1f2937",
      hairStyle: "bob",
      glasses: true,
    }),
  },
];
