export type FitValue = "Runs small" | "True to size" | "Runs large";

export type ReviewPhoto = {
  id: string;
  src: string;
  alt: string;
  reviewId: string;
};

export type ProductReview = {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  author: string;
  verified: boolean;
  date: string;
  timestamp: number;
  variant: string;
  fit: FitValue;
  helpful: number;
  notHelpful: number;
  photos: { id: string; src: string; alt: string }[];
};

function makeLinenSwatchSvg(opts: {
  kind: "drape" | "weave" | "brightBed" | "moodyGreen" | "warmWood" | "charcoalBed" | "folded" | "corner";
  c1: string;
  c2: string;
  c3: string;
  accent?: string;
}): string {
  const { kind, c1, c2, c3, accent = "#ffffff" } = opts;

  let scene = "";
  if (kind === "drape") {
    scene = `
      <rect width="200" height="200" fill="url(#g)"/>
      <path d="M-10 30 Q60 15 110 70 T210 110 L210 210 L-10 210 Z" fill="${c2}" opacity="0.55"/>
      <path d="M-10 95 Q70 70 130 130 T210 155 L210 210 L-10 210 Z" fill="${c3}" opacity="0.55"/>
      <path d="M15 0 Q85 85 45 200" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.22"/>
      <path d="M110 0 Q145 95 95 200" fill="none" stroke="${c3}" stroke-width="14" opacity="0.28"/>
      <path d="M155 0 Q180 80 140 200" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.18"/>
    `;
  } else if (kind === "weave") {
    scene = `
      <rect width="200" height="200" fill="url(#g)"/>
      <g stroke="${c3}" stroke-width="1.2" opacity="0.22">
        ${Array.from({ length: 25 }, (_, i) => `<line x1="${i * 8}" y1="0" x2="${i * 8}" y2="200"/>`).join("")}
        ${Array.from({ length: 25 }, (_, i) => `<line x1="0" y1="${i * 8}" x2="200" y2="${i * 8}"/>`).join("")}
      </g>
      <rect width="200" height="200" fill="url(#sheen)"/>
    `;
  } else if (kind === "brightBed") {
    scene = `
      <rect width="200" height="200" fill="${c1}"/>
      <rect x="0" y="0" width="200" height="92" fill="${c2}"/>
      <rect x="24" y="64" width="152" height="46" rx="10" fill="${accent}" opacity="0.92"/>
      <rect x="34" y="76" width="56" height="26" rx="7" fill="${c1}"/>
      <rect x="110" y="76" width="56" height="26" rx="7" fill="${c1}"/>
      <rect x="10" y="102" width="180" height="98" rx="14" fill="${c3}"/>
      <path d="M10 140 Q100 124 190 145 L190 200 L10 200 Z" fill="${c2}" opacity="0.65"/>
      <rect x="128" y="128" width="44" height="36" rx="8" fill="${c1}" opacity="0.85"/>
    `;
  } else if (kind === "moodyGreen") {
    scene = `
      <rect width="200" height="200" fill="#23201b"/>
      <rect x="0" y="88" width="200" height="32" fill="#5e3d28"/>
      <ellipse cx="145" cy="40" rx="56" ry="38" fill="#fde68a" opacity="0.14"/>
      <rect x="14" y="108" width="172" height="92" rx="12" fill="${c1}"/>
      <path d="M14 134 Q90 112 186 140 L186 200 L14 200 Z" fill="${c2}"/>
      <path d="M14 160 Q110 144 186 168 L186 200 L14 200 Z" fill="${c3}" opacity="0.85"/>
      <rect x="28" y="96" width="60" height="24" rx="8" fill="#d6d3cd"/>
      <rect x="98" y="96" width="64" height="24" rx="8" fill="#c7c4bc"/>
    `;
  } else if (kind === "warmWood") {
    scene = `
      <rect width="200" height="200" fill="#3a332b"/>
      <rect x="0" y="74" width="140" height="44" fill="#7c4f2c"/>
      <circle cx="164" cy="54" r="24" fill="#fbbf24" opacity="0.22"/>
      <rect x="8" y="108" width="184" height="92" rx="10" fill="${c1}"/>
      <path d="M8 136 Q80 118 192 146 L192 200 L8 200 Z" fill="${c2}"/>
      <path d="M65 112 Q120 135 165 200" fill="none" stroke="${c3}" stroke-width="18" opacity="0.45"/>
      <rect x="26" y="96" width="68" height="26" rx="9" fill="#e7e5e0"/>
    `;
  } else if (kind === "charcoalBed") {
    scene = `
      <rect width="200" height="200" fill="#2c2d30"/>
      <circle cx="48" cy="36" r="34" fill="#f59e0b" opacity="0.26"/>
      <rect x="0" y="84" width="200" height="116" fill="${c1}"/>
      <path d="M0 110 Q95 92 200 124 L200 200 L0 200 Z" fill="${c2}"/>
      <path d="M0 146 Q110 130 200 158 L200 200 L0 200 Z" fill="${c3}"/>
      <path d="M35 110 Q90 150 55 200" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.09"/>
      <path d="M130 115 Q165 155 125 200" fill="none" stroke="#000000" stroke-width="10" opacity="0.24"/>
    `;
  } else if (kind === "folded") {
    scene = `
      <rect width="200" height="200" fill="${c1}"/>
      <rect x="18" y="34" width="164" height="44" rx="14" fill="${c2}"/>
      <rect x="14" y="76" width="172" height="48" rx="14" fill="${c3}"/>
      <rect x="20" y="122" width="160" height="46" rx="14" fill="${c2}" opacity="0.9"/>
      <line x1="26" y1="78" x2="174" y2="78" stroke="#000000" stroke-width="1.5" opacity="0.12"/>
      <line x1="26" y1="124" x2="174" y2="124" stroke="#000000" stroke-width="1.5" opacity="0.12"/>
    `;
  } else {
    scene = `
      <rect width="200" height="200" fill="url(#g)"/>
      <path d="M0 0 L200 0 L200 200 Z" fill="${c2}" opacity="0.45"/>
      <path d="M40 200 Q110 110 200 65 L200 200 Z" fill="${c3}" opacity="0.65"/>
      <circle cx="115" cy="118" r="10" fill="${accent}" opacity="0.85"/>
      <circle cx="115" cy="118" r="3" fill="${c3}" opacity="0.5"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="sheen" cx="30%" cy="25%" r="80%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.12"/>
      </radialGradient>
    </defs>
    ${scene}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRODUCT_INFO = {
  brand: "Halden",
  name: "Washed Linen Duvet Cover",
  thumbnail: makeLinenSwatchSvg({
    kind: "drape",
    c1: "#ded4c3",
    c2: "#cbbda6",
    c3: "#b4a38a",
  }),
};

export const PHOTO_ASSETS = {
  stoneDrape: makeLinenSwatchSvg({
    kind: "drape",
    c1: "#dfd6c7",
    c2: "#cbc0ae",
    c3: "#b3a58f",
  }),
  oatWeave: makeLinenSwatchSvg({
    kind: "weave",
    c1: "#e4d8c0",
    c2: "#d2c3a5",
    c3: "#9e8e70",
  }),
  whiteBrightBed: makeLinenSwatchSvg({
    kind: "brightBed",
    c1: "#ebe7df",
    c2: "#d8d1c5",
    c3: "#c7beb0",
    accent: "#f8f6f2",
  }),
  sageMoody: makeLinenSwatchSvg({
    kind: "moodyGreen",
    c1: "#70786c",
    c2: "#545d51",
    c3: "#3f463d",
  }),
  stoneWarmWood: makeLinenSwatchSvg({
    kind: "warmWood",
    c1: "#b9b4aa",
    c2: "#9b968c",
    c3: "#7c776e",
  }),
  charcoalLamp: makeLinenSwatchSvg({
    kind: "charcoalBed",
    c1: "#4b5159",
    c2: "#393e46",
    c3: "#282c33",
  }),
  charcoalDaylight: makeLinenSwatchSvg({
    kind: "brightBed",
    c1: "#d8dadf",
    c2: "#b4b8bf",
    c3: "#5c616a",
    accent: "#eef0f3",
  }),
  stoneClose: makeLinenSwatchSvg({
    kind: "corner",
    c1: "#c7bfb2",
    c2: "#b0a696",
    c3: "#8f8576",
    accent: "#e5dfd3",
  }),
  foldedStack: makeLinenSwatchSvg({
    kind: "folded",
    c1: "#ede8df",
    c2: "#d7cebf",
    c3: "#bfb4a1",
  }),
  oatDrape: makeLinenSwatchSvg({
    kind: "drape",
    c1: "#e6dcc8",
    c2: "#d4c5aa",
    c3: "#baa88b",
  }),
  buttonPlacket: makeLinenSwatchSvg({
    kind: "corner",
    c1: "#e7e4dd",
    c2: "#d3cec4",
    c3: "#a9a397",
    accent: "#f5f3ef",
  }),
};

export const PRESET_UPLOAD_PHOTOS = [
  {
    id: "upload-stone",
    src: PHOTO_ASSETS.stoneDrape,
    alt: "Stone washed linen close-up",
  },
  {
    id: "upload-oat",
    src: PHOTO_ASSETS.oatDrape,
    alt: "Oat linen texture in morning light",
  },
  {
    id: "upload-charcoal",
    src: PHOTO_ASSETS.charcoalLamp,
    alt: "Charcoal duvet cover on bed",
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "r1",
    rating: 5,
    title: "Three years of buying cheap linen, never again",
    body: "I have owned four linen duvet covers from four different brands, so I feel qualified to be picky. The first thing you notice is the weight. It's a mid-weight linen, heavier than the airy gauze some brands sell, which means it doesn't float off the bed or feel see-through, but it's nowhere near as stiff as the heavy Belgian linen I tried last winter. It sits flat over a down insert and doesn't slide around. Second, the stitching. French seams on the inside, so there are no raw edges fraying after a few washes, and the button closure has a deep placket so you can't see the insert peeking through. The corner ties are fabric, not ribbon, and they're long enough to double-knot without wrestling them.",
    author: "Hannah L.",
    verified: true,
    date: "Sep 2, 2026",
    timestamp: Date.parse("2026-09-02"),
    variant: "Stone / Full/Queen",
    fit: "True to size",
    helpful: 64,
    notHelpful: 1,
    photos: [
      {
        id: "p1",
        src: PHOTO_ASSETS.stoneClose,
        alt: "Close-up of Stone linen texture and stitching",
      },
    ],
  },
  {
    id: "r2",
    rating: 5,
    title: "Softer after every wash",
    body: "I was nervous about spending this much on a duvet cover, but it's the first linen I've owned that felt soft out of the box. Three washes in and it drapes like an old shirt. The oat is a warm, slightly grey beige, closer to oatmeal than to sand.",
    author: "Maya R.",
    verified: true,
    date: "Oct 12, 2026",
    timestamp: Date.parse("2026-10-12"),
    variant: "Oat / King",
    fit: "True to size",
    helpful: 48,
    notHelpful: 2,
    photos: [
      {
        id: "p2",
        src: PHOTO_ASSETS.stoneDrape,
        alt: "Washed Oat linen folds on mattress",
      },
      {
        id: "p3",
        src: PHOTO_ASSETS.oatWeave,
        alt: "Macro detail of Oat linen weave",
      },
    ],
  },
  {
    id: "r3",
    rating: 5,
    title: "Finally slept through a July heatwave",
    body: "We swapped out a cotton sateen cover and the difference on hot nights is real. It never feels clammy. The corner ties are long enough to knot properly, so the duvet doesn't bunch at the foot of the bed.",
    author: "Jonas W.",
    verified: true,
    date: "Aug 3, 2026",
    timestamp: Date.parse("2026-08-03"),
    variant: "White / Full/Queen",
    fit: "True to size",
    helpful: 36,
    notHelpful: 1,
    photos: [
      {
        id: "p4",
        src: PHOTO_ASSETS.whiteBrightBed,
        alt: "White linen duvet styled in sunny bedroom",
      },
    ],
  },
  {
    id: "r4",
    rating: 5,
    title: "Survived a toddler and a dog",
    body: "Juice, muddy paws, a crayon incident. Everything came out on a 40°C wash. It looks better now than the day it arrived.",
    author: "Becca J.",
    verified: true,
    date: "Aug 21, 2026",
    timestamp: Date.parse("2026-08-21"),
    variant: "Stone / King",
    fit: "True to size",
    helpful: 27,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r5",
    rating: 5,
    title: "Charcoal looks expensive",
    body: "Deep, almost graphite grey with a slight heathered look up close. It hides creases better than the light colors, so the bed looks made even when it isn't.",
    author: "Elena M.",
    verified: true,
    date: "Oct 1, 2026",
    timestamp: Date.parse("2026-10-01"),
    variant: "Charcoal / King",
    fit: "True to size",
    helpful: 19,
    notHelpful: 0,
    photos: [
      {
        id: "p5",
        src: PHOTO_ASSETS.charcoalLamp,
        alt: "Charcoal duvet cover under warm bedside lamp",
      },
      {
        id: "p6",
        src: PHOTO_ASSETS.charcoalDaylight,
        alt: "Charcoal duvet cover in natural morning light",
      },
    ],
  },
  {
    id: "r6",
    rating: 5,
    title: "Sage tone calms the whole room",
    body: "Paired this with a walnut headboard and the muted green-grey color is spot on. Zero shedding in the dryer after the second cycle and the hidden corozo buttons feel sturdy.",
    author: "Nadia K.",
    verified: true,
    date: "Sep 18, 2026",
    timestamp: Date.parse("2026-09-18"),
    variant: "Sage / Full/Queen",
    fit: "True to size",
    helpful: 16,
    notHelpful: 0,
    photos: [
      {
        id: "p7",
        src: PHOTO_ASSETS.sageMoody,
        alt: "Sage duvet cover paired with walnut bed frame",
      },
      {
        id: "p8",
        src: PHOTO_ASSETS.stoneWarmWood,
        alt: "Stone and sage bedding layered on wooden bed",
      },
    ],
  },
  {
    id: "r7",
    rating: 4,
    title: "Gorgeous weave, slightly generous on a Full insert",
    body: "Material quality is genuinely top tier and it breathes wonderfully. If you use a Full-sized insert rather than Queen, expect about two inches of extra drape on the sides.",
    author: "David T.",
    verified: true,
    date: "Sep 11, 2026",
    timestamp: Date.parse("2026-09-11"),
    variant: "Stone / Full/Queen",
    fit: "Runs large",
    helpful: 14,
    notHelpful: 1,
    photos: [
      {
        id: "p9",
        src: PHOTO_ASSETS.foldedStack,
        alt: "Folded stack of Stone linen duvet and shams",
      },
    ],
  },
  {
    id: "r8",
    rating: 5,
    title: "The button placket detail won me over",
    body: "Most linen covers leave noticeable gaps between buttons. Halden overlaps the placket cleanly so everything stays enclosed even if you toss and turn.",
    author: "Claire P.",
    verified: true,
    date: "Oct 6, 2026",
    timestamp: Date.parse("2026-10-06"),
    variant: "White / King",
    fit: "True to size",
    helpful: 12,
    notHelpful: 0,
    photos: [
      {
        id: "p10",
        src: PHOTO_ASSETS.buttonPlacket,
        alt: "Hidden button closure placket detail",
      },
    ],
  },
  {
    id: "r9",
    rating: 5,
    title: "Warm in winter, breezy in summer",
    body: "We have kept this on the bed across three seasons now with an all-season down insert. Never overheats and looks effortlessly relaxed.",
    author: "Samir H.",
    verified: true,
    date: "Jul 27, 2026",
    timestamp: Date.parse("2026-07-27"),
    variant: "Oat / Full/Queen",
    fit: "True to size",
    helpful: 11,
    notHelpful: 0,
    photos: [
      {
        id: "p11",
        src: PHOTO_ASSETS.oatDrape,
        alt: "Oat duvet cover folded back in sunlight",
      },
    ],
  },
  {
    id: "r10",
    rating: 4,
    title: "Heavy lint on the very first wash, then spotless",
    body: "Expect to empty the lint trap twice on wash one — normal for real flax linen. By wash two it settled completely and already feels noticeably softer.",
    author: "Rachel B.",
    verified: true,
    date: "Aug 14, 2026",
    timestamp: Date.parse("2026-08-14"),
    variant: "Charcoal / Full/Queen",
    fit: "True to size",
    helpful: 10,
    notHelpful: 1,
    photos: [],
  },
  {
    id: "r11",
    rating: 3,
    title: "Nice fabric, a bit rougher than percale",
    body: "If you're coming from crisp high-thread-count cotton percale, the slubby texture takes a few nights to get used to. Breathability is excellent, though.",
    author: "Owen G.",
    verified: true,
    date: "Jul 19, 2026",
    timestamp: Date.parse("2026-07-19"),
    variant: "Oat / King",
    fit: "True to size",
    helpful: 9,
    notHelpful: 2,
    photos: [],
  },
  {
    id: "r12",
    rating: 2,
    title: "Shrank slightly after a warm tumble dry",
    body: "My own mistake using medium heat once, but the length pulled in by about an inch so my oversized King duvet is now a snug fit. Stick to line drying or low heat.",
    author: "Trevor N.",
    verified: true,
    date: "Jun 29, 2026",
    timestamp: Date.parse("2026-06-29"),
    variant: "White / King",
    fit: "Runs small",
    helpful: 8,
    notHelpful: 3,
    photos: [],
  },
  {
    id: "r13",
    rating: 1,
    title: "Color looked warmer on my monitor",
    body: "Ordered Stone expecting a cool grey, and in our north-facing bedroom it reads more warm taupe. Return was smooth, just wish fabric swatches were included first.",
    author: "Marta V.",
    verified: true,
    date: "Jun 15, 2026",
    timestamp: Date.parse("2026-06-15"),
    variant: "Stone / Full/Queen",
    fit: "True to size",
    helpful: 5,
    notHelpful: 6,
    photos: [],
  },
  {
    id: "r14",
    rating: 5,
    title: "Zero sliding thanks to the 8 interior ties",
    body: "Having ties on both the corners and the midpoints makes a huge difference. The duvet stays completely anchored all week.",
    author: "Tessa C.",
    verified: true,
    date: "Sep 25, 2026",
    timestamp: Date.parse("2026-09-25"),
    variant: "Stone / King",
    fit: "True to size",
    helpful: 9,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r15",
    rating: 5,
    title: "Bought a second set for the guest room",
    body: "Two guests asked where our bedding came from on back-to-back weekends. Ordered the Oat colorway for the spare room immediately.",
    author: "Keiko S.",
    verified: true,
    date: "Sep 9, 2026",
    timestamp: Date.parse("2026-09-09"),
    variant: "Oat / Full/Queen",
    fit: "True to size",
    helpful: 8,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r16",
    rating: 4,
    title: "Worth it on the bundle, sturdy stitching",
    body: "The linen feels substantial and well-constructed. Deducting half a point only because pillow shams are sold separately.",
    author: "Liam D.",
    verified: true,
    date: "Aug 28, 2026",
    timestamp: Date.parse("2026-08-28"),
    variant: "Charcoal / Full/Queen",
    fit: "True to size",
    helpful: 7,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r17",
    rating: 5,
    title: "Effortless hotel look without ironing",
    body: "Pull it out of the dryer while still barely damp and lay it across the bed — the natural crinkle looks intentional and calm.",
    author: "Camille F.",
    verified: true,
    date: "Aug 10, 2026",
    timestamp: Date.parse("2026-08-10"),
    variant: "White / Full/Queen",
    fit: "True to size",
    helpful: 7,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r18",
    rating: 5,
    title: "Great temperature regulation for hot sleepers",
    body: "My partner runs warm and I run cold, and somehow we're both comfortable under this cover.",
    author: "Ben A.",
    verified: true,
    date: "Jul 31, 2026",
    timestamp: Date.parse("2026-07-31"),
    variant: "Sage / King",
    fit: "True to size",
    helpful: 6,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r19",
    rating: 5,
    title: "Packaging was plastic-free and reusable",
    body: "Arrived inside a matching linen drawstring pouch that I now use for travel laundry. Nice touch that matches the quality of the cover.",
    author: "Priya N.",
    verified: true,
    date: "Jul 22, 2026",
    timestamp: Date.parse("2026-07-22"),
    variant: "Oat / King",
    fit: "True to size",
    helpful: 6,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r20",
    rating: 4,
    title: "Love the weight, runs a hair wide",
    body: "Super breathable and drapes beautifully over our mattress edges. Slightly wider than our Ikea Queen insert, which actually gives nice overhang.",
    author: "Soren E.",
    verified: true,
    date: "Jul 14, 2026",
    timestamp: Date.parse("2026-07-14"),
    variant: "Stone / Full/Queen",
    fit: "Runs large",
    helpful: 5,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r21",
    rating: 5,
    title: "Six months in and zero pilling",
    body: "Washed weekly since spring and the fibers still feel dense and intact. Easily outperforms two pricier department store sets I've owned.",
    author: "Alicia W.",
    verified: true,
    date: "Jul 5, 2026",
    timestamp: Date.parse("2026-07-05"),
    variant: "Charcoal / King",
    fit: "True to size",
    helpful: 5,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r22",
    rating: 5,
    title: "True matte finish with subtle depth",
    body: "No synthetic sheen at all. Looks crisp against plaster walls and feels wonderfully grounded.",
    author: "Marcus L.",
    verified: true,
    date: "Jun 24, 2026",
    timestamp: Date.parse("2026-06-24"),
    variant: "White / King",
    fit: "True to size",
    helpful: 4,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r23",
    rating: 5,
    title: "Best bedding upgrade we've made",
    body: "Feels noticeably cooler the moment you climb in. Worth every dollar for something you use eight hours a night.",
    author: "Lauren H.",
    verified: true,
    date: "Jun 18, 2026",
    timestamp: Date.parse("2026-06-18"),
    variant: "Stone / King",
    fit: "True to size",
    helpful: 4,
    notHelpful: 0,
    photos: [],
  },
  {
    id: "r24",
    rating: 5,
    title: "Soft drape right out of the bag",
    body: "No scratchy break-in period. Straight on the bed after a quick cold rinse and it already felt lived-in.",
    author: "Grace Y.",
    verified: true,
    date: "Jun 8, 2026",
    timestamp: Date.parse("2026-06-08"),
    variant: "Oat / Full/Queen",
    fit: "True to size",
    helpful: 3,
    notHelpful: 0,
    photos: [],
  },
];

export const ATTRIBUTE_SCORES = [
  {
    key: "softness",
    label: "Softness",
    score: 4.6,
    lowLabel: "Crisp",
    highLabel: "Very soft",
  },
  {
    key: "breathability",
    label: "Breathability",
    score: 4.7,
    lowLabel: "Warm",
    highLabel: "Very cool",
  },
  {
    key: "value",
    label: "Value",
    score: 4.1,
    lowLabel: "Poor",
    highLabel: "Great",
  },
] as const;
