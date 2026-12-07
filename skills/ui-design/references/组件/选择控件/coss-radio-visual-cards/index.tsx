// 来源：https://coss.com/ui/docs/components/radio-group（radio-group.json、p-radio-group-6.json、p-radio-group-10.json）｜许可证：MIT（cosscom/ui）
// 移植说明：完整保留 Coss UI 基于 Base UI 的外观缩略图单选卡（p-radio-group-6）与 12 色板单选卡（p-radio-group-10）；本地补齐 Coss 的 Field/Fieldset/Tooltip 封装，并将 Tooltip portal 进当前 Demo 容器内。

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Field,
  FieldItem,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  PortalContainerContext,
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "./coss-primitives";
import { Radio, RadioGroup, RadioPrimitive } from "./radio-group";

const VARIANTS = [
  { key: "theme", label: "主题缩略图卡 (p-radio-group-6)" },
  { key: "palette", label: "色板单选卡 (p-radio-group-10)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const themeItems = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
] as const;

const themePreviews = {
  dark: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-neutral-900" d="M0 0h88v70H0z" />
      <path
        className="fill-neutral-800 shadow-sm"
        d="M10 12a4 4 0 0 1 4-4h74v62H10V12Z"
      />
      <circle className="fill-neutral-600" cx="28" cy="26" r="8" />
      <rect className="fill-neutral-700" height="4" rx="2" width="58" x="20" y="42" />
      <rect className="fill-neutral-700" height="4" rx="2" width="58" x="20" y="49" />
      <rect className="fill-neutral-700" height="4" rx="2" width="29" x="20" y="56" />
    </svg>
  ),
  light: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-neutral-200" d="M0 0h88v70H0z" />
      <path
        className="fill-white shadow-sm"
        d="M10 12a4 4 0 0 1 4-4h74v62H10V12Z"
      />
      <circle className="fill-neutral-300" cx="28" cy="26" r="8" />
      <rect className="fill-neutral-200" height="4" rx="2" width="58" x="20" y="42" />
      <rect className="fill-neutral-200" height="4" rx="2" width="58" x="20" y="49" />
      <rect className="fill-neutral-200" height="4" rx="2" width="29" x="20" y="56" />
    </svg>
  ),
  system: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-neutral-200" d="M0 0h44v70H0z" />
      <path className="fill-neutral-900" d="M44 0h44v70H44z" />
      <path
        className="fill-white shadow-sm"
        d="M10 12a4 4 0 0 1 4-4h30v62H10V12Z"
      />
      <circle className="fill-neutral-300" cx="28" cy="26" r="8" />
      <path
        className="fill-neutral-200"
        d="M20 44a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2ZM20 51a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2ZM20 58a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2Z"
      />
      <path
        className="fill-neutral-800 shadow-sm"
        d="M54 12a4 4 0 0 1 4-4h30v62H54V12Z"
      />
      <circle className="fill-neutral-600" cx="72" cy="26" r="8" />
      <path
        className="fill-neutral-700"
        d="M64 44a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2ZM64 51a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2ZM64 58a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2Z"
      />
    </svg>
  ),
} as const;

const palettes = [
  { label: "Mono", value: "mono", colors: ["#18181B", "#A1A1AA", "#FAFAFA"] },
  { label: "Porcelain", value: "porcelain", colors: ["#AA8F73", "#C8B79A", "#889FA3"] },
  { label: "Ember", value: "ember", colors: ["#B94724", "#DB8649", "#EDD0A0"] },
  { label: "Terra", value: "terra", colors: ["#A64F3C", "#C78F70", "#896577"] },
  { label: "Rosé", value: "rose", colors: ["#9B3F60", "#C98693", "#E9B9A5"] },
  { label: "Dusk", value: "dusk", colors: ["#BE835B", "#8E7C9F", "#6E97AE"] },
  { label: "Orchard", value: "orchard", colors: ["#63794B", "#ADA66B", "#83A18A"] },
  { label: "Petrol", value: "petrol", colors: ["#326A76", "#C97868", "#C9AD81"] },
  { label: "Lagoon", value: "lagoon", colors: ["#247E92", "#4CAFA3", "#B6D8C7"] },
  { label: "Borealis", value: "borealis", colors: ["#267F69", "#527FB8", "#9A83BF"] },
  { label: "Cobalt", value: "cobalt", colors: ["#244E9A", "#607DA9", "#B5C9DD"] },
  { label: "Iris", value: "iris", colors: ["#7361A3", "#AC87A5", "#DBC3CA"] },
];

function ThemeRadioCards() {
  const [theme, setTheme] = useState("system");

  return (
    <div className="w-fit rounded-xl border bg-card p-5 shadow-xs">
      <Field
        className="gap-4"
        name="theme"
        render={(props) => <Fieldset {...props} />}
      >
        <div className="flex w-full items-center justify-between gap-4">
          <FieldsetLegend className="text-sm font-medium">
            Choose a theme
          </FieldsetLegend>
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs capitalize text-muted-foreground">
            {theme}
          </span>
        </div>
        <RadioGroup
          className="flex-row gap-4"
          value={theme}
          onValueChange={(v) => setTheme(String(v))}
        >
          {themeItems.map((item) => (
            <FieldItem key={item.value}>
              <FieldLabel className="cursor-pointer flex-col">
                <Radio className="peer sr-only absolute" value={item.value} />
                <span className="relative block h-[70px] w-[88px] overflow-hidden rounded-lg shadow-xs transition-shadow not-peer-data-checked:opacity-80 peer-data-checked:ring-2 peer-data-checked:ring-primary/48 peer-data-checked:ring-offset-1 peer-data-checked:ring-offset-background peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-64">
                  {themePreviews[item.value]}
                </span>
                <span className="not-peer-data-checked:text-muted-foreground/72">
                  {item.label}
                </span>
              </FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
      </Field>
    </div>
  );
}

function PaletteRadioCards() {
  const [selected, setSelected] = useState("dusk");
  const activePalette =
    palettes.find((p) => p.value === selected) ?? palettes[0];

  return (
    <div className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-xs">
      <fieldset className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <legend className="text-sm font-medium">Color palette</legend>
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {activePalette.label}
          </span>
        </div>
        <TooltipProvider delay={120}>
          <RadioGroup
            aria-label="Color palette"
            className="grid grid-cols-4 gap-2"
            value={selected}
            onValueChange={(v) => setSelected(String(v))}
          >
            {palettes.map((palette) => (
              <Tooltip key={palette.value} disableHoverablePopup>
                <TooltipTrigger
                  render={
                    <RadioPrimitive.Root
                      aria-label={palette.label}
                      value={palette.value}
                      className="flex cursor-pointer items-center justify-center rounded-lg border p-2.5 outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:border-primary/48 data-checked:bg-accent/50"
                    />
                  }
                >
                  <span aria-hidden="true" className="flex shrink-0 -space-x-1">
                    {palette.colors.map((color) => (
                      <span
                        key={color}
                        className="size-4 rounded-full ring-1 ring-background"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </TooltipTrigger>
                <TooltipPopup>{palette.label}</TooltipPopup>
              </Tooltip>
            ))}
          </RadioGroup>
        </TooltipProvider>
      </fieldset>
    </div>
  );
}

export default function CossRadioVisualCardsDemo() {
  const [variant, setVariant] = useState<Variant>("theme");
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <PortalContainerContext.Provider value={containerRef}>
      <div
        ref={containerRef}
        className="relative flex w-full flex-col items-center gap-5"
      >
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "theme" ? <ThemeRadioCards /> : <PaletteRadioCards />}
      </div>
    </PortalContainerContext.Provider>
  );
}
