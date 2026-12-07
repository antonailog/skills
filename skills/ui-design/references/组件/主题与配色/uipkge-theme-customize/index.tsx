// 来源：https://uipkge.dev/blocks/theme-customize（https://uipkge.dev/r/react/theme-customize.json），许可证：MIT（uday-a/uipkge-registry）
// 移植改动：1) 去掉 next-themes 与 localStorage 持久化，改为本地 state（System 模式监听页面 html.dark）；2) 所有 CSS 变量与明暗态作用域收口在 Demo 卡片容器内，不污染宿主页面 :root；3) 将视口级 Radix Sheet 抽屉与全局 window 快捷键改为容器内 absolute 滑出抽屉与容器局部按键处理，避免候选页多卡冲突；4) 抽屉默认展开以便直接浏览与试用，关闭后可在迷你页顶栏点击 Customize 按钮再次打开。
import * as React from "react"
import { Button } from "@/ui/button"
import {
  PRESETS,
  THEMES,
  ThemeCustomizeSheet,
  ThemeCustomizeTrigger,
  buildScopedVars,
  type FontKey,
  type Mode,
  type PresetKey,
  type TintKey,
} from "./theme-customize"

function useHostDark(): boolean {
  const [hostDark, setHostDark] = React.useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false,
  )

  React.useEffect(() => {
    if (typeof document === "undefined") return
    const el = document.documentElement
    const update = () => setHostDark(el.classList.contains("dark"))
    const mo = new MutationObserver(update)
    mo.observe(el, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [])

  return hostDark
}

export default function UipkgeThemeCustomizeDemo() {
  const hostDark = useHostDark()
  const [mode, setMode] = React.useState<Mode>("light")
  const [preset, setPreset] = React.useState<PresetKey>("orange")
  const [customColor, setCustomColor] = React.useState("#ec4899")
  const [font, setFont] = React.useState<FontKey>("sans")
  const [tint, setTint] = React.useState<TintKey>("warm")
  const [radius, setRadius] = React.useState(0.5)
  const [sheetOpen, setSheetOpen] = React.useState(true)

  const isDark = mode === "dark" || (mode === "system" && hostDark)

  const scopedStyle = React.useMemo(
    () => buildScopedVars(preset, customColor, font, tint, radius, isDark),
    [preset, customColor, font, tint, radius, isDark],
  )

  const activeTheme = React.useMemo(
    () =>
      THEMES.find(
        (t) =>
          t.mode === mode &&
          t.color === preset &&
          t.tint === tint &&
          t.font === font,
      ) ?? null,
    [mode, preset, tint, font],
  )

  const activeSwatch =
    preset === "custom"
      ? customColor
      : (PRESETS.find((p) => p.key === preset)?.swatch ?? PRESETS[0].swatch)

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
      e.preventDefault()
      setSheetOpen((v) => !v)
    } else if (e.key === "Escape" && sheetOpen) {
      e.stopPropagation()
      setSheetOpen(false)
    }
  }

  return (
    <div
      data-slot="theme-customize"
      onKeyDown={handleContainerKeyDown}
      style={scopedStyle}
      className={[
        isDark ? "dark" : "",
        "bg-background text-foreground relative h-[560px] w-full overflow-hidden rounded-xl border shadow-sm transition-[background-color,color] duration-200",
      ].join(" ")}
    >
      {/* Original demo page shell (reflects live theme tokens) */}
      <div className="flex h-full flex-col">
        <header className="border-border flex items-center justify-between border-b px-5 py-3.5">
          <h1 className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            theme-customize demo
          </h1>
          <ThemeCustomizeTrigger
            open={sheetOpen}
            onToggle={() => setSheetOpen((v) => !v)}
          />
        </header>

        <main className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">
            <div className="bg-card space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">Live Theme Canvas</div>
                  <p className="text-muted-foreground text-xs">
                    Click Customize or tweak tokens inside the drawer to see real-time updates.
                  </p>
                </div>
                <span className="bg-primary/10 text-primary inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: activeSwatch }}
                  />
                  {activeTheme ? activeTheme.label : "Custom"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={() => setSheetOpen(true)}>
                  Open Customizer
                </Button>
                <Button size="sm" variant="outline">
                  Secondary Action
                </Button>
                <Button size="sm" variant="secondary">
                  Subtle
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card space-y-1.5 rounded-lg border p-3.5">
                <div className="text-muted-foreground text-xs uppercase">
                  Active Mode
                </div>
                <div className="text-base font-semibold capitalize">{mode}</div>
                <div className="text-muted-foreground text-xs">
                  Surface: <span className="capitalize">{tint}</span> · Font:{" "}
                  <span className="capitalize">{font}</span>
                </div>
              </div>
              <div className="bg-card space-y-1.5 rounded-lg border p-3.5">
                <div className="text-muted-foreground text-xs uppercase">
                  Border Radius
                </div>
                <div className="font-mono text-base font-semibold">
                  {radius.toFixed(2)}rem
                </div>
                <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full transition-all"
                    style={{ width: `${Math.round(radius * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-card space-y-2 rounded-lg border p-4">
              <div className="text-xs font-medium">Sample Input & Typography</div>
              <div className="ring-ring/40 bg-background border-input flex h-9 items-center rounded-md border px-3 text-xs focus-within:ring-2">
                Tokens update --primary, --background, --radius, and --font-sans.
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed">
                The quick brown fox jumps over the lazy dog. 0123456789
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* Right-side Theme Customizer Drawer */}
      <ThemeCustomizeSheet
        mode={mode}
        onModeChange={setMode}
        preset={preset}
        onPresetChange={setPreset}
        customColor={customColor}
        onCustomColorChange={setCustomColor}
        font={font}
        onFontChange={setFont}
        tint={tint}
        onTintChange={setTint}
        radius={radius}
        onRadiusChange={setRadius}
        isDark={isDark}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  )
}
