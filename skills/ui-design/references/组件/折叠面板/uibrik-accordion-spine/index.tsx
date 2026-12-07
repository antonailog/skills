// 自建仿制：参考 https://uibrik.com/components/accordion-spine，不是原作代码
// 核心实现：左侧连续垂直中轴线与实心/空心节点圆点；展开项通过 SVG 外圆角分叉路径环抱正文并平滑回汇中轴，ResizeObserver 实时同步动画几何。
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

const VARIANTS = [
  { key: "single", label: "单开（原版）" },
  { key: "multiple", label: "多开" },
] as const;

type ModeKey = (typeof VARIANTS)[number]["key"];

interface SpineReleaseItem {
  id: string;
  title: string;
  meta: string;
  description: string;
  bullets: string[];
}

const RELEASE_ITEMS: SpineReleaseItem[] = [
  {
    id: "offline-drafts",
    title: "Offline drafts",
    meta: "v3.4 · Oct 2026",
    description:
      "Drafts save to the device as you type and sync when you are back online. Conflicts open side by side, so nothing is overwritten.",
    bullets: [
      "Works across tabs and windows",
      "Up to 500 drafts kept on each device",
    ],
  },
  {
    id: "shared-views",
    title: "Shared views",
    meta: "v3.3 · Aug 2026",
    description:
      "Save filtered lists, sort orders, and column layouts as reusable views that your workspace can open from a single link.",
    bullets: [
      "Per-view read or edit permissions",
      "Live filter counts synced to the URL",
    ],
  },
  {
    id: "faster-search",
    title: "Faster search",
    meta: "v3.2 · Jun 2026",
    description:
      "Queries now run against a local incremental index, returning highlighted matches in under 20 ms across large archives.",
    bullets: [
      "Fuzzy matching across titles, tags, and authors",
      "Keyboard-first jump list with snippet preview",
    ],
  },
  {
    id: "audit-log",
    title: "Audit log",
    meta: "v3.1 · Apr 2026",
    description:
      "Every permission update, export, and integration token change is captured in an immutable timeline built for compliance reviews.",
    bullets: [
      "Filter by actor, resource, or date window",
      "One-click CSV and JSON archive export",
    ],
  },
  {
    id: "version-3",
    title: "Version 3",
    meta: "v3.0 · Jan 2026",
    description:
      "A ground-up refresh of the editor core, sync engine, and design tokens with faster startup and half the memory footprint.",
    bullets: [
      "Unified command palette and keyboard navigation",
      "Adaptive light and dark surfaces throughout",
    ],
  },
];

const SPINE_X = 7;
const CORNER_R = 14;

/** 实时跟随展开面板高度重绘分叉回汇路径，确保动画过程中始终严丝合缝 */
function SpineBranchOverlay({ isLast }: { isLast: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const branchPathRef = useRef<SVGPathElement>(null);
  const leftSpineRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const updateGeometry = (w: number, h: number) => {
      const svg = svgRef.current;
      const branch = branchPathRef.current;
      const spine = leftSpineRef.current;
      if (!svg || !branch) return;

      if (w < 40 || h < 8) {
        branch.setAttribute("d", "");
        if (spine) {
          spine.setAttribute("y1", "0");
          spine.setAttribute("y2", "0");
        }
        return;
      }

      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const x0 = SPINE_X;
      const x1 = w - 1;
      const r = Math.max(2, Math.min(CORNER_R, (h - 2) / 4, (x1 - x0 - 4) / 2));

      if (!isLast) {
        // 中间节点：中轴线贯穿左侧，分支从 (x0, 0) 外圆角拐出，框住正文后外圆角回汇到 (x0, h)
        const d = [
          `M ${x0} 0`,
          `A ${r} ${r} 0 0 0 ${x0 + r} ${r}`,
          `H ${x1 - r}`,
          `A ${r} ${r} 0 0 1 ${x1} ${2 * r}`,
          `V ${h - 2 * r}`,
          `A ${r} ${r} 0 0 1 ${x1 - r} ${h - r}`,
          `H ${x0 + r}`,
          `A ${r} ${r} 0 0 0 ${x0} ${h}`,
        ].join(" ");
        branch.setAttribute("d", d);

        if (spine) {
          spine.setAttribute("x1", String(x0));
          spine.setAttribute("x2", String(x0));
          spine.setAttribute("y1", "0");
          spine.setAttribute("y2", String(h));
        }
      } else {
        // 末位节点：无后续节点，中轴从上方圆点向下延伸，左侧底角柔和拐入底边形成完整闭合框
        const botY = h - 2;
        const d = [
          `M ${x0} 0`,
          `A ${r} ${r} 0 0 0 ${x0 + r} ${r}`,
          `H ${x1 - r}`,
          `A ${r} ${r} 0 0 1 ${x1} ${2 * r}`,
          `V ${botY - r}`,
          `A ${r} ${r} 0 0 1 ${x1 - r} ${botY}`,
          `H ${x0 + r}`,
          `A ${r} ${r} 0 0 1 ${x0} ${botY - r}`,
          `V 0`,
        ].join(" ");
        branch.setAttribute("d", d);

        if (spine) {
          spine.setAttribute("y1", "0");
          spine.setAttribute("y2", "0");
        }
      }
    };

    const rect = host.getBoundingClientRect();
    updateGeometry(rect.width, rect.height);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        updateGeometry(width, height);
      }
    });
    ro.observe(host);

    return () => ro.disconnect();
  }, [isLast]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <svg
        ref={svgRef}
        className="h-full w-full overflow-visible text-neutral-300 dark:text-neutral-700"
        fill="none"
      >
        <line
          ref={leftSpineRef}
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          ref={branchPathRef}
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function UibrikAccordionSpineDemo() {
  const [mode, setMode] = useState<ModeKey>("single");
  const [openIds, setOpenIds] = useState<string[]>(["offline-drafts"]);
  const baseId = useId();

  const handleModeChange = (nextMode: ModeKey) => {
    setMode(nextMode);
    if (nextMode === "single" && openIds.length > 1) {
      setOpenIds([openIds[0]]);
    }
  };

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (mode === "single") {
        return exists ? [] : [id];
      }
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={mode}
        onChange={handleModeChange}
        ariaLabel="脊线手风琴展开模式"
      />

      <div className="w-full rounded-2xl border border-neutral-200/80 bg-white px-6 py-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] sm:px-8 sm:py-7 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex flex-col">
          {RELEASE_ITEMS.map((item, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === RELEASE_ITEMS.length - 1;
            const isOpen = openIds.includes(item.id);
            const triggerId = `${baseId}-trigger-${item.id}`;
            const panelId = `${baseId}-panel-${item.id}`;

            return (
              <div key={item.id} className="relative">
                {/* 标题行：左侧节点圆点 + 纵向脊线段 + 标题 + 右侧版本日期 */}
                <div className="relative">
                  {/* 上半段中轴线（连接到上一项底部） */}
                  {!isFirst && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 h-1/2 w-[1.25px] bg-neutral-300 dark:bg-neutral-700"
                      style={{ left: SPINE_X - 0.625 }}
                    />
                  )}
                  {/* 下半段中轴线（连接到本项展开面板或下一项顶部） */}
                  {(!isLast || isOpen) && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 h-1/2 w-[1.25px] bg-neutral-300 dark:bg-neutral-700"
                      style={{ left: SPINE_X - 0.625 }}
                    />
                  )}

                  <button
                    type="button"
                    id={triggerId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className={cn(
                      "group relative flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900/25 dark:focus-visible:outline-white/25",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-4">
                      {/* 节点圆点：展开实心、收起空心 */}
                      <span
                        aria-hidden="true"
                        className="relative z-10 flex size-[14px] shrink-0 items-center justify-center"
                      >
                        <span
                          className={cn(
                            "size-[9px] rounded-full border-[1.5px] transition-all duration-200",
                            isOpen
                              ? "scale-105 border-neutral-700 bg-neutral-700 dark:border-neutral-200 dark:bg-neutral-200"
                              : "border-neutral-500 bg-white group-hover:border-neutral-800 dark:border-neutral-500 dark:bg-neutral-950 dark:group-hover:border-neutral-200",
                          )}
                        />
                      </span>

                      <span
                        className={cn(
                          "truncate text-[15px] leading-6 tracking-[-0.01em] transition-colors",
                          isOpen
                            ? "font-medium text-neutral-950 dark:text-white"
                            : "font-medium text-neutral-700 group-hover:text-neutral-950 dark:text-neutral-300 dark:group-hover:text-white",
                        )}
                      >
                        {item.title}
                      </span>
                    </span>

                    <span className="shrink-0 text-[13px] text-neutral-500 tabular-nums dark:text-neutral-400">
                      {item.meta}
                    </span>
                  </button>
                </div>

                {/* 展开正文区：带分叉回汇 SVG 框线 */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.2, ease: "easeOut" },
                      }}
                      className="relative overflow-hidden"
                    >
                      <SpineBranchOverlay isLast={isLast} />

                      <div className="relative z-10 pt-[30px] pr-6 pb-[32px] pl-[36px]">
                        <p className="text-[13.5px] leading-[1.68] text-neutral-600 dark:text-neutral-300">
                          {item.description}
                        </p>
                        <ul className="mt-3 flex flex-col gap-1.5 text-[13.5px] leading-[1.6] text-neutral-600 dark:text-neutral-300">
                          {item.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-baseline gap-2.5"
                            >
                              <span
                                aria-hidden="true"
                                className="select-none text-neutral-400 dark:text-neutral-500"
                              >
                                –
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
