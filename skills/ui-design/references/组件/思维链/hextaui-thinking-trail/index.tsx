// 自建仿制：参考 https://hextaui.com/blocks/thinking，不是原作代码
// 根据参考截图与原站交互观察自行实现：蓝白流体光球、实时状态行与蓝光 shimmer、可展开搜索/推理轨迹、来源胶囊、流式回答与行内引用悬停卡。

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Globe, Lightbulb, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  InlineCitation,
  SOURCES,
  SourceChip,
  type CitationSource,
} from "./citations";
import { ThinkingOrb } from "./thinking-orb";
import "./hextaui-thinking-trail.css";

const VARIANTS = [
  { key: "replay", label: "完整播放" },
  { key: "streaming", label: "思考中" },
  { key: "finished", label: "已完成（带引用）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const QUESTION = "How should a chat UI show that a model is still thinking?";

const SEARCH_SOURCES: CitationSource[] = [
  SOURCES.nng,
  SOURCES.mdnRaf,
  SOURCES.webdev,
];

interface ReasoningSection {
  id: string;
  title: string;
  body: string;
}

const REASONING_SECTIONS: ReasoningSection[] = [
  {
    id: "framing",
    title: "Framing the question",
    body: "They want a pattern for the wait itself, not the final answer. The useful part is what to show while the model works.",
  },
  {
    id: "limits",
    title: "Checking response-time limits",
    body: "People notice a delay after about a second and drift after ten, so several seconds of reasoning needs feedback that changes, not a spinner.",
  },
  {
    id: "layout",
    title: "Planning the layout",
    body: "Name each step as it happens, keep the reasoning one tap away, and fold it into a short summary once the answer starts. Motion runs on the frame loop, and the answer stays aria-busy until it settles.",
  },
];

const ANSWER_PARAGRAPHS = [
  {
    id: "p1",
    before:
      "Show progress, not just activity. People notice a delay after about a second and lose focus after ten, so a model that reasons for several seconds needs feedback that changes, naming each step as it happens.",
    citations: [[SOURCES.nng]],
    after: "",
  },
  {
    id: "p2",
    before:
      "Keep the reasoning one tap away. Let the label follow the work in a single line, and leave a short summary like “Worked for 6s” once the answer starts, with the full trail behind it.",
    citations: [],
    after: "",
  },
  {
    id: "p3",
    before:
      "Drive the motion from the browser’s frame loop so the orb and the text stay smooth without blocking input.",
    citations: [[SOURCES.mdnRaf, SOURCES.webdev], [SOURCES.mdnAria]],
    middle:
      "Mark the answer as busy until it settles so screen readers announce it once.",
    after: "",
  },
] as const;

const FULL_ANSWER_CHARS =
  ANSWER_PARAGRAPHS[0].before.length +
  ANSWER_PARAGRAPHS[1].before.length +
  ANSWER_PARAGRAPHS[2].before.length +
  ANSWER_PARAGRAPHS[2].middle.length;

function RadialSpinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn(
        "hextaui-thinking-trail-spinner size-4 shrink-0 text-neutral-500 dark:text-neutral-400",
        className,
      )}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1="8"
          y1="2.2"
          x2="8"
          y2="4.9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={0.22 + ((i + 1) / 8) * 0.78}
          transform={`rotate(${i * 45} 8 8)`}
        />
      ))}
    </svg>
  );
}

interface SimState {
  phase: "searching" | "reasoning" | "answering" | "done";
  elapsedSec: number;
  readCount: number; // 1..3
  activeSectionIdx: number; // -1, 0, 1, 2
  sectionChars: [number, number, number];
  answerChars: number;
}

function getInitialState(variant: Variant): SimState {
  if (variant === "streaming") {
    return {
      phase: "searching",
      elapsedSec: 4,
      readCount: 1,
      activeSectionIdx: -1,
      sectionChars: [0, 0, 0],
      answerChars: 0,
    };
  }
  if (variant === "finished") {
    return {
      phase: "done",
      elapsedSec: 12,
      readCount: 3,
      activeSectionIdx: 2,
      sectionChars: [
        REASONING_SECTIONS[0].body.length,
        REASONING_SECTIONS[1].body.length,
        REASONING_SECTIONS[2].body.length,
      ],
      answerChars: FULL_ANSWER_CHARS,
    };
  }
  return {
    phase: "searching",
    elapsedSec: 1,
    readCount: 1,
    activeSectionIdx: -1,
    sectionChars: [0, 0, 0],
    answerChars: 0,
  };
}

function ThinkingBlock({
  variant,
  reducedMotion,
}: {
  variant: Variant;
  reducedMotion: boolean;
}) {
  const [sim, setSim] = useState<SimState>(() => getInitialState(variant));
  const [userToggled, setUserToggled] = useState(false);
  const [trailOpen, setTrailOpen] = useState(variant !== "finished");
  const [searchOpen, setSearchOpen] = useState(true);
  const startRef = useRef<number>(Date.now());

  const isWorking = sim.phase === "searching" || sim.phase === "reasoning";

  // 自动折叠逻辑：思考完成进入回答时，若用户未手动操作过折叠状态，则自动收起
  useEffect(() => {
    if (variant !== "replay") return;
    if (!isWorking && !userToggled) {
      setTrailOpen(false);
    }
  }, [isWorking, userToggled, variant]);

  // 计时器：仅在 replay 模式的思考阶段走秒
  useEffect(() => {
    if (variant !== "replay" || !isWorking) return;
    startRef.current = Date.now();
    const timer = window.setInterval(() => {
      const sec = Math.max(1, Math.floor((Date.now() - startRef.current) / 1000) + 1);
      setSim((prev) =>
        prev.phase === "searching" || prev.phase === "reasoning"
          ? { ...prev, elapsedSec: sec }
          : prev,
      );
    }, 400);
    return () => window.clearInterval(timer);
  }, [variant, isWorking]);

  // replay 完整脚本时间线
  useEffect(() => {
    if (variant !== "replay") return;
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    async function run() {
      // 1. 依次读取 3 个网页来源
      await wait(1150);
      if (cancelled) return;
      setSim((s) => ({ ...s, readCount: 2 }));

      await wait(1050);
      if (cancelled) return;
      setSim((s) => ({ ...s, readCount: 3 }));

      await wait(950);
      if (cancelled) return;

      // 2. 进入三段推理流式输出
      setSim((s) => ({ ...s, phase: "reasoning", activeSectionIdx: 0 }));

      for (let idx = 0; idx < REASONING_SECTIONS.length; idx++) {
        if (cancelled) return;
        const text = REASONING_SECTIONS[idx].body;
        setSim((s) => ({ ...s, activeSectionIdx: idx }));

        let pos = 0;
        while (pos < text.length) {
          if (cancelled) return;
          pos = Math.min(text.length, pos + 5);
          const nextPos = pos;
          setSim((s) => {
            const nextChars: [number, number, number] = [...s.sectionChars];
            nextChars[idx] = nextPos;
            return { ...s, sectionChars: nextChars };
          });
          await wait(32);
        }
        await wait(260);
      }

      if (cancelled) return;
      // 3. 思考结束，开始流式输出回答
      setSim((s) => ({ ...s, phase: "answering" }));
      await wait(240);

      let aPos = 0;
      while (aPos < FULL_ANSWER_CHARS) {
        if (cancelled) return;
        aPos = Math.min(FULL_ANSWER_CHARS, aPos + 6);
        const cur = aPos;
        setSim((s) => ({ ...s, answerChars: cur }));
        await wait(22);
      }

      if (cancelled) return;
      setSim((s) => ({ ...s, phase: "done" }));
    }

    run();
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [variant]);

  // streaming 模式：保持在搜索 + 第一段推理之间柔和循环，方便用户观察光球与流光
  useEffect(() => {
    if (variant !== "streaming") return;
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      const step = tick % 4;
      if (step === 0) {
        setSim({
          phase: "searching",
          elapsedSec: 4,
          readCount: 1,
          activeSectionIdx: -1,
          sectionChars: [0, 0, 0],
          answerChars: 0,
        });
      } else if (step === 1) {
        setSim({
          phase: "searching",
          elapsedSec: 5,
          readCount: 2,
          activeSectionIdx: -1,
          sectionChars: [0, 0, 0],
          answerChars: 0,
        });
      } else if (step === 2) {
        setSim({
          phase: "searching",
          elapsedSec: 6,
          readCount: 3,
          activeSectionIdx: -1,
          sectionChars: [0, 0, 0],
          answerChars: 0,
        });
      } else {
        setSim({
          phase: "reasoning",
          elapsedSec: 7,
          readCount: 3,
          activeSectionIdx: 0,
          sectionChars: [REASONING_SECTIONS[0].body.length, 0, 0],
          answerChars: 0,
        });
      }
    }, 2400);
    return () => window.clearInterval(id);
  }, [variant]);

  const headerLabel = useMemo(() => {
    if (sim.phase === "searching") {
      return `Reading ${sim.readCount} of ${SEARCH_SOURCES.length} sources`;
    }
    if (sim.phase === "reasoning") {
      return "Thinking";
    }
    return `Worked for ${sim.elapsedSec}s`;
  }, [sim.phase, sim.readCount, sim.elapsedSec]);

  const currentReadingSource =
    SEARCH_SOURCES[Math.min(sim.readCount - 1, SEARCH_SOURCES.length - 1)];

  const visibleSources = SEARCH_SOURCES.slice(0, sim.readCount);

  // 切分流式回答的显示字符
  const p1Text = ANSWER_PARAGRAPHS[0].before.slice(0, sim.answerChars);
  const p1Done = sim.answerChars >= ANSWER_PARAGRAPHS[0].before.length;

  const p2Offset = ANSWER_PARAGRAPHS[0].before.length;
  const p2Text =
    sim.answerChars > p2Offset
      ? ANSWER_PARAGRAPHS[1].before.slice(0, sim.answerChars - p2Offset)
      : "";

  const p3aOffset = p2Offset + ANSWER_PARAGRAPHS[1].before.length;
  const p3aText =
    sim.answerChars > p3aOffset
      ? ANSWER_PARAGRAPHS[2].before.slice(0, sim.answerChars - p3aOffset)
      : "";
  const p3aDone = sim.answerChars >= p3aOffset + ANSWER_PARAGRAPHS[2].before.length;

  const p3bOffset = p3aOffset + ANSWER_PARAGRAPHS[2].before.length;
  const p3bText =
    sim.answerChars > p3bOffset
      ? ANSWER_PARAGRAPHS[2].middle.slice(0, sim.answerChars - p3bOffset)
      : "";
  const p3bDone = sim.answerChars >= FULL_ANSWER_CHARS;

  const isAnswering = sim.phase === "answering";

  return (
    <div
      className={cn(
        "flex min-h-[340px] w-full max-w-[560px] flex-col gap-5 py-2",
        reducedMotion && "hextaui-thinking-trail-reduced",
      )}
    >
      {/* 右对齐用户消息气泡 */}
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl bg-neutral-100 px-4 py-2.5 text-[14px] leading-relaxed text-neutral-900 dark:bg-neutral-800/90 dark:text-neutral-100">
          {QUESTION}
        </div>
      </div>

      {/* 助手区：思维链状态行 + 轨迹 + 回答 */}
      <div className="flex flex-col gap-4">
        {/* 顶行：光球 + 状态文案 + 计时 + 折叠箭头 */}
        <div>
          <button
            type="button"
            onClick={() => {
              setUserToggled(true);
              setTrailOpen((v) => !v);
            }}
            aria-expanded={trailOpen}
            className="group inline-flex cursor-pointer items-center gap-2.5 text-[14px] leading-6 text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
          >
            <ThinkingOrb active={isWorking} reducedMotion={reducedMotion} />
            <span
              className={cn(
                "font-normal tracking-[-0.005em]",
                isWorking && "hextaui-thinking-trail-shimmer",
              )}
            >
              {headerLabel}
            </span>
            {isWorking && (
              <span className="tabular-nums text-[13px] text-neutral-400 dark:text-neutral-500">
                {sim.elapsedSec}s
              </span>
            )}
            <ChevronDown
              className={cn(
                "size-3.5 text-neutral-400 transition-transform duration-200 group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300",
                trailOpen && "rotate-180",
              )}
            />
          </button>

          {/* 可展开的完整轨迹 */}
          <AnimatePresence initial={false}>
            {trailOpen && (
              <motion.div
                key="trail"
                initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-3.5 flex flex-col gap-4 pl-[1px]">
                  {/* 步骤 1：网页搜索 / 读取来源 */}
                  <div className="grid grid-cols-[18px_1fr] gap-x-2.5">
                    <div className="flex flex-col items-center">
                      <span className="flex h-5 items-center justify-center">
                        {sim.phase === "searching" ? (
                          <RadialSpinner />
                        ) : (
                          <Globe className="size-[15px] text-neutral-500 dark:text-neutral-400" />
                        )}
                      </span>
                      {sim.activeSectionIdx >= 0 && (
                        <span className="mt-1.5 w-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                      )}
                    </div>

                    <div className="min-w-0 pb-1">
                      <button
                        type="button"
                        onClick={() => setSearchOpen((v) => !v)}
                        aria-expanded={searchOpen}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] leading-5 text-neutral-500 transition-colors hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
                      >
                        <span
                          className={cn(
                            sim.phase === "searching" &&
                              "hextaui-thinking-trail-shimmer",
                          )}
                        >
                          {sim.phase === "searching"
                            ? `Reading ${currentReadingSource.domain}`
                            : `Searched ${SEARCH_SOURCES.length} websites`}
                        </span>
                        <ChevronDown
                          className={cn(
                            "size-3.5 text-neutral-400 transition-transform duration-200",
                            searchOpen && "rotate-180",
                          )}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {searchOpen && (
                          <motion.div
                            initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-2 flex flex-wrap gap-2">
                              {visibleSources.map((src) => (
                                <SourceChip key={src.id} source={src} />
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* 步骤 2..4：推理分段 */}
                  {REASONING_SECTIONS.map((sec, idx) => {
                    if (idx > sim.activeSectionIdx) return null;
                    const visibleBody = sec.body.slice(0, sim.sectionChars[idx]);
                    const isCurrentReasoning =
                      sim.phase === "reasoning" && sim.activeSectionIdx === idx;
                    const hasNext = idx < sim.activeSectionIdx;

                    return (
                      <div
                        key={sec.id}
                        className="grid grid-cols-[18px_1fr] gap-x-2.5"
                      >
                        <div className="flex flex-col items-center">
                          <span className="flex h-5 items-center justify-center">
                            <Lightbulb className="size-[15px] text-neutral-500 dark:text-neutral-400" />
                          </span>
                          {hasNext && (
                            <span className="mt-1.5 w-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                          )}
                        </div>

                        <div className="min-w-0 pb-1">
                          <div
                            className={cn(
                              "text-[13.5px] leading-5 font-medium text-neutral-500 dark:text-neutral-400",
                              isCurrentReasoning &&
                                "hextaui-thinking-trail-shimmer",
                            )}
                          >
                            {sec.title}
                          </div>
                          {visibleBody && (
                            <p className="mt-1.5 text-[14px] leading-[1.65] text-neutral-900 dark:text-neutral-100">
                              {visibleBody}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 最终流式回答 + 行内引用标签（悬停或点击弹出引用卡） */}
        {(sim.phase === "answering" || sim.phase === "done") && (
          <div
            aria-busy={isAnswering}
            className="flex flex-col gap-3.5 text-[14.5px] leading-[1.7] text-neutral-900 dark:text-neutral-100"
          >
            {p1Text && (
              <p>
                {p1Text}
                {p1Done && (
                  <InlineCitation
                    sources={ANSWER_PARAGRAPHS[0].citations[0]}
                    align="left"
                  />
                )}
                {isAnswering && !p1Done && (
                  <span className="hextaui-thinking-trail-cursor ml-0.5 inline-block h-3.5 w-1.5 rounded-[2px] bg-neutral-400 align-middle" />
                )}
              </p>
            )}

            {p2Text && (
              <p>
                {p2Text}
                {isAnswering && !p3aText && p1Done && (
                  <span className="hextaui-thinking-trail-cursor ml-0.5 inline-block h-3.5 w-1.5 rounded-[2px] bg-neutral-400 align-middle" />
                )}
              </p>
            )}

            {p3aText && (
              <p>
                {p3aText}
                {p3aDone && (
                  <InlineCitation
                    sources={ANSWER_PARAGRAPHS[2].citations[0]}
                    align="center"
                    placement="top"
                  />
                )}
                {p3bText}
                {p3bDone && (
                  <InlineCitation
                    sources={ANSWER_PARAGRAPHS[2].citations[1]}
                    align="left"
                    placement="top"
                  />
                )}
                {isAnswering && !p3bDone && (
                  <span className="hextaui-thinking-trail-cursor ml-0.5 inline-block h-3.5 w-1.5 rounded-[2px] bg-neutral-400 align-middle" />
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("replay");
  const [runId, setRunId] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRunId((n) => n + 1);
          }}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => setReducedMotion((v) => !v)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors",
              reducedMotion
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            减弱动效
          </button>
          <button
            type="button"
            onClick={() => {
              setVariant("replay");
              setRunId((n) => n + 1);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        </div>
      </div>

      <div className="flex w-full justify-center rounded-xl border border-border bg-white px-5 py-6 dark:bg-neutral-950">
        <ThinkingBlock
          key={`${variant}-${runId}`}
          variant={variant}
          reducedMotion={reducedMotion}
        />
      </div>
    </div>
  );
}
