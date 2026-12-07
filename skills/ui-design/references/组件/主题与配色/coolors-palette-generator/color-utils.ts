export type VisionMode =
  | "normal"
  | "protanopia"
  | "deuteranopia"
  | "tritanopia"
  | "achromatopsia";

export const VISION_MODES: { key: VisionMode; label: string; desc: string }[] = [
  { key: "normal", label: "Normal", desc: "Standard vision" },
  { key: "protanopia", label: "Protanopia", desc: "Red-blind (1%)" },
  { key: "deuteranopia", label: "Deuteranopia", desc: "Green-blind (1%)" },
  { key: "tritanopia", label: "Tritanopia", desc: "Blue-blind (<0.1%)" },
  { key: "achromatopsia", label: "Achromatopsia", desc: "Monochrome" },
];

export interface PaletteColor {
  id: string;
  hex: string; // #RRGGBB uppercase
  locked: boolean;
  liked: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function srgbToLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(v: number): number {
  const c = clamp(v, 0, 1);
  return c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split("")
      .map((c) => c + c)
      .join("")
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb255(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "");
  const n = parseInt(clean.length === 6 ? clean : "000000", 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgb255ToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.round(clamp(v, 0, 255))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [r255, g255, b255] = hexToRgb255(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(((h % 360) + 360) % 360),
    s: Math.round(clamp(s, 0, 1) * 100),
    l: Math.round(clamp(l, 0, 1) * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const wrappedH = ((h % 360) + 360) % 360;
  const sn = clamp(s / 100, 0, 1);
  const ln = clamp(l / 100, 0, 1);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((wrappedH / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (wrappedH < 60) {
    [r, g, b] = [c, x, 0];
  } else if (wrappedH < 120) {
    [r, g, b] = [x, c, 0];
  } else if (wrappedH < 180) {
    [r, g, b] = [0, c, x];
  } else if (wrappedH < 240) {
    [r, g, b] = [0, x, c];
  } else if (wrappedH < 300) {
    [r, g, b] = [x, 0, c];
  } else {
    [r, g, b] = [c, 0, x];
  }

  return rgb255ToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const [r255, g255, b255] = hexToRgb255(hex);
  const r = srgbToLinear(r255 / 255);
  const g = srgbToLinear(g255 / 255);
  const b = srgbToLinear(b255 / 255);

  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bVal = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.hypot(a, bVal);
  const H = C < 1e-6 ? 0 : (((Math.atan2(bVal, a) * 180) / Math.PI) + 360) % 360;
  return { l: L, c: C, h: H };
}

function oklchToHex(L: number, C: number, H: number): string {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return rgb255ToHex(
    linearToSrgb(r) * 255,
    linearToSrgb(g) * 255,
    linearToSrgb(bl) * 255,
  );
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb255(hex);
  const lr = srgbToLinear(r / 255);
  const lg = srgbToLinear(g / 255);
  const lb = srgbToLinear(b / 255);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getColorFormats(hex: string) {
  const [r, g, b] = hexToRgb255(hex);
  const hsl = hexToHsl(hex);

  // HSB / HSV
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const sHsb = max === 0 ? 0 : Math.round((d / max) * 100);
  const bHsb = Math.round(max * 100);

  // CMYK
  const k = 1 - max;
  const c = k === 1 ? 0 : Math.round(((1 - rn - k) / (1 - k)) * 100);
  const m = k === 1 ? 0 : Math.round(((1 - gn - k) / (1 - k)) * 100);
  const y = k === 1 ? 0 : Math.round(((1 - bn - k) / (1 - k)) * 100);
  const kPct = Math.round(k * 100);

  const ok = hexToOklch(hex);
  const okL = (ok.l * 100).toFixed(1);
  const okC = ok.c.toFixed(3);
  const okH = Math.round(ok.h);

  return {
    hex: hex.toUpperCase(),
    rgb: `${r}, ${g}, ${b}`,
    hsl: `${hsl.h}°, ${hsl.s}%, ${hsl.l}%`,
    hsb: `${hsl.h}°, ${sHsb}%, ${bHsb}%`,
    cmyk: `${c}, ${m}, ${y}, ${kPct}`,
    oklch: `${okL}% ${okC} ${okH}°`,
  };
}

export function isLightColor(hex: string): boolean {
  const contrastBlack = contrastRatio(hex, "#111111");
  const contrastWhite = contrastRatio(hex, "#FFFFFF");
  return contrastBlack >= contrastWhite;
}

export function getContrastInfo(hex: string) {
  const onWhite = contrastRatio(hex, "#FFFFFF");
  const onBlack = contrastRatio(hex, "#111111");
  const grade = (ratio: number) =>
    ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail";
  return {
    onWhite: Number(onWhite.toFixed(2)),
    onWhiteGrade: grade(onWhite),
    onBlack: Number(onBlack.toFixed(2)),
    onBlackGrade: grade(onBlack),
  };
}

/**
 * Generates 20 smooth vertical shade steps from near-white to near-black,
 * pinning the exact current color at its natural luminance position.
 */
export function generateShades(
  hex: string,
  count = 20,
): { shades: string[]; activeIndex: number } {
  const { h, s, l } = hexToHsl(hex);
  const topL = 97;
  const bottomL = 6;
  const step = (topL - bottomL) / (count - 1);

  const rawLightnesses: number[] = [];
  for (let i = 0; i < count; i++) {
    rawLightnesses.push(topL - i * step);
  }

  let activeIndex = 0;
  let minDiff = Infinity;
  for (let i = 0; i < count; i++) {
    const diff = Math.abs(rawLightnesses[i] - l);
    if (diff < minDiff) {
      minDiff = diff;
      activeIndex = i;
    }
  }

  const shades = rawLightnesses.map((targetL, i) => {
    if (i === activeIndex) return hex.toUpperCase();
    const distFromMid = Math.abs(targetL - 50) / 50;
    const adjustedS = clamp(s * (1 - distFromMid * 0.14), 0, 100);
    return hslToHex(h, adjustedS, targetL);
  });

  return { shades, activeIndex };
}

/**
 * Interpolates a visually pleasing midpoint color between two adjacent columns in OKLCH space.
 */
export function mixHexColors(hexA: string, hexB: string): string {
  const a = hexToOklch(hexA);
  const b = hexToOklch(hexB);
  const l = (a.l + b.l) / 2;
  const c = (a.c + b.c) / 2;
  let delta = ((b.h - a.h + 540) % 360) - 180;
  if (Math.abs(delta) > 160) delta *= 0.5;
  const h = (a.h + delta / 2 + 360) % 360;
  return oklchToHex(l, c, h);
}

/**
 * Viénot / Machado-inspired linear RGB matrices for color-blindness simulation.
 */
const CVD_MATRICES: Record<Exclude<VisionMode, "normal">, number[][]> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
  achromatopsia: [
    [0.2126, 0.7152, 0.0722],
    [0.2126, 0.7152, 0.0722],
    [0.2126, 0.7152, 0.0722],
  ],
};

export function simulateVision(hex: string, mode: VisionMode): string {
  if (mode === "normal") return hex;
  const [r, g, b] = hexToRgb255(hex);
  const lr = srgbToLinear(r / 255);
  const lg = srgbToLinear(g / 255);
  const lb = srgbToLinear(b / 255);
  const m = CVD_MATRICES[mode];
  const sr = linearToSrgb(m[0][0] * lr + m[0][1] * lg + m[0][2] * lb);
  const sg = linearToSrgb(m[1][0] * lr + m[1][1] * lg + m[1][2] * lb);
  const sb = linearToSrgb(m[2][0] * lr + m[2][1] * lg + m[2][2] * lb);
  return rgb255ToHex(sr * 255, sg * 255, sb * 255);
}

export interface PaletteAdjustments {
  hue: number;
  saturation: number;
  brightness: number;
  temperature: number;
}

export const DEFAULT_ADJUSTMENTS: PaletteAdjustments = {
  hue: 0,
  saturation: 0,
  brightness: 0,
  temperature: 0,
};

export function applyPaletteAdjustments(
  hex: string,
  adj: PaletteAdjustments,
): string {
  if (
    adj.hue === 0 &&
    adj.saturation === 0 &&
    adj.brightness === 0 &&
    adj.temperature === 0
  ) {
    return hex;
  }
  const { h, s, l } = hexToHsl(hex);
  const shifted = hslToHex(
    h + adj.hue,
    clamp(s + adj.saturation, 0, 100),
    clamp(l + adj.brightness, 3, 97),
  );
  if (adj.temperature === 0) return shifted;
  const [r, g, b] = hexToRgb255(shifted);
  const t = adj.temperature * 0.9;
  return rgb255ToHex(
    clamp(r + t, 0, 255),
    clamp(g + t * 0.25, 0, 255),
    clamp(b - t, 0, 255),
  );
}

/**
 * Curated initial palette matching the Coolors reference screenshot.
 */
export const INITIAL_PALETTE: PaletteColor[] = [
  { id: "c-1", hex: "#8C1C13", locked: false, liked: false },
  { id: "c-2", hex: "#BF4342", locked: false, liked: false },
  { id: "c-3", hex: "#E7D7C1", locked: false, liked: false },
  { id: "c-4", hex: "#A78A7F", locked: false, liked: false },
  { id: "c-5", hex: "#735751", locked: false, liked: false },
];

let generationSeed = 0;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function generateHarmoniousPalette(
  current: PaletteColor[],
): PaletteColor[] {
  const lockedColors = current.filter((c) => c.locked);
  const count = current.length;

  const baseHue =
    lockedColors.length > 0
      ? hexToHsl(lockedColors[0].hex).h
      : (Math.floor(Math.random() * 360) + generationSeed * 53) % 360;
  generationSeed += 1;

  const schemes = [
    "analogous",
    "complementary",
    "split",
    "editorial",
    "pastel-deep",
    "triadic",
  ] as const;
  const scheme = schemes[Math.floor(Math.random() * schemes.length)];

  const targets: string[] = [];

  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    let h = baseHue;
    let s = rand(38, 74);
    let l = rand(24, 82);

    switch (scheme) {
      case "analogous": {
        h = baseHue + (t - 0.5) * 68 + rand(-8, 8);
        s = rand(32, 72);
        l = 18 + t * 68 + rand(-6, 6);
        break;
      }
      case "complementary": {
        const isComp = i >= Math.ceil(count / 2);
        h = (isComp ? baseHue + 180 : baseHue) + rand(-18, 18);
        s = isComp ? rand(35, 70) : rand(42, 78);
        l = isComp ? rand(26, 78) : rand(20, 84);
        break;
      }
      case "split": {
        const offsets = [0, 15, 150, 180, 210, 30, 165, 200];
        h = baseHue + offsets[i % offsets.length] + rand(-10, 10);
        s = rand(30, 76);
        l = rand(22, 85);
        break;
      }
      case "editorial": {
        const slots: [number, number, number][] = [
          [0, rand(52, 75), rand(22, 34)],
          [rand(8, 22), rand(45, 68), rand(44, 56)],
          [rand(26, 46), rand(35, 58), rand(80, 90)],
          [rand(10, 34), rand(18, 34), rand(54, 65)],
          [rand(-12, 18), rand(18, 32), rand(32, 44)],
          [rand(175, 205), rand(30, 52), rand(42, 58)],
          [rand(190, 220), rand(22, 42), rand(72, 84)],
          [rand(-20, 20), rand(25, 45), rand(16, 28)],
        ];
        const [dh, ss, ll] = slots[i % slots.length];
        h = baseHue + dh;
        s = ss;
        l = ll;
        break;
      }
      case "pastel-deep": {
        h = baseHue + i * rand(22, 38);
        if (i < Math.ceil(count * 0.6)) {
          s = rand(52, 86);
          l = 84 - i * 11 + rand(-4, 4);
        } else {
          s = rand(24, 48);
          l = rand(26, 62);
        }
        break;
      }
      case "triadic": {
        const triadOffsets = [0, 120, 240, 20, 140, 260, 40, 160];
        h = baseHue + triadOffsets[i % triadOffsets.length] + rand(-10, 10);
        s = rand(36, 74);
        l = rand(24, 82);
        break;
      }
    }

    targets.push(hslToHex(h, clamp(s, 10, 92), clamp(l, 14, 92)));
  }

  return current.map((col, idx) =>
    col.locked ? col : { ...col, hex: targets[idx], liked: false },
  );
}

const COLOR_NAME_TABLE: [string, string][] = [
  ["#8C1C13", "Blood Red"],
  ["#BF4342", "Blushed Brick"],
  ["#E7D7C1", "Almond Cream"],
  ["#A78A7F", "Dusty Taupe"],
  ["#735751", "Mauve Bark"],
  ["#A8E0FF", "Icy Blue"],
  ["#8EE3F5", "Frosted Blue"],
  ["#70CAD1", "Pearl Aqua"],
  ["#3E517A", "Dusk Blue"],
  ["#B08EA2", "Lilac Ash"],
  ["#FFFFFF", "Pure White"],
  ["#FAF9F6", "Porcelain"],
  ["#F5F0E6", "Warm Linen"],
  ["#EDE4D3", "Oat Silk"],
  ["#DFD3C3", "Sandstone"],
  ["#C9BEB2", "Stone Mist"],
  ["#A8A29E", "Warm Ash"],
  ["#808080", "Neutral Slate"],
  ["#5E5B52", "Olive Charcoal"],
  ["#3D3B3C", "Graphite Ink"],
  ["#222222", "Carbon Black"],
  ["#111111", "Obsidian"],
  ["#0B090A", "Void Black"],
  ["#4A0E0E", "Deep Oxblood"],
  ["#6E1423", "Bordeaux"],
  ["#9B2226", "Crimson Rust"],
  ["#C1121F", "Scarlet Flame"],
  ["#D62828", "Ruby Red"],
  ["#E63946", "Imperial Red"],
  ["#E76F51", "Burnt Sienna"],
  ["#F28482", "Coral Blush"],
  ["#F4978E", "Salmon Rose"],
  ["#FFB5A7", "Soft Peach"],
  ["#FFD6CC", "Petal Mist"],
  ["#7F4F24", "Saddle Brown"],
  ["#9C6644", "Cinnamon Clay"],
  ["#BB3E03", "Rust Ember"],
  ["#CA6702", "Spiced Ochre"],
  ["#E07A5F", "Terracotta"],
  ["#F4A261", "Sandy Apricot"],
  ["#EE9B00", "Marigold Gold"],
  ["#F77F00", "Tangerine"],
  ["#FCBF49", "Honey Glow"],
  ["#FFD166", "Sunbeam"],
  ["#FFE5B4", "Champagne"],
  ["#FFF1D0", "Vanilla Cream"],
  ["#606C38", "Forest Moss"],
  ["#283618", "Deep Pine"],
  ["#8A817C", "Silver Taupe"],
  ["#A3B18A", "Sage Leaf"],
  ["#B5C99A", "Pistachio"],
  ["#CCD5AE", "Tea Green"],
  ["#E9C46A", "Saffron"],
  ["#EAE2B7", "Parchment"],
  ["#DDA15E", "Amber Wood"],
  ["#BC6C25", "Copper Bark"],
  ["#1B4332", "Evergreen"],
  ["#2D6A4F", "Emerald Pine"],
  ["#40916C", "Jade Meadow"],
  ["#52B788", "Mint Emerald"],
  ["#74C69D", "Seafoam Mint"],
  ["#95D5B2", "Celadon"],
  ["#B7E4C7", "Pale Mint"],
  ["#D8F3DC", "Dewdrop"],
  ["#005F73", "Deep Lagoon"],
  ["#0A9396", "Viridian Teal"],
  ["#2A9D8F", "Persian Green"],
  ["#48CAE4", "Sky Cyan"],
  ["#90E0EF", "Glacier Blue"],
  ["#CAF0F8", "Ice Vapor"],
  ["#81B29A", "Eucalyptus"],
  ["#03045E", "Midnight Navy"],
  ["#023E8A", "Cobalt Depth"],
  ["#0077B6", "Ocean Blue"],
  ["#0096C7", "Cerulean"],
  ["#00B4D8", "Bright Aqua"],
  ["#1D3557", "Prussian Blue"],
  ["#264653", "Charcoal Teal"],
  ["#457B9D", "Steel Azure"],
  ["#6D9DC5", "Cornflower"],
  ["#A8DADC", "Powder Blue"],
  ["#2B2D42", "Space Indigo"],
  ["#3D405B", "Twilight Slate"],
  ["#5C677D", "Storm Blue"],
  ["#8D99AE", "Cool Pewter"],
  ["#EDF2F4", "Cloud White"],
  ["#2563EB", "Royal Blue"],
  ["#3B82F6", "Electric Sky"],
  ["#60A5FA", "Soft Azure"],
  ["#BFDBFE", "Baby Blue"],
  ["#240046", "Imperial Violet"],
  ["#3C096C", "Deep Amethyst"],
  ["#5A189A", "Royal Plum"],
  ["#7B2CBF", "Vivid Orchid"],
  ["#9D4EDD", "Amethyst"],
  ["#C77DFF", "Lavender Glow"],
  ["#E0AAFF", "Wisteria"],
  ["#4A4E69", "Indigo Dusk"],
  ["#6D597A", "Vintage Plum"],
  ["#9A8C98", "Muted Mauve"],
  ["#B56576", "Dusty Rose"],
  ["#C9ADA7", "Rosewood Mist"],
  ["#E56B6F", "Warm Carmine"],
  ["#EAAC8B", "Blush Clay"],
  ["#F2E9E4", "Alabaster Rose"],
  ["#800F2F", "Mulberry"],
  ["#A4133C", "Crimson Berry"],
  ["#C9184A", "Raspberry"],
  ["#FF4D6D", "Hibiscus"],
  ["#FF758F", "Flamingo"],
  ["#FFB3C1", "Cherry Blossom"],
  ["#FFE5EC", "Soft Blush"],
  ["#3B2F2F", "Espresso"],
  ["#4E3629", "Dark Roast"],
  ["#583101", "Mahogany"],
  ["#6F4518", "Chestnut"],
  ["#8B5E34", "Toasted Walnut"],
  ["#A47148", "Caramel Clay"],
  ["#BC8A5F", "Warm Tan"],
  ["#D4A276", "Biscuit"],
  ["#E7BC91", "Latte Foam"],
  ["#F3D5B5", "Buttercream"],
];

const PARSED_COLOR_NAMES = COLOR_NAME_TABLE.map(([hex, name]) => ({
  hex: hex.toUpperCase(),
  name,
  rgb: hexToRgb255(hex),
}));

export function getColorName(hex: string): string {
  const targetHex = hex.toUpperCase();
  const exact = PARSED_COLOR_NAMES.find((item) => item.hex === targetHex);
  if (exact) return exact.name;

  const [r, g, b] = hexToRgb255(targetHex);
  let bestName = "Custom Tone";
  let bestDist = Infinity;

  for (const item of PARSED_COLOR_NAMES) {
    const dr = r - item.rgb[0];
    const dg = g - item.rgb[1];
    const db = b - item.rgb[2];
    const rMean = (r + item.rgb[0]) / 2;
    const dist =
      (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestName = item.name;
    }
  }
  return bestName;
}
