// 来源：https://uipolish.com/r/combobox.json、https://uipolish.com/r/tokens.json（演示页 https://uipolish.com/components/combobox）| 许可证：MIT（cortez/uipolish）
// 移植说明：完整保留 CSS Modules、CSS Custom Highlight API 命中高亮、滑移高亮条、异步防陈旧与 SVG 笔画变形图标引擎；tokens 作用域化并响应 html.dark，所有 keyframes/@property 加 id 前缀，修正 CSS 时长单位解析并将弹层 portal 进 Demo 容器。

"use client";

import { useCallback, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Combobox, type ComboboxOption } from "./combobox";
import "./tokens.css";

const VARIANTS = [
  { key: "async", label: "异步搜索（防陈旧）" },
  { key: "local", label: "本地过滤 + 新建" },
  { key: "validation", label: "校验报错 & 禁用态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const DIRECTORY: ComboboxOption[] = [
  { value: "clara", label: "Clara Lindholm", description: "clara@acme.dev · Design Systems" },
  { value: "marcus", label: "Marcus Vance", description: "marcus@acme.dev · Frontend Infra" },
  { value: "elena", label: "Elena Rostova", description: "elena@acme.dev · Product Engineering" },
  { value: "devon", label: "Devon Brooks", description: "devon@acme.dev · Accessibility" },
  { value: "hana", label: "Hana Takahashi", description: "hana@acme.dev · Motion & Craft" },
  { value: "mateo", label: "Mateo Silva", description: "mateo@acme.dev · Core Runtime" },
  { value: "priya", label: "Priya Nair", description: "priya@acme.dev · API Platform" },
  { value: "soren", label: "Søren Lindqvist", description: "soren@acme.dev · Search & Indexing" },
  { value: "nadia", label: "Nadia Benali", description: "nadia@acme.dev · Security", disabled: true },
];

const INITIAL_TAGS: ComboboxOption[] = [
  { value: "design-system", label: "Design System", description: "Tokens, spacing, typography" },
  { value: "accessibility", label: "Accessibility", description: "Keyboard, ARIA, focus rings" },
  { value: "performance", label: "Performance", description: "Latency, hydration, bundle size" },
  { value: "motion", label: "Motion", description: "Springs, transitions, reduced motion" },
  { value: "forms", label: "Forms & Validation", description: "Inputs, combobox, error states" },
  { value: "deprecated", label: "Legacy v1 (archived)", description: "Read-only label", disabled: true },
];

export default function UiPolishComboboxAsyncDemo() {
  const [variant, setVariant] = useState<VariantKey>("async");
  const [simulateError, setSimulateError] = useState(false);
  const [localOptions, setLocalOptions] = useState<ComboboxOption[]>(INITIAL_TAGS);
  const [localValue, setLocalValue] = useState<string | null>(null);

  const loadOptions = useCallback(
    async (query: string, signal: AbortSignal): Promise<ComboboxOption[]> => {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(resolve, 420);
        signal.addEventListener(
          "abort",
          () => {
            window.clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
          },
          { once: true },
        );
      });
      if (simulateError) {
        throw new Error("Simulated network error");
      }
      const q = query.trim().toLowerCase();
      if (!q) return DIRECTORY.slice(0, 6);
      return DIRECTORY.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          (item.description?.toLowerCase().includes(q) ?? false),
      );
    },
    [simulateError],
  );

  return (
    <div
      className="uipolish-combobox-async-scope relative flex min-h-[340px] w-full flex-col items-center gap-5"
      data-uipolish-combobox-async-portal=""
    >
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "async" && (
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Combobox
            label="Reviewer"
            placeholder="Search people by name or email…"
            loadOptions={loadOptions}
            hint="Stale results stay visible while newer queries load; matches highlight live."
          />
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="rounded border-border accent-primary"
            />
            模拟请求失败（体验内置 Try again 重试行）
          </label>
        </div>
      )}

      {variant === "local" && (
        <div className="w-full max-w-sm">
          <Combobox
            label="Topic label"
            placeholder="Filter or type a new label…"
            options={localOptions}
            value={localValue}
            onValueChange={(next) => setLocalValue(next)}
            onCreate={(text) => {
              const created: ComboboxOption = {
                value: text.toLowerCase().replace(/\s+/g, "-"),
                label: text,
                description: "Custom label",
              };
              setLocalOptions((prev) => [...prev, created]);
              return created;
            }}
            hint="Type any unmatched text to create a new option; blur empty to validate."
            validate={(v) => (v ? null : "Choose a topic or create one before leaving.")}
            required
          />
        </div>
      )}

      {variant === "validation" && (
        <div className="flex w-full max-w-sm flex-col gap-5">
          <Combobox
            label="Primary owner"
            placeholder="Select an owner…"
            options={DIRECTORY}
            error="An active owner is required to publish this release."
          />
          <Combobox
            label="Workspace region"
            options={[{ value: "us-west", label: "US West (Oregon)" }]}
            defaultValue="us-west"
            disabled
          />
        </div>
      )}
    </div>
  );
}
