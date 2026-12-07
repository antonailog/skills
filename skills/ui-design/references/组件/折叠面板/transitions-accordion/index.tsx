// 自建仿制：参考 https://transitions.dev/detail.html?t=accordion，不是原作代码
// 核心实现：纯 CSS grid-template-rows (0fr -> 1fr) 驱动固有高度展开、SVG 箭头纵向翻转与 prefers-reduced-motion 降级守卫。
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./transitions-accordion.css";

const VARIANTS = [
  { key: "single", label: "原版单卡" },
  { key: "group", label: "多组手风琴" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const SKELETON_ROWS = [
  { left: "w-[36%]", right: "w-[20%]" },
  { left: "w-[44%]", right: "w-[20%]" },
  { left: "w-[26%]", right: "w-[15%]" },
] as const;

const GROUP_ITEMS = [
  {
    id: "appearance",
    title: "Appearance",
    rows: [
      { label: "Color mode", value: "System" },
      { label: "Interface density", value: "Compact" },
      { label: "Accent swatch", value: "Neutral" },
    ],
  },
  {
    id: "motion",
    title: "Motion & timing",
    rows: [
      { label: "Height engine", value: "grid-rows" },
      { label: "Easing curve", value: "ease-out-expo" },
      { label: "Reduced motion", value: "Auto guard" },
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    rows: [
      { label: "ARIA expanded", value: "Synced" },
      { label: "Keyboard focus", value: "Visible ring" },
    ],
  },
] as const;

function MorphChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      data-open={open ? "true" : "false"}
      className="transitions-accordion-chevron shrink-0 text-neutral-500 dark:text-neutral-400"
    >
      <path
        d="M3.75 6.25L8 10.25L12.25 6.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TransitionsAccordionDemo() {
  const [variant, setVariant] = useState<VariantKey>("single");
  const [singleOpen, setSingleOpen] = useState(true);
  const [openId, setOpenId] = useState<string | null>("appearance");
  const [reducedMotion, setReducedMotion] = useState(false);
  const baseId = useId();

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[440px] flex-col items-center gap-5",
        reducedMotion && "transitions-accordion-reduced",
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="Transitions Accordion 展示模式"
        />
        <button
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          onClick={() => setReducedMotion((v) => !v)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors select-none",
            reducedMotion
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              : "border-neutral-300/90 bg-white/90 text-neutral-600 hover:text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/80 dark:text-neutral-300 dark:hover:text-white",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full transition-colors",
              reducedMotion
                ? "bg-emerald-400 dark:bg-emerald-600"
                : "bg-neutral-400 dark:bg-neutral-500",
            )}
          />
          减弱动效
        </button>
      </div>

      {variant === "single" ? (
        <div className="w-full max-w-[348px]">
          <div
            className={cn(
              "overflow-hidden rounded-[18px] border border-neutral-200/90 bg-white shadow-[0_8px_28px_-6px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] transition-shadow",
              "dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-[0_8px_28px_-6px_rgba(0,0,0,0.45)]",
            )}
          >
            <button
              type="button"
              id={`${baseId}-single-trigger`}
              aria-expanded={singleOpen}
              aria-controls={`${baseId}-single-panel`}
              onClick={() => setSingleOpen((prev) => !prev)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between px-6 py-[18px] text-left",
                "text-[15px] font-medium tracking-[-0.01em] text-neutral-900 dark:text-neutral-100",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-900/25 dark:focus-visible:outline-white/25",
              )}
            >
              <span>Appearance</span>
              <MorphChevron open={singleOpen} />
            </button>

            <div
              id={`${baseId}-single-panel`}
              role="region"
              aria-labelledby={`${baseId}-single-trigger`}
              data-open={singleOpen ? "true" : "false"}
              className="transitions-accordion-panel"
            >
              <div className="transitions-accordion-inner">
                <div className="transitions-accordion-content flex flex-col gap-4 px-6 pt-1.5 pb-6">
                  {SKELETON_ROWS.map((row, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4"
                    >
                      <span
                        className={cn(
                          "h-[15px] rounded-[5px] bg-[#ececef] dark:bg-neutral-800",
                          row.left,
                        )}
                      />
                      <span
                        className={cn(
                          "h-[15px] rounded-[5px] bg-[#ececef] dark:bg-neutral-800",
                          row.right,
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex w-full max-w-[380px] flex-col gap-2.5">
          {GROUP_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const triggerId = `${baseId}-trigger-${item.id}`;
            const panelId = `${baseId}-panel-${item.id}`;
            return (
              <div
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-[16px] border border-neutral-200/90 bg-white shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)]",
                  "dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.35)]",
                )}
              >
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left",
                    "text-[14.5px] font-medium tracking-[-0.01em] text-neutral-900 dark:text-neutral-100",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-900/25 dark:focus-visible:outline-white/25",
                  )}
                >
                  <span>{item.title}</span>
                  <MorphChevron open={isOpen} />
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  data-open={isOpen ? "true" : "false"}
                  className="transitions-accordion-panel"
                >
                  <div className="transitions-accordion-inner">
                    <div className="transitions-accordion-content flex flex-col gap-2.5 px-5 pt-0.5 pb-4.5">
                      {item.rows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between text-[13px]"
                        >
                          <span className="text-neutral-500 dark:text-neutral-400">
                            {row.label}
                          </span>
                          <span className="rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[12px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
