import type { ReactNode } from "react";

export interface PeelPageItem {
  id: string;
  plate: string;
  title: string;
  subtitle: string;
  renderArtwork: (dark: boolean) => ReactNode;
}

// Scalloped stamp perimeter path (postage/tapestry linen edge like the reference card)
const STAMP_PATH =
  "M 46 22 Q 52 14 58 22 Q 66 24 72 18 Q 78 14 84 22 Q 92 24 98 18 Q 104 14 110 22 Q 118 24 124 18 Q 130 14 136 22 Q 144 24 150 18 Q 156 14 162 22 Q 168 24 174 22 " +
  "Q 182 28 176 36 Q 174 44 180 50 Q 184 56 176 62 Q 174 70 180 76 Q 184 82 176 88 Q 174 96 180 102 Q 184 108 176 114 Q 174 122 180 128 Q 184 134 176 140 Q 174 148 180 154 Q 184 160 176 166 Q 174 174 178 182 Q 180 190 172 194 " +
  "Q 166 202 160 194 Q 152 192 146 198 Q 140 202 134 194 Q 126 192 120 198 Q 114 202 108 194 Q 100 192 94 198 Q 88 202 82 194 Q 74 192 68 198 Q 62 202 56 194 Q 48 192 44 194 " +
  "Q 36 188 42 180 Q 44 172 38 166 Q 34 160 42 154 Q 44 146 38 140 Q 34 134 42 128 Q 44 120 38 114 Q 34 108 42 102 Q 44 94 38 88 Q 34 82 42 76 Q 44 68 38 62 Q 34 56 42 50 Q 44 42 38 36 Q 36 28 46 22 Z";

// 18x24 woven pixel mosaic grid for the three cobalt figures on linen stamp
const TRIO_GRID = [
  "....111.......22..",
  "...12321..11.2332.",
  "...13321.12212321.",
  "....121..1321.12..",
  "...12321.12212321.",
  "..123332123323332.",
  "..1332332332332321",
  "..1232332321232321",
  "..1233232232233221",
  "..1223232332332321",
  "..112332232233321.",
  "...12321123212321.",
  "...12321122212321.",
  "...13321123213321.",
  "...12321123212321.",
  "...12221.121.1221.",
  "...12.21.121.12.21",
  "...13.21.131.13.21",
  "...12.21.121.12.21",
  "...12.11.121.12.11",
  "...11.11.111.11.11",
];

const ARCH_GRID = [
  "......222222......",
  "....2333333332....",
  "...233222222332...",
  "..23221111112232..",
  "..2321......1232..",
  ".23321..33..12332.",
  ".2321..3443..1232.",
  ".2321..3443..1232.",
  ".2321...33...1232.",
  ".2321........1232.",
  ".2321..1221..1232.",
  ".2321.123321.1232.",
  ".2321.123321.1232.",
  ".2321.122221.1232.",
  ".2321.122221.1232.",
  ".2321.122221.1232.",
  ".2321.122221.1232.",
  ".2321112222111232.",
  ".2332222222222332.",
  "..22222222222222..",
];

const BOTANICAL_GRID = [
  "........22........",
  ".......2332.......",
  "......23432.......",
  "......13321.......",
  "....221232122.....",
  "...23322322332....",
  "...12332323321....",
  "....123333321.....",
  "..2211234321122...",
  ".233212333212332..",
  ".123322343223321..",
  "..1233323233321...",
  "...11233333211....",
  ".....1234321......",
  "......12321.......",
  ".......121........",
  ".......121........",
  "......12221.......",
  ".....1122211......",
  "....111222111.....",
];

function PixelMosaic({
  grid,
  colors,
  offsetX,
  offsetY,
  cell,
}: {
  grid: string[];
  colors: Record<string, string>;
  offsetX: number;
  offsetY: number;
  cell: number;
}) {
  return (
    <g>
      {grid.map((row, r) =>
        row.split("").map((ch, c) => {
          const fill = colors[ch];
          if (!fill) return null;
          return (
            <rect
              key={`${r}-${c}`}
              x={offsetX + c * cell}
              y={offsetY + r * cell}
              width={cell + 0.35}
              height={cell + 0.35}
              rx={1}
              fill={fill}
            />
          );
        }),
      )}
    </g>
  );
}

export const PEEL_PAGES: PeelPageItem[] = [
  {
    id: "woven-trio",
    plate: "01",
    title: "Cobalt Tapestry",
    subtitle: "Woven Study · I",
    renderArtwork: (dark) => (
      <svg viewBox="0 0 220 220" className="h-[196px] w-[196px]">
        <defs>
          <pattern id="bpp-linen-1" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={dark ? "#2c2b26" : "#dfd9c3"} />
            <rect width="3" height="3" fill={dark ? "#34322c" : "#e7e1cc"} />
            <rect x="3" y="3" width="3" height="3" fill={dark ? "#262520" : "#d5ceb5"} />
          </pattern>
        </defs>
        <path
          d={STAMP_PATH}
          fill="url(#bpp-linen-1)"
          stroke={dark ? "#3e3c34" : "#cfc7ad"}
          strokeWidth="1.2"
        />
        <PixelMosaic
          grid={TRIO_GRID}
          offsetX={56}
          offsetY={43}
          cell={6}
          colors={{
            "1": dark ? "#60a5fa" : "#5b8def",
            "2": dark ? "#3b82f6" : "#2e5fd6",
            "3": dark ? "#1d4ed8" : "#1c3fa8",
          }}
        />
      </svg>
    ),
  },
  {
    id: "terracotta-arch",
    plate: "02",
    title: "Solstice Arch",
    subtitle: "Woven Study · II",
    renderArtwork: (dark) => (
      <svg viewBox="0 0 220 220" className="h-[196px] w-[196px]">
        <defs>
          <pattern id="bpp-linen-2" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={dark ? "#2e2925" : "#e6dccb"} />
            <rect width="3" height="3" fill={dark ? "#37302b" : "#eee5d5"} />
            <rect x="3" y="3" width="3" height="3" fill={dark ? "#27221e" : "#dcd0bc"} />
          </pattern>
        </defs>
        <path
          d={STAMP_PATH}
          fill="url(#bpp-linen-2)"
          stroke={dark ? "#443b34" : "#d4c6b0"}
          strokeWidth="1.2"
        />
        <PixelMosaic
          grid={ARCH_GRID}
          offsetX={56}
          offsetY={48}
          cell={6}
          colors={{
            "1": dark ? "#fdba74" : "#e89268",
            "2": dark ? "#f97316" : "#d45536",
            "3": dark ? "#ea580c" : "#a8331c",
            "4": dark ? "#fef08a" : "#f5c249",
          }}
        />
      </svg>
    ),
  },
  {
    id: "cypress-botanical",
    plate: "03",
    title: "Cypress Study",
    subtitle: "Woven Study · III",
    renderArtwork: (dark) => (
      <svg viewBox="0 0 220 220" className="h-[196px] w-[196px]">
        <defs>
          <pattern id="bpp-linen-3" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill={dark ? "#252b27" : "#dbe2d4"} />
            <rect width="3" height="3" fill={dark ? "#2c342f" : "#e4ebde"} />
            <rect x="3" y="3" width="3" height="3" fill={dark ? "#1f2521" : "#cfd8c7"} />
          </pattern>
        </defs>
        <path
          d={STAMP_PATH}
          fill="url(#bpp-linen-3)"
          stroke={dark ? "#36403a" : "#c1ccb7"}
          strokeWidth="1.2"
        />
        <PixelMosaic
          grid={BOTANICAL_GRID}
          offsetX={56}
          offsetY={48}
          cell={6}
          colors={{
            "1": dark ? "#6ee7b7" : "#62b595",
            "2": dark ? "#10b981" : "#258565",
            "3": dark ? "#047857" : "#155742",
            "4": dark ? "#a7f3d0" : "#97d9be",
          }}
        />
      </svg>
    ),
  },
];
