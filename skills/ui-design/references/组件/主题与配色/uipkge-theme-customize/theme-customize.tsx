import * as React from "react"
import {
  Check,
  Copy,
  Download,
  Monitor,
  Moon,
  Palette,
  Pipette,
  RotateCcw,
  Shuffle,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/ui/button"
import { Slider } from "./slider"

export type Mode = "light" | "dark" | "system"
export type PresetKey =
  | "neutral"
  | "zinc"
  | "slate"
  | "stone"
  | "rose"
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "custom"
export type ThemeKey =
  | "newyear"
  | "sunset"
  | "cyberpunk"
  | "forest"
  | "ocean"
  | "pastel"
  | "mono"
  | "brutalist"
  | "notebook"
  | "caffeine"
  | "midnight"
  | "mocha"
  | "retro"
  | "tangerine"
  | "quartz"
  | "cosmic"
  | "sage"
  | "marble"
  | "ember"
  | "amethyst"
  | "rainfall"
  | "peach"
  | "tropical"
  | "vintage"
export type FontKey = "sans" | "serif" | "mono"
export type TintKey = "pure" | "cool" | "warm"

interface Preset {
  key: PresetKey
  label: string
  swatch: string
  light: { primary: string; primaryForeground: string; ring: string }
  dark: { primary: string; primaryForeground: string; ring: string }
}

function mkPreset(
  key: PresetKey,
  label: string,
  hue: number,
  l = 0.6,
  c = 0.2,
  fg = "oklch(0.985 0 0)",
): Preset {
  const swatch = `oklch(${l} ${c} ${hue})`
  return {
    key,
    label,
    swatch,
    light: { primary: swatch, primaryForeground: fg, ring: swatch },
    dark: { primary: swatch, primaryForeground: fg, ring: swatch },
  }
}

export const PRESETS: Preset[] = [
  // Greyscale family
  {
    key: "neutral",
    label: "Neutral",
    swatch: "oklch(0.205 0 0)",
    light: {
      primary: "oklch(0.205 0 0)",
      primaryForeground: "oklch(0.985 0 0)",
      ring: "oklch(0.708 0 0)",
    },
    dark: {
      primary: "oklch(0.922 0 0)",
      primaryForeground: "oklch(0.205 0 0)",
      ring: "oklch(0.556 0 0)",
    },
  },
  {
    key: "zinc",
    label: "Zinc",
    swatch: "oklch(0.21 0.006 285.885)",
    light: {
      primary: "oklch(0.21 0.006 285.885)",
      primaryForeground: "oklch(0.985 0 0)",
      ring: "oklch(0.705 0.015 286.067)",
    },
    dark: {
      primary: "oklch(0.92 0.004 286.32)",
      primaryForeground: "oklch(0.21 0.006 285.885)",
      ring: "oklch(0.552 0.016 285.938)",
    },
  },
  {
    key: "slate",
    label: "Slate",
    swatch: "oklch(0.21 0.034 264.665)",
    light: {
      primary: "oklch(0.21 0.034 264.665)",
      primaryForeground: "oklch(0.985 0 0)",
      ring: "oklch(0.554 0.046 257.417)",
    },
    dark: {
      primary: "oklch(0.929 0.013 255.508)",
      primaryForeground: "oklch(0.21 0.034 264.665)",
      ring: "oklch(0.554 0.046 257.417)",
    },
  },
  {
    key: "stone",
    label: "Stone",
    swatch: "oklch(0.216 0.006 56.043)",
    light: {
      primary: "oklch(0.216 0.006 56.043)",
      primaryForeground: "oklch(0.985 0.001 106.423)",
      ring: "oklch(0.553 0.013 58.071)",
    },
    dark: {
      primary: "oklch(0.923 0.003 48.717)",
      primaryForeground: "oklch(0.216 0.006 56.043)",
      ring: "oklch(0.553 0.013 58.071)",
    },
  },
  // Warm
  mkPreset("rose", "Rose", 16.439, 0.645, 0.246),
  mkPreset("red", "Red", 27.325, 0.637, 0.237),
  mkPreset("orange", "Orange", 47.604, 0.705, 0.213),
  mkPreset("amber", "Amber", 70.08, 0.769, 0.188),
  mkPreset("yellow", "Yellow", 95.277, 0.795, 0.184, "oklch(0.286 0.066 53.813)"),
  // Greens
  mkPreset("lime", "Lime", 130.85, 0.768, 0.233, "oklch(0.274 0.072 132.109)"),
  mkPreset("emerald", "Emerald", 162.48, 0.696, 0.17),
  mkPreset("teal", "Teal", 184.704, 0.704, 0.14, "oklch(0.984 0.014 180.72)"),
  // Cool
  mkPreset("cyan", "Cyan", 221.723, 0.715, 0.143, "oklch(0.302 0.056 229.695)"),
  mkPreset("sky", "Sky", 235.711, 0.685, 0.169),
  mkPreset("blue", "Blue", 264.376, 0.546, 0.245),
  mkPreset("indigo", "Indigo", 277.117, 0.511, 0.262),
  // Purples
  mkPreset("violet", "Violet", 293.009, 0.541, 0.281),
  mkPreset("purple", "Purple", 303.9, 0.558, 0.288),
  mkPreset("fuchsia", "Fuchsia", 322.16, 0.667, 0.295),
  mkPreset("pink", "Pink", 354.308, 0.656, 0.241),
]

type CategoryKey = "featured" | "editorial" | "bold" | "cool" | "soft"

export interface ThemePreset {
  key: ThemeKey
  label: string
  category: CategoryKey
  mode: Mode
  color: PresetKey
  tint: TintKey
  font: FontKey
  radius: number
}

const CATEGORY_LABELS: Record<CategoryKey, string> = {
  featured: "Featured",
  editorial: "Editorial",
  bold: "Bold",
  cool: "Cool",
  soft: "Soft",
}

export const THEMES: ThemePreset[] = [
  {
    key: "newyear",
    label: "New Year",
    category: "featured",
    mode: "dark",
    color: "amber",
    tint: "warm",
    font: "serif",
    radius: 0.75,
  },
  {
    key: "sunset",
    label: "Sunset",
    category: "featured",
    mode: "light",
    color: "orange",
    tint: "warm",
    font: "sans",
    radius: 0.625,
  },
  {
    key: "cyberpunk",
    label: "Cyberpunk",
    category: "featured",
    mode: "dark",
    color: "fuchsia",
    tint: "cool",
    font: "mono",
    radius: 0.125,
  },
  {
    key: "forest",
    label: "Forest",
    category: "featured",
    mode: "light",
    color: "emerald",
    tint: "warm",
    font: "serif",
    radius: 0.5,
  },
  {
    key: "ocean",
    label: "Ocean",
    category: "featured",
    mode: "dark",
    color: "cyan",
    tint: "cool",
    font: "sans",
    radius: 0.5,
  },
  {
    key: "pastel",
    label: "Pastel",
    category: "featured",
    mode: "light",
    color: "rose",
    tint: "pure",
    font: "sans",
    radius: 0.875,
  },
  {
    key: "mono",
    label: "Mono",
    category: "editorial",
    mode: "light",
    color: "neutral",
    tint: "pure",
    font: "mono",
    radius: 0,
  },
  {
    key: "brutalist",
    label: "Brutalist",
    category: "editorial",
    mode: "light",
    color: "neutral",
    tint: "pure",
    font: "mono",
    radius: 0,
  },
  {
    key: "notebook",
    label: "Notebook",
    category: "editorial",
    mode: "light",
    color: "stone",
    tint: "warm",
    font: "serif",
    radius: 0.25,
  },
  {
    key: "vintage",
    label: "Vintage",
    category: "editorial",
    mode: "light",
    color: "amber",
    tint: "warm",
    font: "serif",
    radius: 0.375,
  },
  {
    key: "caffeine",
    label: "Caffeine",
    category: "editorial",
    mode: "light",
    color: "orange",
    tint: "warm",
    font: "serif",
    radius: 0.5,
  },
  {
    key: "marble",
    label: "Marble",
    category: "editorial",
    mode: "light",
    color: "stone",
    tint: "pure",
    font: "serif",
    radius: 0.25,
  },
  {
    key: "retro",
    label: "Retro",
    category: "bold",
    mode: "dark",
    color: "lime",
    tint: "cool",
    font: "mono",
    radius: 0,
  },
  {
    key: "tangerine",
    label: "Tangerine",
    category: "bold",
    mode: "light",
    color: "orange",
    tint: "pure",
    font: "sans",
    radius: 0.75,
  },
  {
    key: "ember",
    label: "Ember",
    category: "bold",
    mode: "dark",
    color: "red",
    tint: "warm",
    font: "sans",
    radius: 0.375,
  },
  {
    key: "tropical",
    label: "Tropical",
    category: "bold",
    mode: "light",
    color: "teal",
    tint: "cool",
    font: "sans",
    radius: 0.625,
  },
  {
    key: "midnight",
    label: "Midnight",
    category: "cool",
    mode: "dark",
    color: "indigo",
    tint: "cool",
    font: "sans",
    radius: 0.5,
  },
  {
    key: "cosmic",
    label: "Cosmic",
    category: "cool",
    mode: "dark",
    color: "violet",
    tint: "cool",
    font: "sans",
    radius: 0.625,
  },
  {
    key: "rainfall",
    label: "Rainfall",
    category: "cool",
    mode: "dark",
    color: "sky",
    tint: "cool",
    font: "sans",
    radius: 0.5,
  },
  {
    key: "amethyst",
    label: "Amethyst",
    category: "cool",
    mode: "dark",
    color: "purple",
    tint: "cool",
    font: "sans",
    radius: 0.625,
  },
  {
    key: "sage",
    label: "Sage",
    category: "soft",
    mode: "light",
    color: "emerald",
    tint: "warm",
    font: "serif",
    radius: 0.75,
  },
  {
    key: "peach",
    label: "Peach",
    category: "soft",
    mode: "light",
    color: "amber",
    tint: "warm",
    font: "sans",
    radius: 0.875,
  },
  {
    key: "quartz",
    label: "Quartz",
    category: "soft",
    mode: "light",
    color: "violet",
    tint: "cool",
    font: "sans",
    radius: 0.875,
  },
  {
    key: "mocha",
    label: "Mocha",
    category: "soft",
    mode: "light",
    color: "rose",
    tint: "warm",
    font: "serif",
    radius: 0.5,
  },
]

export const FONTS: { key: FontKey; label: string; stack: string }[] = [
  { key: "sans", label: "Sans", stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif' },
  { key: "serif", label: "Serif", stack: '"Source Serif Pro", ui-serif, Georgia, serif' },
  { key: "mono", label: "Mono", stack: '"JetBrains Mono", ui-monospace, monospace' },
]

export const TINTS: { key: TintKey; label: string; light: string; dark: string }[] = [
  { key: "pure", label: "Pure", light: "oklch(1 0 0)", dark: "oklch(0.145 0 0)" },
  { key: "cool", label: "Cool", light: "oklch(0.99 0.005 240)", dark: "oklch(0.16 0.008 250)" },
  { key: "warm", label: "Warm", light: "oklch(0.99 0.005 70)", dark: "oklch(0.16 0.008 60)" },
]

const modes: { value: Mode; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

export interface ThemeTokenState {
  mode: Mode
  preset: PresetKey
  customColor: string
  font: FontKey
  tint: TintKey
  radius: number
  isDark: boolean
  activeTheme: ThemePreset | null
  cssVars: React.CSSProperties
}

const LIGHT_BASE_VARS: Record<string, string> = {
  "--foreground": "oklch(0.145 0 0)",
  "--card": "oklch(1 0 0)",
  "--card-foreground": "oklch(0.145 0 0)",
  "--popover": "oklch(1 0 0)",
  "--popover-foreground": "oklch(0.145 0 0)",
  "--secondary": "oklch(0.97 0 0)",
  "--secondary-foreground": "oklch(0.205 0 0)",
  "--muted": "oklch(0.97 0 0)",
  "--muted-foreground": "oklch(0.556 0 0)",
  "--accent": "oklch(0.97 0 0)",
  "--accent-foreground": "oklch(0.205 0 0)",
  "--border": "oklch(0.922 0 0)",
  "--input": "oklch(0.922 0 0)",
}

const DARK_BASE_VARS: Record<string, string> = {
  "--foreground": "oklch(0.985 0 0)",
  "--card": "oklch(0.205 0 0)",
  "--card-foreground": "oklch(0.985 0 0)",
  "--popover": "oklch(0.205 0 0)",
  "--popover-foreground": "oklch(0.985 0 0)",
  "--secondary": "oklch(0.269 0 0)",
  "--secondary-foreground": "oklch(0.985 0 0)",
  "--muted": "oklch(0.269 0 0)",
  "--muted-foreground": "oklch(0.708 0 0)",
  "--accent": "oklch(0.269 0 0)",
  "--accent-foreground": "oklch(0.985 0 0)",
  "--border": "oklch(1 0 0 / 10%)",
  "--input": "oklch(1 0 0 / 15%)",
}

export function buildScopedVars(
  preset: PresetKey,
  customColor: string,
  font: FontKey,
  tint: TintKey,
  radius: number,
  isDark: boolean,
): React.CSSProperties {
  const found = PRESETS.find((p) => p.key === preset) ?? PRESETS[0]
  const tokens = isDark ? found.dark : found.light
  const tintItem = TINTS.find((x) => x.key === tint) ?? TINTS[0]
  const fontItem = FONTS.find((x) => x.key === font) ?? FONTS[0]

  const primary = preset === "custom" ? customColor : tokens.primary
  const primaryForeground =
    preset === "custom" ? "oklch(0.985 0 0)" : tokens.primaryForeground
  const ring = preset === "custom" ? customColor : tokens.ring

  return {
    ...(isDark ? DARK_BASE_VARS : LIGHT_BASE_VARS),
    "--background": isDark ? tintItem.dark : tintItem.light,
    "--primary": primary,
    "--primary-foreground": primaryForeground,
    "--ring": ring,
    "--radius": `${radius}rem`,
    "--font-sans": fontItem.stack,
    fontFamily: fontItem.stack,
  } as React.CSSProperties
}

export interface ThemeCustomizeProps {
  defaultOpen?: boolean
  mode: Mode
  onModeChange: (mode: Mode) => void
  preset: PresetKey
  onPresetChange: (preset: PresetKey) => void
  customColor: string
  onCustomColorChange: (color: string) => void
  font: FontKey
  onFontChange: (font: FontKey) => void
  tint: TintKey
  onTintChange: (tint: TintKey) => void
  radius: number
  onRadiusChange: (radius: number) => void
  isDark: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ThemeCustomizeTrigger({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-2"
      aria-expanded={open}
      aria-controls="uipkge-theme-customize-sheet"
      onClick={onToggle}
    >
      <Palette className="size-4" />
      <span>Customize</span>
      <kbd className="bg-muted text-muted-foreground rounded px-1 py-0.5 text-xs font-medium">
        ⌘J
      </kbd>
    </Button>
  )
}

export function ThemeCustomizeSheet({
  mode,
  onModeChange,
  preset,
  onPresetChange,
  customColor,
  onCustomColorChange,
  font,
  onFontChange,
  tint,
  onTintChange,
  radius,
  onRadiusChange,
  isDark,
  open,
  onOpenChange,
}: Omit<ThemeCustomizeProps, "defaultOpen">) {
  const [copied, setCopied] = React.useState(false)
  const [exported, setExported] = React.useState(false)
  const [themeSearch, setThemeSearch] = React.useState("")

  const activeTheme = React.useMemo<ThemePreset | null>(() => {
    // Radius isn't part of the preset signature (stays user-controlled).
    return (
      THEMES.find(
        (t) => t.mode === mode && t.color === preset && t.tint === tint && t.font === font,
      ) ?? null
    )
  }, [mode, preset, tint, font])

  const filteredThemes = React.useMemo(() => {
    const q = themeSearch.trim().toLowerCase()
    if (!q) return THEMES
    return THEMES.filter(
      (t) => t.label.toLowerCase().includes(q) || t.key.includes(q),
    )
  }, [themeSearch])

  const themesByCategory = React.useMemo<
    { key: CategoryKey; label: string; items: ThemePreset[] }[]
  >(() => {
    const order: CategoryKey[] = ["featured", "editorial", "bold", "cool", "soft"]
    return order
      .map((c) => ({
        key: c,
        label: CATEGORY_LABELS[c],
        items: filteredThemes.filter((t) => t.category === c),
      }))
      .filter((g) => g.items.length > 0)
  }, [filteredThemes])

  function applyTheme(t: ThemePreset) {
    onModeChange(t.mode)
    onPresetChange(t.color)
    onTintChange(t.tint)
    onFontChange(t.font)
  }

  function applyRandomTheme() {
    const candidates = THEMES.filter((t) => t.key !== activeTheme?.key)
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    if (pick) applyTheme(pick)
  }

  function reset() {
    onModeChange("system")
    onPresetChange("neutral")
    onCustomColorChange("#ec4899")
    onFontChange("sans")
    onTintChange("pure")
    onRadiusChange(0.3)
    setThemeSearch("")
  }

  function buildCss(): string {
    const found = PRESETS.find((p) => p.key === preset) ?? PRESETS[0]
    const isCustom = preset === "custom"
    const tokens = isDark ? found.dark : found.light
    const t = TINTS.find((x) => x.key === tint) ?? TINTS[0]
    const f = FONTS.find((x) => x.key === font) ?? FONTS[0]
    const primary = isCustom ? customColor : tokens.primary
    const primaryFg = isCustom ? "oklch(0.985 0 0)" : tokens.primaryForeground
    const ring = isCustom ? customColor : tokens.ring
    return `:root {
  --background: ${isDark ? t.dark : t.light};
  --primary: ${primary};
  --primary-foreground: ${primaryFg};
  --ring: ${ring};
  --radius: ${radius}rem;
  --font-sans: ${f.stack};
}`
  }

  async function copyCss() {
    const css = buildCss()
    try {
      await navigator.clipboard.writeText(css)
    } catch {
      // Fallback when clipboard permission is unavailable
      try {
        const ta = document.createElement("textarea")
        ta.value = css
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      } catch {
        // ignore
      }
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  function exportJson() {
    try {
      const blob = new Blob(
        [
          JSON.stringify(
            { preset, customColor, font, tint, radius, css: buildCss() },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      )
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "theme.json"
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // ignore
    }
    setExported(true)
    window.setTimeout(() => setExported(false), 1600)
  }

  return (
    <>
      {/* Contained backdrop overlay */}
      <div
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
        className={[
          "absolute inset-0 z-20 bg-black/45 transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
      />

      {/* Contained right slide-over Sheet */}
      <aside
        id="uipkge-theme-customize-sheet"
        data-slot="theme-customize-sheet"
        role="region"
        aria-label="Customize theme"
        aria-hidden={!open}
        className={[
          "bg-background text-foreground absolute inset-y-0 right-0 z-30 flex w-[min(100%,25rem)] flex-col gap-0 border-l shadow-xl transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "pointer-events-none translate-x-full",
        ].join(" ")}
      >
        {/* Sheet Header */}
        <div className="relative flex flex-col gap-1.5 border-b px-5 py-4">
          <button
            type="button"
            aria-label="Close customizer"
            onClick={() => onOpenChange(false)}
            className="ring-offset-background focus:ring-ring absolute top-4 right-4 cursor-pointer rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
          >
            <X className="size-4" />
          </button>

          <div className="flex items-center justify-between gap-3 pr-7">
            <h2 className="text-foreground flex items-center gap-2 text-base font-semibold">
              <Palette className="size-4" /> Customize
            </h2>
            {/* Active theme chip */}
            {activeTheme ? (
              <span className="bg-muted text-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">
                <span
                  className="size-2 rounded-full shadow-2xs"
                  style={{
                    background: PRESETS.find((p) => p.key === activeTheme.color)
                      ?.swatch,
                  }}
                />
                {activeTheme.label}
              </span>
            ) : (
              <span className="text-muted-foreground bg-muted/50 rounded-full px-2 py-0.5 text-xs font-medium">
                Custom
              </span>
            )}
          </div>
          <p className="text-muted-foreground text-xs">
            Live-edit tokens. Changes write to{" "}
            <code className="font-mono">:root</code> and persist locally.
          </p>
          {/* Quick actions */}
          <div className="mt-1.5 flex gap-2">
            <Button
              variant="outline"
              size="xs"
              className="gap-1.5"
              onClick={applyRandomTheme}
            >
              <Shuffle className="size-3" /> Surprise me
            </Button>
          </div>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-6">
            {/* Curated themes */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  Themes
                </span>
                <span className="text-muted-foreground text-xs">
                  {filteredThemes.length}
                  {themeSearch && <span> / {THEMES.length}</span>} presets
                </span>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <input
                  value={themeSearch}
                  onChange={(e) => setThemeSearch(e.target.value)}
                  type="search"
                  placeholder="Search themes..."
                  aria-label="Search themes"
                  className="border-input bg-background focus-visible:ring-ring h-8 w-full rounded-md border pr-2 pl-7 text-xs outline-none focus-visible:ring-2"
                />
                <svg
                  viewBox="0 0 24 24"
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>

              {/* Categorized groups */}
              <div className="space-y-4">
                {themesByCategory.map((group) => (
                  <div key={group.key}>
                    <div className="text-muted-foreground/70 mb-1.5 text-xs font-medium tracking-wider uppercase">
                      {group.label}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {group.items.map((t) => {
                        const tintObj = TINTS.find((x) => x.key === t.tint)
                        const swatch = PRESETS.find(
                          (p) => p.key === t.color,
                        )?.swatch
                        const fontStack = FONTS.find(
                          (f) => f.key === t.font,
                        )?.stack
                        return (
                          <button
                            key={t.key}
                            type="button"
                            title={`${t.mode} · ${t.color} · ${t.font} · r=${t.radius}`}
                            aria-pressed={activeTheme?.key === t.key}
                            className={[
                              "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-[box-shadow,transform]",
                              activeTheme?.key === t.key
                                ? "ring-ring ring-offset-background border-transparent ring-2 ring-offset-2"
                                : "hover:scale-[1.03] hover:shadow-md",
                            ].join(" ")}
                            onClick={() => applyTheme(t)}
                          >
                            {/* Mini-preview window */}
                            <div
                              className="relative h-14 px-2 py-1.5"
                              style={{
                                background: tintObj
                                  ? t.mode === "dark"
                                    ? tintObj.dark
                                    : tintObj.light
                                  : undefined,
                                color:
                                  t.mode === "dark"
                                    ? "oklch(0.985 0 0)"
                                    : "oklch(0.205 0 0)",
                              }}
                            >
                              {/* Top row: dots + brand swatch */}
                              <div className="flex items-center justify-between">
                                <div className="flex gap-0.5">
                                  <span
                                    className="size-1.5 rounded-full opacity-40"
                                    style={{ background: "currentColor" }}
                                  />
                                  <span
                                    className="size-1.5 rounded-full opacity-25"
                                    style={{ background: "currentColor" }}
                                  />
                                  <span
                                    className="size-1.5 rounded-full opacity-15"
                                    style={{ background: "currentColor" }}
                                  />
                                </div>
                                <span
                                  className="size-2 rounded-full shadow-2xs"
                                  style={{ background: swatch }}
                                />
                              </div>
                              {/* Mini button + chip preview */}
                              <div className="mt-2 flex items-center gap-1">
                                <span
                                  className="inline-block h-3 px-1.5 text-[10px] leading-3 font-semibold"
                                  style={{
                                    background: swatch,
                                    color: "oklch(0.985 0 0)",
                                    borderRadius: `${Math.min(t.radius, 0.5)}rem`,
                                    fontFamily: fontStack,
                                  }}
                                >
                                  Aa
                                </span>
                                <span
                                  className="block h-1 flex-1 rounded-full opacity-30"
                                  style={{ background: "currentColor" }}
                                />
                              </div>
                              {/* Lower text bar */}
                              <div className="mt-1.5 flex gap-1">
                                <span
                                  className="block h-0.5 w-3 rounded-full opacity-20"
                                  style={{ background: "currentColor" }}
                                />
                                <span
                                  className="block h-0.5 w-5 rounded-full opacity-15"
                                  style={{ background: "currentColor" }}
                                />
                              </div>
                            </div>
                            {/* Label strip */}
                            <div className="bg-muted/40 flex items-center justify-between px-2 py-1">
                              <span className="truncate text-xs leading-none font-medium">
                                {t.label}
                              </span>
                              {activeTheme?.key === t.key && (
                                <Check className="text-primary size-3 shrink-0" />
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                {filteredThemes.length === 0 && (
                  <div className="text-muted-foreground py-6 text-center text-xs">
                    No themes match &ldquo;
                    <span className="font-mono">{themeSearch}</span>&rdquo;
                  </div>
                )}
              </div>
            </div>

            {/* Mode */}
            <div>
              <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                Mode
              </div>
              <div className="bg-muted/50 grid grid-cols-3 gap-1 rounded-md p-1">
                {modes.map((m) => {
                  const Icon = m.icon
                  return (
                    <button
                      key={m.value}
                      type="button"
                      aria-pressed={mode === m.value}
                      className={[
                        "flex cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium transition-colors",
                        mode === m.value
                          ? "bg-background shadow-sm"
                          : "text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                      onClick={() => onModeChange(m.value)}
                    >
                      <Icon className="size-3.5" />
                      {m.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Color */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  Color
                </span>
                <span className="text-muted-foreground text-xs">
                  {PRESETS.length} options
                </span>
              </div>
              <div className="grid grid-cols-10 gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    aria-label={p.label}
                    aria-pressed={preset === p.key}
                    title={p.label}
                    className={[
                      "group ring-offset-background relative aspect-square cursor-pointer rounded-md transition-transform",
                      preset === p.key
                        ? "ring-ring ring-2 ring-offset-2"
                        : "hover:scale-110",
                    ].join(" ")}
                    style={{ background: p.swatch }}
                    onClick={() => onPresetChange(p.key)}
                  >
                    {preset === p.key && (
                      <Check className="absolute inset-0 m-auto size-3 text-white mix-blend-difference" />
                    )}
                  </button>
                ))}

                {/* Custom color slot */}
                <label
                  className={[
                    "relative flex aspect-square cursor-pointer items-center justify-center rounded-md border transition-transform",
                    preset === "custom"
                      ? "ring-ring ring-offset-background border-transparent ring-2 ring-offset-2"
                      : "border-dashed hover:scale-110",
                  ].join(" ")}
                  style={preset === "custom" ? { background: customColor } : {}}
                  aria-label="Custom color"
                  title="Custom color"
                >
                  <input
                    type="color"
                    value={customColor}
                    className="sr-only"
                    onChange={(e) => {
                      onCustomColorChange(e.target.value)
                      onPresetChange("custom")
                    }}
                  />
                  {preset !== "custom" ? (
                    <Pipette className="text-muted-foreground size-3" />
                  ) : (
                    <Check className="size-3 text-white mix-blend-difference" />
                  )}
                </label>
              </div>
            </div>

            {/* Surface tint */}
            <div>
              <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                Surface
              </div>
              <div className="bg-muted/50 grid grid-cols-3 gap-1 rounded-md p-1">
                {TINTS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    aria-pressed={tint === t.key}
                    className={[
                      "cursor-pointer rounded px-2 py-1.5 text-xs font-medium transition-colors",
                      tint === t.key
                        ? "bg-background shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                    onClick={() => onTintChange(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Font */}
            <div>
              <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                Font
              </div>
              <div className="bg-muted/50 grid grid-cols-3 gap-1 rounded-md p-1">
                {FONTS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={font === f.key}
                    className={[
                      "cursor-pointer rounded px-2 py-1.5 text-xs font-medium transition-colors",
                      font === f.key
                        ? "bg-background shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                    style={{ fontFamily: f.stack }}
                    onClick={() => onFontChange(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Radius */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                  Radius
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  {radius.toFixed(2)}rem
                </span>
              </div>
              <Slider
                value={[radius]}
                min={0}
                max={1}
                step={0.05}
                onValueChange={([v]) => onRadiusChange(v)}
              />
              <div className="text-muted-foreground mt-1 flex justify-between text-xs">
                <span>0</span>
                <span>0.5</span>
                <span>1</span>
              </div>
            </div>

            {/* Live preview */}
            <div>
              <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                Preview
              </div>
              <div className="bg-card space-y-2.5 rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <Button size="sm" className="text-xs">
                    Primary
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    Outline
                  </Button>
                  <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-xs font-medium">
                    Badge
                  </span>
                </div>
                <div className="ring-ring/40 bg-background border-input flex h-8 items-center rounded-md border px-2 text-xs focus-within:ring-2">
                  Input sample
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions (sticky bottom) */}
        <div className="bg-background/95 flex gap-2 border-t px-5 py-3 backdrop-blur">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={reset}
          >
            <RotateCcw className="size-3.5" /> Reset
          </Button>
          <Button
            aria-label="Download attachment"
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={exportJson}
          >
            <Download className="size-3.5" />
            {exported ? "Saved" : "Export"}
          </Button>
          <Button
            variant="default"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={copyCss}
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? "Copied" : "Copy CSS"}
          </Button>
        </div>
      </aside>
    </>
  )
}
