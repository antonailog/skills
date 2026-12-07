// 来源：https://tweakcn.com/editor/theme（jnsahaj/tweakcn）| 许可证：Apache-2.0
// 移植改动：剥离 authClient、zustand store 与 next/link，改为受控本地 state（含本地收藏切换以演示 Saved Themes 分组）；Popover 改为非模态并 portal 进 Demo 容器；精选收录原作 18 套内建主题预设 + Default，保留 4 色点色板、搜索过滤、上下步进、随机切换及明暗联动，并附实时主题卡片预览

"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Moon,
  Search,
  Shuffle,
  Sun,
} from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/ui/command";
import { Input } from "@/ui/input";
import { Separator } from "@/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { BUILT_IN_PRESETS, getPresetStyles } from "./presets";

function ColorBox({ color }: { color: string }) {
  return (
    <div
      className="h-3 w-3 rounded-sm border border-muted-foreground/25"
      style={{ backgroundColor: color }}
    />
  );
}

function ThemeColors({
  presetName,
  mode,
}: {
  presetName: string;
  mode: "light" | "dark";
}) {
  const styles = getPresetStyles(presetName)[mode];
  return (
    <div className="flex shrink-0 gap-0.5">
      <ColorBox color={styles.primary} />
      <ColorBox color={styles.accent} />
      <ColorBox color={styles.secondary} />
      <ColorBox color={styles.border} />
    </div>
  );
}

function ThemeCycleButton({
  direction,
  onClick,
  className,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={direction === "prev" ? "Previous theme" : "Next theme"}
          className={cn("aspect-square h-9 w-9 shrink-0 rounded-none", className)}
          onClick={onClick}
        >
          {direction === "prev" ? (
            <ArrowLeft className="h-4 w-4" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {direction === "prev" ? "Previous theme" : "Next theme"}
      </TooltipContent>
    </Tooltip>
  );
}

export default function TweakcnThemePresetSelectDemo() {
  const portalContainerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [currentPreset, setCurrentPreset] = useState("violet-bloom");
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>(["catppuccin"]);

  const presetNames = useMemo(
    () => ["default", ...Object.keys(BUILT_IN_PRESETS)],
    []
  );

  const isSavedTheme = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  );

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filteredList =
      q === ""
        ? presetNames
        : presetNames.filter((name) => {
            if (name === "default") return "default".includes(q);
            return (BUILT_IN_PRESETS[name]?.label || name)
              .toLowerCase()
              .includes(q);
          });

    const savedThemesList = filteredList.filter(
      (name) => name !== "default" && isSavedTheme(name)
    );
    const defaultThemesList = filteredList.filter(
      (name) => !savedThemesList.includes(name)
    );

    const sortThemes = (list: string[]) => {
      const defaultTheme = list.filter((name) => name === "default");
      const otherThemes = list
        .filter((name) => name !== "default")
        .sort((a, b) => {
          const labelA = BUILT_IN_PRESETS[a]?.label || a;
          const labelB = BUILT_IN_PRESETS[b]?.label || b;
          return labelA.localeCompare(labelB);
        });
      return [...defaultTheme, ...otherThemes];
    };

    return [...sortThemes(savedThemesList), ...sortThemes(defaultThemesList)];
  }, [presetNames, search, isSavedTheme]);

  const filteredSavedThemes = useMemo(
    () =>
      filteredPresets.filter(
        (name) => name !== "default" && isSavedTheme(name)
      ),
    [filteredPresets, isSavedTheme]
  );

  const filteredDefaultThemes = useMemo(
    () =>
      filteredPresets.filter(
        (name) => name === "default" || !isSavedTheme(name)
      ),
    [filteredPresets, isSavedTheme]
  );

  const currentStyles = getPresetStyles(currentPreset)[mode];

  const cycleTheme = useCallback(
    (direction: "prev" | "next") => {
      if (filteredPresets.length === 0) return;
      const idx = Math.max(0, filteredPresets.indexOf(currentPreset));
      const nextIdx =
        direction === "next"
          ? (idx + 1) % filteredPresets.length
          : (idx - 1 + filteredPresets.length) % filteredPresets.length;
      setCurrentPreset(filteredPresets[nextIdx]);
    },
    [currentPreset, filteredPresets]
  );

  const randomize = useCallback(() => {
    const pool = presetNames.filter((n) => n !== currentPreset);
    const next = pool[Math.floor(Math.random() * pool.length)] ?? "default";
    setCurrentPreset(next);
  }, [presetNames, currentPreset]);

  const toggleSaveCurrent = () => {
    if (currentPreset === "default") return;
    setSavedIds((prev) =>
      prev.includes(currentPreset)
        ? prev.filter((id) => id !== currentPreset)
        : [...prev, currentPreset]
    );
  };

  const currentLabel =
    currentPreset === "default"
      ? "Default"
      : BUILT_IN_PRESETS[currentPreset]?.label ?? currentPreset;

  return (
    <div
      ref={portalContainerRef}
      className="relative flex w-full max-w-lg flex-col gap-4"
    >
      {/* Original TweakCN ThemePresetSelect control bar */}
      <div className="flex w-full items-center overflow-hidden rounded-lg border bg-background shadow-xs">
        <PopoverPrimitive.Root
          open={open}
          onOpenChange={setOpen}
          modal={false}
        >
          <PopoverPrimitive.Trigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="group relative h-9 min-w-0 flex-1 justify-between rounded-none px-3"
            >
              <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
                <div className="flex shrink-0 gap-0.5">
                  <ColorBox color={currentStyles.primary} />
                  <ColorBox color={currentStyles.accent} />
                  <ColorBox color={currentStyles.secondary} />
                  <ColorBox color={currentStyles.border} />
                </div>
                {currentPreset !== "default" && isSavedTheme(currentPreset) && (
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Heart className="size-2.5 fill-muted-foreground text-muted-foreground" />
                  </div>
                )}
                <span className="truncate text-left text-sm font-medium capitalize">
                  {currentLabel}
                </span>
              </div>
              <ChevronDown className="size-4 shrink-0 opacity-70" />
            </Button>
          </PopoverPrimitive.Trigger>

          <PopoverPrimitive.Portal container={portalContainerRef.current}>
            <PopoverPrimitive.Content
              align="start"
              sideOffset={6}
              className="z-50 w-[min(380px,calc(100vw-3rem))] origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-0 text-popover-foreground shadow-lg outline-hidden data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <Command shouldFilter={false} className="w-full">
                <div className="flex w-full items-center border-b px-3 py-1">
                  <Search className="size-4 shrink-0 opacity-50" />
                  <Input
                    placeholder="Search themes..."
                    className="h-8 border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <div className="text-xs text-muted-foreground">
                    {filteredPresets.length} theme
                    {filteredPresets.length !== 1 ? "s" : ""}
                  </div>
                  <div className="flex gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Toggle theme mode"
                          className="size-6 p-1"
                          onClick={() =>
                            setMode((m) => (m === "light" ? "dark" : "light"))
                          }
                        >
                          {mode === "light" ? (
                            <Sun className="h-3.5 w-3.5" />
                          ) : (
                            <Moon className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Toggle light / dark</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Random theme"
                          className="size-6 p-1"
                          onClick={randomize}
                        >
                          <Shuffle className="h-3.5 w-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Random theme</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <Separator />

                <CommandList className="max-h-[280px]">
                  {filteredPresets.length === 0 && (
                    <CommandEmpty>No themes found.</CommandEmpty>
                  )}

                  {filteredSavedThemes.length > 0 && (
                    <>
                      <CommandGroup heading="Saved Themes">
                        {filteredSavedThemes.map((presetName) => (
                          <CommandItem
                            key={`saved-${presetName}`}
                            value={presetName}
                            onSelect={() => {
                              setCurrentPreset(presetName);
                              setSearch("");
                              setOpen(false);
                            }}
                            className="flex cursor-pointer items-center gap-2 py-2"
                          >
                            <ThemeColors presetName={presetName} mode={mode} />
                            <div className="flex flex-1 items-center gap-2">
                              <span className="line-clamp-1 text-sm font-medium capitalize">
                                {BUILT_IN_PRESETS[presetName]?.label ||
                                  presetName}
                              </span>
                              {BUILT_IN_PRESETS[presetName]?.isNew && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full px-1.5 py-0 text-[10px]"
                                >
                                  New
                                </Badge>
                              )}
                            </div>
                            {presetName === currentPreset && (
                              <Check className="h-4 w-4 shrink-0 opacity-70" />
                            )}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                      <Separator className="my-1" />
                    </>
                  )}

                  {filteredSavedThemes.length === 0 && search.trim() === "" && (
                    <>
                      <div className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-muted-foreground">
                        <div className="flex items-center gap-1 rounded-md border bg-muted px-2 py-0.5">
                          <Heart className="size-3 fill-muted-foreground" />
                          <span>Save</span>
                        </div>
                        <span>a theme to find it here.</span>
                      </div>
                      <Separator />
                    </>
                  )}

                  {filteredDefaultThemes.length > 0 && (
                    <CommandGroup heading="Built-in Themes">
                      {filteredDefaultThemes.map((presetName) => (
                        <CommandItem
                          key={presetName}
                          value={presetName}
                          onSelect={() => {
                            setCurrentPreset(presetName);
                            setSearch("");
                            setOpen(false);
                          }}
                          className="flex cursor-pointer items-center gap-2 py-2"
                        >
                          <ThemeColors presetName={presetName} mode={mode} />
                          <div className="flex flex-1 items-center gap-2">
                            <span className="text-sm font-medium capitalize">
                              {presetName === "default"
                                ? "Default"
                                : BUILT_IN_PRESETS[presetName]?.label ||
                                  presetName}
                            </span>
                            {BUILT_IN_PRESETS[presetName]?.isNew && (
                              <Badge
                                variant="secondary"
                                className="rounded-full px-1.5 py-0 text-[10px]"
                              >
                                New
                              </Badge>
                            )}
                          </div>
                          {presetName === currentPreset && (
                            <Check className="h-4 w-4 shrink-0 opacity-70" />
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>

        <Separator orientation="vertical" className="h-6" />
        <ThemeCycleButton direction="prev" onClick={() => cycleTheme("prev")} />
        <Separator orientation="vertical" className="h-6" />
        <ThemeCycleButton direction="next" onClick={() => cycleTheme("next")} />
        <Separator orientation="vertical" className="h-6" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Shuffle theme"
              className="aspect-square h-9 w-9 shrink-0 rounded-none"
              onClick={randomize}
            >
              <Shuffle className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Random theme</TooltipContent>
        </Tooltip>
      </div>

      {/* Live Preview Card rendered with the selected preset's exact tokens */}
      <div
        className="border p-4 transition-colors duration-200"
        style={{
          backgroundColor: currentStyles.background,
          color: currentStyles.foreground,
          borderColor: currentStyles.border,
          borderRadius: currentStyles.radius ?? "0.625rem",
        }}
      >
        <div
          className="border p-3.5 transition-colors duration-200"
          style={{
            backgroundColor: currentStyles.card,
            color: currentStyles["card-foreground"],
            borderColor: currentStyles.border,
            borderRadius: currentStyles.radius ?? "0.5rem",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{currentLabel}</span>
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase"
                  style={{
                    backgroundColor: currentStyles.muted,
                    color: currentStyles["muted-foreground"],
                  }}
                >
                  {mode}
                </span>
              </div>
              <p
                className="mt-1 text-xs"
                style={{ color: currentStyles["muted-foreground"] }}
              >
                预览当前预设的语义色板与圆角（radius: {currentStyles.radius ?? "0.625rem"}）
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setMode((m) => (m === "light" ? "dark" : "light"))
                }
                aria-label="Switch preview light or dark"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: currentStyles.secondary,
                  color: currentStyles["secondary-foreground"],
                  borderColor: currentStyles.border,
                }}
              >
                {mode === "light" ? (
                  <Sun className="size-3.5" />
                ) : (
                  <Moon className="size-3.5" />
                )}
              </button>
              {currentPreset !== "default" && (
                <button
                  type="button"
                  onClick={toggleSaveCurrent}
                  aria-label={
                    isSavedTheme(currentPreset)
                      ? "Remove from saved themes"
                      : "Save theme"
                  }
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border px-2 text-[11px] font-medium transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: currentStyles.secondary,
                    color: currentStyles["secondary-foreground"],
                    borderColor: currentStyles.border,
                  }}
                >
                  <Heart
                    className={cn(
                      "size-3",
                      isSavedTheme(currentPreset) && "fill-current"
                    )}
                  />
                  <span>{isSavedTheme(currentPreset) ? "Saved" : "Save"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span
              className="px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: currentStyles.primary,
                color: currentStyles["primary-foreground"],
                borderRadius: currentStyles.radius ?? "0.375rem",
              }}
            >
              Primary Action
            </span>
            <span
              className="px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: currentStyles.secondary,
                color: currentStyles["secondary-foreground"],
                borderRadius: currentStyles.radius ?? "0.375rem",
              }}
            >
              Secondary
            </span>
            <span
              className="px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: currentStyles.accent,
                color: currentStyles["accent-foreground"],
                borderRadius: currentStyles.radius ?? "0.375rem",
              }}
            >
              Accent
            </span>
            <span
              className="px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: currentStyles.destructive,
                color: currentStyles["destructive-foreground"],
                borderRadius: currentStyles.radius ?? "0.375rem",
              }}
            >
              Destructive
            </span>
          </div>

          {/* 4-dot token legend */}
          <div className="mt-3.5 grid grid-cols-4 gap-2">
            {(
              [
                ["primary", currentStyles.primary],
                ["accent", currentStyles.accent],
                ["secondary", currentStyles.secondary],
                ["border", currentStyles.border],
              ] as const
            ).map(([label, hex]) => (
              <div
                key={label}
                className="flex items-center gap-1.5 rounded border px-2 py-1"
                style={{ borderColor: currentStyles.border }}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-xs border"
                  style={{
                    backgroundColor: hex,
                    borderColor: currentStyles.border,
                  }}
                />
                <div className="min-w-0">
                  <div className="truncate text-[10px] font-medium leading-tight">
                    {label}
                  </div>
                  <div
                    className="truncate font-mono text-[9px] leading-tight"
                    style={{ color: currentStyles["muted-foreground"] }}
                  >
                    {hex}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
