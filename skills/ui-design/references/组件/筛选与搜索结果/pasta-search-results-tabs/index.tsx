// 来源: https://pastaui.com/docs/component/search-results-tabs | 许可证: MIT (syeddhasnainn/pastaui)
// 移植说明: 保留 @solar-icons/react 线性图标与 motion/react layoutId 滑移下划线；图片页签采用离线可用 SVG 样图以避免断图；点击结果在本地回显不跳出页面。

import * as React from "react"
import { BookOpen, Code2, Compass, Layers, Newspaper, Sparkles } from "lucide-react"
import {
  SearchResultsTabs,
  type SearchResultItem,
} from "./search-results-tabs"

function makeArtworkSvg(
  bgA: string,
  bgB: string,
  accent: string,
  shape: "arch" | "grid" | "orb" | "wave" | "bars" | "mono"
) {
  const shapes: Record<typeof shape, string> = {
    arch: `<rect x="70" y="55" width="180" height="220" rx="90" fill="${accent}" opacity="0.28"/><circle cx="160" cy="120" r="36" fill="${accent}" opacity="0.65"/>`,
    grid: `<g stroke="${accent}" stroke-width="2" opacity="0.35"><line x1="60" y1="0" x2="60" y2="300"/><line x1="140" y1="0" x2="140" y2="300"/><line x1="220" y1="0" x2="220" y2="300"/><line x1="0" y1="90" x2="320" y2="90"/><line x1="0" y1="180" x2="320" y2="180"/></g><rect x="85" y="105" width="110" height="60" rx="10" fill="${accent}" opacity="0.72"/>`,
    orb: `<circle cx="160" cy="145" r="78" fill="${accent}" opacity="0.32"/><circle cx="195" cy="115" r="34" fill="${accent}" opacity="0.78"/>`,
    wave: `<path d="M0 190 Q80 120 160 185 T320 165 L320 300 L0 300 Z" fill="${accent}" opacity="0.38"/><path d="M0 225 Q95 170 185 220 T320 205 L320 300 L0 300 Z" fill="${accent}" opacity="0.62"/>`,
    bars: `<rect x="52" y="130" width="38" height="120" rx="8" fill="${accent}" opacity="0.45"/><rect x="108" y="88" width="38" height="162" rx="8" fill="${accent}" opacity="0.72"/><rect x="164" y="112" width="38" height="138" rx="8" fill="${accent}" opacity="0.58"/><rect x="220" y="64" width="38" height="186" rx="8" fill="${accent}" opacity="0.85"/>`,
    mono: `<rect x="44" y="54" width="232" height="16" rx="8" fill="${accent}" opacity="0.75"/><rect x="44" y="92" width="168" height="12" rx="6" fill="${accent}" opacity="0.42"/><rect x="44" y="122" width="204" height="12" rx="6" fill="${accent}" opacity="0.32"/><rect x="44" y="162" width="118" height="44" rx="10" fill="${accent}" opacity="0.65"/>`,
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/></linearGradient></defs><rect width="320" height="260" fill="url(#g)"/>${shapes[shape]}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const DEMO_ITEMS: SearchResultItem[] = [
  {
    id: "w1",
    type: "web",
    source: "Practical Typography",
    url: "https://practicaltypography.com/line-length.html",
    title: "Line Length & Measure in Digital Reading",
    description:
      "Why 45–75 characters per line remains the sweet spot for sustained reading comprehension across desktop and mobile interfaces.",
    icon: <BookOpen className="size-3.5 text-amber-600 dark:text-amber-400" />,
  },
  {
    id: "w2",
    type: "web",
    source: "Radix Primitives",
    url: "https://www.radix-ui.com/primitives/docs/overview/accessibility",
    title: "Accessible Focus Management for Tabbed Interfaces",
    description:
      "Implementation notes on roving tabindex, keyboard navigation, and reduced-motion transitions for modern web components.",
    icon: <Code2 className="size-3.5 text-blue-600 dark:text-blue-400" />,
  },
  {
    id: "w3",
    type: "web",
    source: "Design Systems Repo",
    url: "https://designsystemsrepo.com/tokens/type-scales",
    title: "Modular Type Scales & Optical Sizing Tokens",
    description:
      "A practical catalog of semantic typography tokens combining variable sans-serifs, tabular numerals, and tight display tracking.",
    icon: <Layers className="size-3.5 text-emerald-600 dark:text-emerald-400" />,
  },
  {
    id: "w4",
    type: "web",
    source: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/font-optical-sizing",
    title: "CSS font-optical-sizing & Variable Font Axes",
    description:
      "How browsers interpolate stroke contrast and letter spacing dynamically across display headings and compact UI metadata.",
    icon: <Compass className="size-3.5 text-violet-600 dark:text-violet-400" />,
  },
  {
    id: "i1",
    type: "images",
    source: "Swiss Grid Archive",
    url: "https://example.com/swiss-grid",
    title: "Modular Editorial Grid Study",
    image: makeArtworkSvg("#f4f1ea", "#e4dccb", "#26231f", "grid"),
    imageAlt: "Modular Editorial Grid Study",
    icon: <Layers className="size-3.5" />,
  },
  {
    id: "i2",
    type: "images",
    source: "Type Foundry",
    url: "https://example.com/arch-specimen",
    title: "Geometric Grotesque Specimen",
    image: makeArtworkSvg("#18181b", "#27272a", "#f59e0b", "arch"),
    imageAlt: "Geometric Grotesque Specimen",
    icon: <Sparkles className="size-3.5" />,
  },
  {
    id: "i3",
    type: "images",
    source: "UI Craft",
    url: "https://example.com/scale-bars",
    title: "Harmonic Type Scale Ratios",
    image: makeArtworkSvg("#eef2ff", "#dbeafe", "#2563eb", "bars"),
    imageAlt: "Harmonic Type Scale Ratios",
    icon: <BookOpen className="size-3.5" />,
  },
  {
    id: "i4",
    type: "images",
    source: "Studio Mono",
    url: "https://example.com/mono-layout",
    title: "Monospace Interface Hierarchy",
    image: makeArtworkSvg("#ecfdf5", "#d1fae5", "#047857", "mono"),
    imageAlt: "Monospace Interface Hierarchy",
    icon: <Code2 className="size-3.5" />,
  },
  {
    id: "i5",
    type: "images",
    source: "Color & Form",
    url: "https://example.com/optical-balance",
    title: "Optical Weight & Contrast Study",
    image: makeArtworkSvg("#fdf2f8", "#fce7f3", "#be185d", "orb"),
    imageAlt: "Optical Weight & Contrast Study",
    icon: <Compass className="size-3.5" />,
  },
  {
    id: "i6",
    type: "images",
    source: "Motion Notes",
    url: "https://example.com/easing-wave",
    title: "Spring Easing Curves for Tabs",
    image: makeArtworkSvg("#f5f3ff", "#ede9fe", "#6d28d9", "wave"),
    imageAlt: "Spring Easing Curves for Tabs",
    icon: <Sparkles className="size-3.5" />,
  },
  {
    id: "n1",
    type: "news",
    source: "CSS Weekly",
    url: "https://css-weekly.com/issue-612",
    title: "CSS Text-Box-Trim Reaches Baseline Across Major Engines",
    description:
      "Removing half-leading above and below text boxes finally makes button and badge vertical alignment pixel-accurate without magic padding.",
    publishedLabel: "2 hours ago",
    publishedAt: "2026-11-25T16:00:00Z",
    icon: <Newspaper className="size-3.5 text-sky-600 dark:text-sky-400" />,
  },
  {
    id: "n2",
    type: "news",
    source: "Frontend Focus",
    url: "https://frontendfoc.us/issues/708",
    title: "Inter v4.2 Ships Improved CJK Fallback Metrics & Optical Tuning",
    description:
      "Updated line-height harmonization and tabular figure kerning reduce layout shift in dense data tables and search result cards.",
    publishedLabel: "Yesterday",
    publishedAt: "2026-11-24T12:00:00Z",
    icon: <Sparkles className="size-3.5 text-amber-600 dark:text-amber-400" />,
  },
  {
    id: "n3",
    type: "news",
    source: "Design Engineering",
    url: "https://designengineering.dev/search-ux-2026",
    title: "Why Tabbed Multi-Modal Search Beats Unified Mega-Lists",
    description:
      "Field benchmarks comparing tabbed Web, Image, and News layouts show faster visual scanning when aspect ratios stay consistent per tab.",
    publishedLabel: "3 days ago",
    publishedAt: "2026-11-22T09:30:00Z",
    icon: <Compass className="size-3.5 text-emerald-600 dark:text-emerald-400" />,
  },
]

export default function PastaSearchResultsTabsDemo() {
  const [activeType, setActiveType] =
    React.useState<SearchResultItem["type"]>("web")
  const [openedId, setOpenedId] = React.useState<string | null>(null)

  const openedItem = openedId
    ? DEMO_ITEMS.find((item) => item.id === openedId)
    : null

  return (
    <div className="w-full space-y-3">
      <SearchResultsTabs
        query="design systems typography"
        items={DEMO_ITEMS}
        showTabs
        activeType={activeType}
        onActiveTypeChange={setActiveType}
        onOpen={setOpenedId}
      />
      {openedItem && (
        <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          <span className="truncate">
            Opened:{" "}
            <strong className="font-medium text-foreground">
              {openedItem.title}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setOpenedId(null)}
            className="ml-2 shrink-0 cursor-pointer text-xs underline hover:text-foreground"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  )
}
