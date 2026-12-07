import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  RiArrowDownSLine,
  RiLightbulbLine,
  RiSearchLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { BrandMark, type BrandKey } from "./brand-marks";
import "./styles.css";

export interface WebSearchSource {
  title: string;
  domain: string;
  brand?: BrandKey;
  href?: string;
}

export interface WebSearchStep {
  id: string;
  label: string;
  query?: string;
  meta?: string;
  brand?: BrandKey;
  icon?: RemixiconComponentType;
  /** 本步骤停留多久后再落入下一行（毫秒） */
  dwell?: number;
  /** 有 sources 时，步骤先出现，隔一拍再落入「来源」分支行 */
  sources?: WebSearchSource[];
}

export interface WebSearchProps {
  heading: string;
  headingIcon?: RemixiconComponentType;
  /** 标题落入后的停留时长（毫秒） */
  headingDwell?: number;
  steps: WebSearchStep[];
  /** 受控模式下由外部指定当前展示到第几行（含来源行）；不传则按 dwell 自动推进 */
  revealed?: number;
  /** 运行中底部指示文案；传 false 隐藏 */
  working?: string | false;
  /** 「来源」分支标签文案 */
  sourcesLabel?: string;
  /** 最多直接展示几个重叠徽标，超出显示 +N（BoardUI 默认 6） */
  maxVisibleBadges?: number;
  /** 默认展开哪些 stepId 的来源列表 */
  defaultExpandedStepIds?: string[];
  onComplete?: () => void;
  className?: string;
}

interface TimelineEntry {
  kind: "heading" | "step" | "sources";
  stepIndex?: number;
  dwell: number;
}

const SPRING_LAYOUT = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

function WorkingSparkles() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        className="boardui-web-search-trail-sparkle-lg"
        d="M11.2 2.6c.22 3.1 1.65 4.53 4.75 4.75-3.1.22-4.53 1.65-4.75 4.75-.22-3.1-1.65-4.53-4.75-4.75 3.1-.22 4.53-1.65 4.75-4.75Z"
      />
      <path
        className="boardui-web-search-trail-sparkle-sm"
        d="M5.4 11.4c.14 1.6.9 2.36 2.5 2.5-1.6.14-2.36.9-2.5 2.5-.14-1.6-.9-2.36-2.5-2.5 1.6-.14 2.36-.9 2.5-2.5Z"
      />
    </svg>
  );
}

interface SourceBranchProps {
  uid: string;
  stepId: string;
  sources: WebSearchSource[];
  sourcesLabel: string;
  maxVisibleBadges: number;
  expanded: boolean;
  onToggle: () => void;
  isActiveRow: boolean;
  enableSharedLayout: boolean;
}

function SourceBranch({
  uid,
  stepId,
  sources,
  sourcesLabel,
  maxVisibleBadges,
  expanded,
  onToggle,
  isActiveRow,
  enableSharedLayout,
}: SourceBranchProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const visibleBadges = sources.slice(0, maxVisibleBadges);
  const overflowCount = Math.max(0, sources.length - maxVisibleBadges);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative pl-[26px] pt-2"
    >
      {/* 二级左侧弧线引导：从步骤图标中心垂直下落，圆角折向「来源」 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-[7.5px] h-[20px] w-[12.5px] rounded-bl-[8px] border-b border-l border-neutral-200 dark:border-neutral-800"
      />

      {/* 来源行头部（点击展开/收起；悬停重叠站点图标可看标题与域名） */}
      <div className="flex min-h-[22px] items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className={cn(
            "group inline-flex cursor-pointer items-center gap-2 rounded-md py-0.5 text-[13.5px] leading-5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50",
            isActiveRow
              ? "boardui-web-search-trail-shimmer"
              : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
          )}
        >
          <span>{sourcesLabel}</span>
        </button>

        {/* 收起态：重叠站点标记栈 */}
        {!expanded && (
          <div
            className="relative flex items-center"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {visibleBadges.map((src, idx) => {
              const isHovered = hoveredIdx === idx;
              const shiftX =
                hoveredIdx === null
                  ? 0
                  : idx < hoveredIdx
                    ? -3
                    : idx > hoveredIdx
                      ? 3
                      : 0;
              const badgeLayoutId = enableSharedLayout
                ? `${uid}-badge-${stepId}-${idx}`
                : undefined;

              const badgeInner = (
                <>
                  <BrandMark brand={src.brand} className="size-3.5" />
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 3, scale: 0.97 }}
                        transition={{ duration: 0.14 }}
                        className="pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 w-max max-w-[230px] -translate-x-1/2 rounded-lg border border-neutral-200/90 bg-white px-2.5 py-1 text-left shadow-md dark:border-neutral-700/80 dark:bg-neutral-900"
                      >
                        <div className="truncate text-[11.5px] font-medium leading-4 text-neutral-900 dark:text-neutral-100">
                          {src.title}
                        </div>
                        <div className="truncate text-[10.5px] leading-4 text-neutral-500 dark:text-neutral-400">
                          {src.domain}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              );

              const badgeClass = cn(
                "relative flex size-[22px] items-center justify-center rounded-full border border-neutral-200/95 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-[1.5px] ring-white transition-shadow dark:border-neutral-700/90 dark:bg-neutral-900 dark:ring-neutral-950",
                idx > 0 && "-ml-1.5",
                isHovered &&
                  "border-neutral-300 shadow-sm dark:border-neutral-600",
                src.href ? "cursor-pointer" : "cursor-default",
              );

              if (src.href) {
                return (
                  <motion.a
                    key={`${stepId}-badge-${idx}`}
                    layoutId={badgeLayoutId}
                    href={src.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${src.title} (${src.domain})`}
                    onClick={(e) => e.stopPropagation()}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{
                      opacity: 1,
                      scale: isHovered ? 1.12 : 1,
                      x: shiftX,
                      y: isHovered ? -2 : 0,
                      zIndex: isHovered ? 20 : visibleBadges.length - idx,
                    }}
                    transition={{
                      ...SPRING_LAYOUT,
                      opacity: { duration: 0.2, delay: idx * 0.04 },
                    }}
                    className={badgeClass}
                  >
                    {badgeInner}
                  </motion.a>
                );
              }

              return (
                <motion.span
                  key={`${stepId}-badge-${idx}`}
                  layoutId={badgeLayoutId}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{
                    opacity: 1,
                    scale: isHovered ? 1.12 : 1,
                    x: shiftX,
                    y: isHovered ? -2 : 0,
                    zIndex: isHovered ? 20 : visibleBadges.length - idx,
                  }}
                  transition={{
                    ...SPRING_LAYOUT,
                    opacity: { duration: 0.2, delay: idx * 0.04 },
                  }}
                  className={badgeClass}
                >
                  {badgeInner}
                </motion.span>
              );
            })}

            {overflowCount > 0 && (
              <motion.button
                type="button"
                onClick={onToggle}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: hoveredIdx !== null ? 3 : 0,
                }}
                transition={SPRING_LAYOUT}
                aria-label={`还有 ${overflowCount} 个来源`}
                className="relative -ml-1.5 flex h-[22px] min-w-[22px] cursor-pointer items-center justify-center rounded-full border border-neutral-200/95 bg-neutral-100 px-1.5 text-[10.5px] font-medium tabular-nums text-neutral-600 ring-[1.5px] ring-white transition-colors hover:bg-neutral-200/80 dark:border-neutral-700/90 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-950 dark:hover:bg-neutral-700"
              >
                +{overflowCount}
              </motion.button>
            )}
          </div>
        )}

        {/* 展开 / 收起箭头 */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={expanded ? "收起来源" : "展开来源"}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300"
        >
          <RiArrowDownSLine
            className={cn(
              "size-4 transition-transform duration-200 ease-out",
              expanded && "rotate-180",
            )}
          />
        </button>
      </div>

      {/* 展开态：垂直来源明细列表，徽标沿 layoutId 平滑飞入每行 */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key={`${stepId}-expanded-list`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-1.5 flex flex-col gap-0.5 pb-1">
              {sources.map((src, idx) => {
                const useSharedBadge =
                  enableSharedLayout && idx < maxVisibleBadges;
                const rowContent = (
                  <>
                    <motion.span
                      layoutId={
                        useSharedBadge
                          ? `${uid}-badge-${stepId}-${idx}`
                          : undefined
                      }
                      transition={SPRING_LAYOUT}
                      className="flex size-[22px] shrink-0 items-center justify-center rounded-full border border-neutral-200/90 bg-white dark:border-neutral-700/80 dark:bg-neutral-900"
                    >
                      <BrandMark brand={src.brand} className="size-3.5" />
                    </motion.span>
                    <span className="min-w-0 flex-1 truncate text-[13.5px] leading-5 text-neutral-700 dark:text-neutral-200">
                      {src.title}
                    </span>
                    <span className="ml-3 shrink-0 text-[12px] leading-5 text-neutral-400 dark:text-neutral-500">
                      {src.domain}
                    </span>
                  </>
                );

                const rowClass =
                  "group -mx-1.5 flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-neutral-100/90 dark:hover:bg-white/[0.06]";

                if (src.href) {
                  return (
                    <motion.a
                      key={`${stepId}-row-${idx}`}
                      href={src.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(idx * 0.035, 0.18),
                      }}
                      className={rowClass}
                    >
                      {rowContent}
                    </motion.a>
                  );
                }

                return (
                  <motion.div
                    key={`${stepId}-row-${idx}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{
                      duration: 0.2,
                      delay: Math.min(idx * 0.035, 0.18),
                    }}
                    className={rowClass}
                  >
                    {rowContent}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function WebSearch({
  heading,
  headingIcon: HeadingIcon = RiSearchLine,
  headingDwell = 1400,
  steps,
  revealed: controlledRevealed,
  working = "工作",
  sourcesLabel = "来源",
  maxVisibleBadges = 6,
  defaultExpandedStepIds,
  onComplete,
  className,
}: WebSearchProps) {
  const uid = useId();
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // 把标题、步骤、来源分支展平为按序落地的「行时间线」
  const timeline = useMemo<TimelineEntry[]>(() => {
    const rows: TimelineEntry[] = [{ kind: "heading", dwell: headingDwell }];
    steps.forEach((step, idx) => {
      if (step.sources && step.sources.length > 0) {
        const totalDwell = step.dwell ?? 1900;
        const firstBeat = Math.round(totalDwell * 0.42);
        const secondBeat = Math.max(500, totalDwell - firstBeat);
        rows.push({ kind: "step", stepIndex: idx, dwell: firstBeat });
        rows.push({ kind: "sources", stepIndex: idx, dwell: secondBeat });
      } else {
        rows.push({
          kind: "step",
          stepIndex: idx,
          dwell: step.dwell ?? 1400,
        });
      }
    });
    return rows;
  }, [headingDwell, steps]);

  const totalRows = timeline.length;
  const isControlled = typeof controlledRevealed === "number";

  const [internalRevealed, setInternalRevealed] = useState<number>(1);
  const [internalDone, setInternalDone] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(100);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    defaultExpandedStepIds?.forEach((id) => {
      init[id] = true;
    });
    return init;
  });

  const revealedCount = isControlled
    ? Math.max(0, Math.min(controlledRevealed, totalRows))
    : internalRevealed;
  const isComplete = isControlled ? revealedCount >= totalRows : internalDone;

  // 自动节奏模式：按每行 dwell 依次推进，全部落地并停顿最后一拍后触发 onComplete
  useEffect(() => {
    if (isControlled) return;
    if (internalDone) return;

    const currentRow = timeline[internalRevealed - 1];
    const waitMs = currentRow?.dwell ?? 1200;

    const timer = window.setTimeout(() => {
      if (internalRevealed < totalRows) {
        setInternalRevealed((prev) => prev + 1);
      } else {
        setInternalDone(true);
        onCompleteRef.current?.();
      }
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [isControlled, internalRevealed, internalDone, timeline, totalRows]);

  // 实时计时器（0.1s 跳动），完成后停止
  useEffect(() => {
    if (isComplete) return;
    const start = performance.now();
    setElapsedMs(100);
    const id = window.setInterval(() => {
      setElapsedMs(Math.max(100, performance.now() - start));
    }, 100);
    return () => window.clearInterval(id);
  }, [isComplete]);

  // 计算当前可见的步骤列表以及哪一步的 sources 已落地
  const visibleStepIndices: number[] = [];
  const revealedSourcesSet = new Set<number>();
  for (let i = 1; i < revealedCount; i += 1) {
    const entry = timeline[i];
    if (!entry || entry.stepIndex === undefined) continue;
    if (entry.kind === "step") {
      visibleStepIndices.push(entry.stepIndex);
    } else if (entry.kind === "sources") {
      revealedSourcesSet.add(entry.stepIndex);
    }
  }

  const lastRevealedEntry =
    !isComplete && revealedCount > 0 ? timeline[revealedCount - 1] : null;

  const toggleSources = (stepId: string) => {
    setExpandedMap((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  return (
    <LayoutGroup id={uid}>
      <div className={cn("w-full text-left select-none", className)}>
        {/* 顶层标题行 */}
        {revealedCount >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 3, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2.5 text-[14px] leading-5"
          >
            <span className="flex size-4 shrink-0 items-center justify-center text-neutral-500 dark:text-neutral-400">
              <HeadingIcon className="size-4" />
            </span>
            <span
              className={cn(
                "font-normal",
                lastRevealedEntry?.kind === "heading"
                  ? "boardui-web-search-trail-shimmer"
                  : "text-neutral-600 dark:text-neutral-300",
              )}
            >
              {heading}
            </span>
          </motion.div>
        )}

        {/* 步骤树：左侧一根弧线导轨串联所有步骤 */}
        {visibleStepIndices.length > 0 && (
          <ul className="relative mt-0.5 list-none pl-[26px]">
            {visibleStepIndices.map((stepIdx, pos) => {
              const step = steps[stepIdx];
              const isLastVisible = pos === visibleStepIndices.length - 1;
              const StepIcon = step.icon ?? RiLightbulbLine;
              const isStepActive =
                lastRevealedEntry?.kind === "step" &&
                lastRevealedEntry.stepIndex === stepIdx;
              const hasRevealedSources =
                Boolean(step.sources?.length) && revealedSourcesSet.has(stepIdx);
              const isSourcesActive =
                lastRevealedEntry?.kind === "sources" &&
                lastRevealedEntry.stepIndex === stepIdx;

              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="relative pt-2.5"
                >
                  {/* 非末项：连续垂直主干线，随子分支展开自动拉长 */}
                  {!isLastVisible && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-[-18.5px] w-px bg-neutral-200 dark:bg-neutral-800"
                    />
                  )}

                  {/* 当前步骤的弧形弯钩（末项直接以圆角收尾，无多余垂尾） */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-[-18.5px] h-[21px] w-[12.5px] rounded-bl-[8px] border-b border-l border-neutral-200 dark:border-neutral-800"
                  />

                  {/* 步骤主行 */}
                  <div className="flex min-h-[22px] items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-4 shrink-0 items-center justify-center text-neutral-500 dark:text-neutral-400">
                        {step.brand ? (
                          <BrandMark brand={step.brand} className="size-4" />
                        ) : (
                          <StepIcon className="size-4" />
                        )}
                      </span>

                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-[14px] leading-5">
                        <span
                          className={cn(
                            isStepActive
                              ? "boardui-web-search-trail-shimmer"
                              : "text-neutral-600 dark:text-neutral-300",
                          )}
                        >
                          {step.label}
                        </span>
                        {step.query && (
                          <span className="truncate font-mono text-[12.5px] tracking-[-0.01em] text-neutral-400 dark:text-neutral-500">
                            {step.query}
                          </span>
                        )}
                      </div>
                    </div>

                    {step.meta && (
                      <span className="shrink-0 text-[13px] tabular-nums text-neutral-400 dark:text-neutral-500">
                        {step.meta}
                      </span>
                    )}
                  </div>

                  {/* 来源二级分支 */}
                  {hasRevealedSources && step.sources && (
                    <SourceBranch
                      uid={uid}
                      stepId={step.id}
                      sources={step.sources}
                      sourcesLabel={sourcesLabel}
                      maxVisibleBadges={maxVisibleBadges}
                      expanded={Boolean(expandedMap[step.id])}
                      onToggle={() => toggleSources(step.id)}
                      isActiveRow={isSourcesActive}
                      enableSharedLayout={isComplete}
                    />
                  )}
                </motion.li>
              );
            })}
          </ul>
        )}

        {/* 底部智能体工作指示器：随步骤逐行下移，完成后平滑淡出 */}
        <AnimatePresence initial={false}>
          {!isComplete && working !== false && (
            <motion.div
              key="working-indicator"
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3, height: 0, marginTop: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3.5 flex items-center gap-2 text-[13.5px] leading-5"
            >
              <WorkingSparkles />
              <span className="boardui-web-search-trail-shimmer">
                {working}
              </span>
              <span className="font-mono text-[12.5px] tabular-nums text-neutral-400 dark:text-neutral-500">
                {(elapsedMs / 1000).toFixed(1)}s
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
