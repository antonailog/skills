// 来源：https://tweakcn.com/editor/theme（jnsahaj/tweakcn）| 许可证：Apache-2.0
// 移植改动：剥离 useTheme 与 Revola 全局弹窗，默认直接展示完整 WCAG 对比度诊断面板并通过 VariantTabs 支持「内联面板 / 弹窗触发态」切换（弹窗改为框内 absolute 遮罩，不抢全局 Esc）；将原 md:flex 工具栏改为常显适配 640px 候选卡片；使用 culori 同步计算首帧比值并补充 AA/AAA 等级标签

"use client";

// @ts-expect-error -- culori does not bundle TypeScript declarations (@types/culori not installed)
import * as culori from "culori";
import { AlertTriangle, Check, Contrast, Moon, Sun, X } from "lucide-react";
import { useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { ScrollArea } from "@/ui/scroll-area";
import { Separator } from "@/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

type ThemeStyleProps = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  popover: string;
  "popover-foreground": string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  "accent-foreground": string;
  destructive: string;
  "destructive-foreground": string;
  sidebar: string;
  "sidebar-foreground": string;
  "sidebar-primary": string;
  "sidebar-primary-foreground": string;
  "sidebar-accent": string;
  "sidebar-accent-foreground": string;
};

type SampleTheme = {
  id: string;
  label: string;
  light: ThemeStyleProps;
  dark: ThemeStyleProps;
};

const SAMPLE_THEMES: SampleTheme[] = [
  {
    id: "bubblegum",
    label: "Bubblegum（含不达标示例）",
    light: {
      background: "#f6e6ee",
      foreground: "#5b5b5b",
      card: "#fdedc9",
      "card-foreground": "#5b5b5b",
      popover: "#ffffff",
      "popover-foreground": "#5b5b5b",
      primary: "#d04f99",
      "primary-foreground": "#ffffff",
      secondary: "#8acfd1",
      "secondary-foreground": "#333333",
      muted: "#b2e1eb",
      "muted-foreground": "#7a7a7a",
      accent: "#fbe2a7",
      "accent-foreground": "#333333",
      destructive: "#f96f70",
      "destructive-foreground": "#ffffff",
      sidebar: "#f8d8ea",
      "sidebar-foreground": "#333333",
      "sidebar-primary": "#ec4899",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#f9a8d4",
      "sidebar-accent-foreground": "#333333",
    },
    dark: {
      background: "#12242e",
      foreground: "#f3e3ea",
      card: "#1c2e38",
      "card-foreground": "#f3e3ea",
      popover: "#1c2e38",
      "popover-foreground": "#f3e3ea",
      primary: "#fbe2a7",
      "primary-foreground": "#12242e",
      secondary: "#e4a2b1",
      "secondary-foreground": "#12242e",
      muted: "#24272b",
      "muted-foreground": "#e4a2b1",
      accent: "#c67b96",
      "accent-foreground": "#f3e3ea",
      destructive: "#e35ea4",
      "destructive-foreground": "#12242e",
      sidebar: "#101f28",
      "sidebar-foreground": "#f3f4f6",
      "sidebar-primary": "#ec4899",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#f9a8d4",
      "sidebar-accent-foreground": "#1f2937",
    },
  },
  {
    id: "modern-minimal",
    label: "Modern Minimal",
    light: {
      background: "#ffffff",
      foreground: "#333333",
      card: "#ffffff",
      "card-foreground": "#333333",
      popover: "#ffffff",
      "popover-foreground": "#333333",
      primary: "#3b82f6",
      "primary-foreground": "#ffffff",
      secondary: "#f3f4f6",
      "secondary-foreground": "#4b5563",
      muted: "#f9fafb",
      "muted-foreground": "#6b7280",
      accent: "#e0f2fe",
      "accent-foreground": "#1e3a8a",
      destructive: "#ef4444",
      "destructive-foreground": "#ffffff",
      sidebar: "#f9fafb",
      "sidebar-foreground": "#333333",
      "sidebar-primary": "#3b82f6",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#e0f2fe",
      "sidebar-accent-foreground": "#1e3a8a",
    },
    dark: {
      background: "#171717",
      foreground: "#e5e5e5",
      card: "#262626",
      "card-foreground": "#e5e5e5",
      popover: "#262626",
      "popover-foreground": "#e5e5e5",
      primary: "#3b82f6",
      "primary-foreground": "#ffffff",
      secondary: "#262626",
      "secondary-foreground": "#e5e5e5",
      muted: "#1f1f1f",
      "muted-foreground": "#a3a3a3",
      accent: "#1e3a8a",
      "accent-foreground": "#bfdbfe",
      destructive: "#ef4444",
      "destructive-foreground": "#ffffff",
      sidebar: "#171717",
      "sidebar-foreground": "#e5e5e5",
      "sidebar-primary": "#3b82f6",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#1e3a8a",
      "sidebar-accent-foreground": "#bfdbfe",
    },
  },
  {
    id: "violet-bloom",
    label: "Violet Bloom",
    light: {
      background: "#fdfdfd",
      foreground: "#000000",
      card: "#fdfdfd",
      "card-foreground": "#000000",
      popover: "#fcfcfc",
      "popover-foreground": "#000000",
      primary: "#7033ff",
      "primary-foreground": "#ffffff",
      secondary: "#edf0f4",
      "secondary-foreground": "#080808",
      muted: "#f5f5f5",
      "muted-foreground": "#525252",
      accent: "#e2ebff",
      "accent-foreground": "#1e69dc",
      destructive: "#e54b4f",
      "destructive-foreground": "#ffffff",
      sidebar: "#f5f8fb",
      "sidebar-foreground": "#000000",
      "sidebar-primary": "#000000",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#ebebeb",
      "sidebar-accent-foreground": "#000000",
    },
    dark: {
      background: "#1a1b1e",
      foreground: "#f0f0f0",
      card: "#222327",
      "card-foreground": "#f0f0f0",
      popover: "#222327",
      "popover-foreground": "#f0f0f0",
      primary: "#8c5cff",
      "primary-foreground": "#ffffff",
      secondary: "#2a2c33",
      "secondary-foreground": "#f0f0f0",
      muted: "#2a2c33",
      "muted-foreground": "#a0a0a0",
      accent: "#1e293b",
      "accent-foreground": "#79c0ff",
      destructive: "#f87171",
      "destructive-foreground": "#ffffff",
      sidebar: "#161618",
      "sidebar-foreground": "#f0f0f0",
      "sidebar-primary": "#8c5cff",
      "sidebar-primary-foreground": "#ffffff",
      "sidebar-accent": "#2a2c33",
      "sidebar-accent-foreground": "#8c5cff",
    },
  },
];

const MIN_CONTRAST_RATIO = 4.5;
const AAA_CONTRAST_RATIO = 7.0;

type ColorCategory = "content" | "interactive" | "functional";

type ColorPair = {
  id: string;
  foregroundId: keyof ThemeStyleProps;
  backgroundId: keyof ThemeStyleProps;
  foreground: string;
  background: string;
  label: string;
  category: ColorCategory;
};

function getLuminance(colorValue: string): number {
  const color = culori.parse(colorValue);
  if (!color) return 0;
  return culori.wcagLuminance(color);
}

function getContrastRatio(color1: string, color2: string): number {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  return (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
}

function ContrastCheckerPanel({
  currentStyles,
  mode,
  onToggleMode,
  onClose,
}: {
  currentStyles: ThemeStyleProps;
  mode: "light" | "dark";
  onToggleMode: () => void;
  onClose?: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "issues">("all");

  const colorPairsToCheck: ColorPair[] = useMemo(
    () => [
      {
        id: "base",
        foregroundId: "foreground",
        backgroundId: "background",
        foreground: currentStyles.foreground,
        background: currentStyles.background,
        label: "Base",
        category: "content",
      },
      {
        id: "card",
        foregroundId: "card-foreground",
        backgroundId: "card",
        foreground: currentStyles["card-foreground"],
        background: currentStyles.card,
        label: "Card",
        category: "content",
      },
      {
        id: "popover",
        foregroundId: "popover-foreground",
        backgroundId: "popover",
        foreground: currentStyles["popover-foreground"],
        background: currentStyles.popover,
        label: "Popover",
        category: "content",
      },
      {
        id: "muted",
        foregroundId: "muted-foreground",
        backgroundId: "muted",
        foreground: currentStyles["muted-foreground"],
        background: currentStyles.muted,
        label: "Muted",
        category: "content",
      },
      {
        id: "primary",
        foregroundId: "primary-foreground",
        backgroundId: "primary",
        foreground: currentStyles["primary-foreground"],
        background: currentStyles.primary,
        label: "Primary",
        category: "interactive",
      },
      {
        id: "secondary",
        foregroundId: "secondary-foreground",
        backgroundId: "secondary",
        foreground: currentStyles["secondary-foreground"],
        background: currentStyles.secondary,
        label: "Secondary",
        category: "interactive",
      },
      {
        id: "accent",
        foregroundId: "accent-foreground",
        backgroundId: "accent",
        foreground: currentStyles["accent-foreground"],
        background: currentStyles.accent,
        label: "Accent",
        category: "interactive",
      },
      {
        id: "destructive",
        foregroundId: "destructive-foreground",
        backgroundId: "destructive",
        foreground: currentStyles["destructive-foreground"],
        background: currentStyles.destructive,
        label: "Destructive",
        category: "functional",
      },
      {
        id: "sidebar",
        foregroundId: "sidebar-foreground",
        backgroundId: "sidebar",
        foreground: currentStyles["sidebar-foreground"],
        background: currentStyles.sidebar,
        label: "Sidebar Base",
        category: "functional",
      },
      {
        id: "sidebar-primary",
        foregroundId: "sidebar-primary-foreground",
        backgroundId: "sidebar-primary",
        foreground: currentStyles["sidebar-primary-foreground"],
        background: currentStyles["sidebar-primary"],
        label: "Sidebar Primary",
        category: "functional",
      },
      {
        id: "sidebar-accent",
        foregroundId: "sidebar-accent-foreground",
        backgroundId: "sidebar-accent",
        foreground: currentStyles["sidebar-accent-foreground"],
        background: currentStyles["sidebar-accent"],
        label: "Sidebar Accent",
        category: "functional",
      },
    ],
    [currentStyles]
  );

  const contrastMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const pair of colorPairsToCheck) {
      map.set(pair.id, getContrastRatio(pair.foreground, pair.background));
    }
    return map;
  }, [colorPairsToCheck]);

  const totalIssues = useMemo(
    () =>
      colorPairsToCheck.filter(
        (pair) => (contrastMap.get(pair.id) ?? 0) < MIN_CONTRAST_RATIO
      ).length,
    [colorPairsToCheck, contrastMap]
  );

  const activeFilter = totalIssues === 0 ? "all" : filter;

  const filteredPairs =
    activeFilter === "all"
      ? colorPairsToCheck
      : colorPairsToCheck.filter(
          (pair) => (contrastMap.get(pair.id) ?? 0) < MIN_CONTRAST_RATIO
        );

  const categoryLabels: Record<ColorCategory, string> = {
    content: "Content & Containers",
    interactive: "Interactive Elements",
    functional: "Navigation & Functional",
  };

  const categories: ColorCategory[] = ["content", "interactive", "functional"];
  const groupedPairs = categories
    .map((category) => ({
      category,
      label: categoryLabels[category],
      pairs: filteredPairs.filter((pair) => pair.category === category),
    }))
    .filter((group) => group.pairs.length > 0);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border bg-background shadow-sm">
      {/* Header matching TweakCN ContrastChecker */}
      <div className="flex flex-col justify-between gap-3 border-b px-4 py-3.5 sm:flex-row sm:items-end">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold leading-none tracking-tight">
              Contrast Checker
            </h2>
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
              {mode}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            WCAG 2.0 AA requires at least {MIN_CONTRAST_RATIO}:1 · AAA {AAA_CONTRAST_RATIO}:1
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 px-0"
                onClick={onToggleMode}
                aria-label="Toggle theme mode"
              >
                {mode === "light" ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">Toggle light / dark audit</p>
            </TooltipContent>
          </Tooltip>
          <Button
            variant={activeFilter === "all" ? "default" : "outline"}
            size="sm"
            className="h-8 px-2.5 text-xs"
            onClick={() => setFilter("all")}
          >
            All ({colorPairsToCheck.length})
          </Button>
          <Button
            size="sm"
            className="h-8 px-2.5 text-xs"
            disabled={totalIssues === 0}
            variant={activeFilter === "issues" ? "default" : "outline"}
            onClick={() => setFilter("issues")}
          >
            <AlertTriangle className="mr-1 h-3 w-3" />
            Issues ({totalIssues})
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 px-0"
              onClick={onClose}
              aria-label="Close contrast checker"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Scrollable Semantic Token Pairs */}
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-5 p-4">
          {groupedPairs.map((group) => (
            <div key={group.category}>
              <div className="sticky -top-px z-10 flex items-center gap-2 bg-background pb-3">
                <h3 className="text-sm font-semibold">{group.label}</h3>
                <Separator className="flex-1" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {group.pairs.map((pair) => {
                  const ratio = contrastMap.get(pair.id) ?? 1;
                  const isAAA = ratio >= AAA_CONTRAST_RATIO;
                  const isValid = ratio >= MIN_CONTRAST_RATIO;
                  const contrastRatio = ratio.toFixed(2);
                  const levelTag = isAAA ? "AAA" : isValid ? "AA" : "Fail";

                  return (
                    <div
                      key={pair.id}
                      className={cn(
                        "rounded-xl border bg-card text-card-foreground shadow-2xs transition-all duration-200",
                        !isValid && "border-dashed border-destructive/60"
                      )}
                    >
                      <div className="p-3.5">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <h4
                            className={cn(
                              "flex items-center truncate text-sm font-medium",
                              !isValid && "text-destructive"
                            )}
                          >
                            {pair.label}
                            {!isValid && (
                              <AlertTriangle className="ml-1 size-3.5 shrink-0" />
                            )}
                          </h4>
                          <Badge
                            variant={isValid ? "secondary" : "destructive"}
                            className={cn(
                              "flex shrink-0 items-center gap-1 text-[11px] tabular-nums",
                              isValid &&
                                "bg-muted text-muted-foreground hover:bg-muted"
                            )}
                          >
                            {isValid ? (
                              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            <span>{contrastRatio}</span>
                            <span className="opacity-75">· {levelTag}</span>
                          </Badge>
                        </div>

                        <div className="flex items-stretch gap-2.5">
                          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
                            <div className="flex items-center gap-2">
                              <div
                                style={{ backgroundColor: pair.background }}
                                className="h-9 w-9 shrink-0 rounded-md border shadow-2xs"
                              />
                              <div className="flex min-w-0 flex-col">
                                <span className="text-[11px] font-medium leading-tight">
                                  Background
                                </span>
                                <span className="truncate font-mono text-[11px] text-muted-foreground">
                                  {pair.background}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                style={{ backgroundColor: pair.foreground }}
                                className="h-9 w-9 shrink-0 rounded-md border shadow-2xs"
                              />
                              <div className="flex min-w-0 flex-col">
                                <span className="text-[11px] font-medium leading-tight">
                                  Foreground
                                </span>
                                <span className="truncate font-mono text-[11px] text-muted-foreground">
                                  {pair.foreground}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div
                            style={{ backgroundColor: pair.background }}
                            className="flex min-h-[88px] w-[104px] shrink-0 items-center justify-center overflow-hidden rounded-lg border shadow-2xs"
                          >
                            <div className="px-2 py-2.5 text-center">
                              <p
                                style={{ color: pair.foreground }}
                                className="text-2xl font-bold leading-none tracking-wider"
                              >
                                Aa
                              </p>
                              <p
                                style={{ color: pair.foreground }}
                                className="mt-1.5 text-[11px] font-medium leading-tight"
                              >
                                Sample Text
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

const VIEW_MODES = [
  { key: "panel", label: "诊断面板" },
  { key: "trigger", label: "弹窗触发态" },
] as const;

export default function TweakcnContrastCheckerDemo() {
  const [viewMode, setViewMode] = useState<"panel" | "trigger">("panel");
  const [selectedThemeId, setSelectedThemeId] = useState(SAMPLE_THEMES[0].id);
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [modalOpen, setModalOpen] = useState(false);

  const selectedTheme =
    SAMPLE_THEMES.find((t) => t.id === selectedThemeId) ?? SAMPLE_THEMES[0];
  const currentStyles = selectedTheme[mode];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEW_MODES} value={viewMode} onChange={setViewMode} />
        <div className="flex flex-wrap items-center gap-1">
          {SAMPLE_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setSelectedThemeId(theme.id)}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                theme.id === selectedThemeId
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === "panel" ? (
        <div className="h-[460px] w-full">
          <ContrastCheckerPanel
            currentStyles={currentStyles}
            mode={mode}
            onToggleMode={() => setMode((m) => (m === "light" ? "dark" : "light"))}
          />
        </div>
      ) : (
        <div className="relative flex h-[460px] w-full items-center justify-center overflow-hidden rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-muted-foreground">
              原作在编辑器侧栏通过触发按钮打开 Contrast Checker 弹窗
            </p>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 bg-background"
              onClick={() => setModalOpen(true)}
            >
              <Contrast className="h-4 w-4" />
              <span className="text-sm">Contrast</span>
            </Button>
          </div>

          {modalOpen && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 p-3 backdrop-blur-[1px]">
              <div className="h-full w-full max-w-2xl">
                <ContrastCheckerPanel
                  currentStyles={currentStyles}
                  mode={mode}
                  onToggleMode={() =>
                    setMode((m) => (m === "light" ? "dark" : "light"))
                  }
                  onClose={() => setModalOpen(false)}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
