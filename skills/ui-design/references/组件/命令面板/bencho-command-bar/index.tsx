// 自建仿制：参考 https://bencho.dev/blocks/command，不是原作代码
// 液态融合命令条：按钮与命令输入框通过 SVG 高斯模糊 + Alpha 阈值矩阵（metaball / gooey）实现液态拉伸融合与断开；
// 文本与图标放在未加滤镜的顶层以保持清晰；底部提供 Fill（Light/Dark）、Bridge、Corner、Edge 参数调节与重放按钮。
// 原站未登录/无头模式下预览区为静态图，交互细节依据原站截图、功能描述与参数面板还原。

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTER_ID = "bencho-command-bar-gooey";

type FillMode = "auto" | "light" | "dark";

/** 5 竖条声波图标（对应原站胶囊右侧的图标） */
function WaveformIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 10v4" />
      <path d="M8 7v10" />
      <path d="M12 4.5v15" />
      <path d="M16 7.5v9" />
      <path d="M20 10v4" />
    </svg>
  );
}

/**
 * 紧凑参数滑块条（外观呼应原站右侧控制面板：浅灰圆角条 + 左标题 + 右数值 + 内部进度填充）
 */
function ParamSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-8 cursor-pointer items-center justify-between overflow-hidden rounded-lg bg-neutral-200/70 px-2.5 text-xs select-none dark:bg-neutral-800/80">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 bg-neutral-300/75 transition-[width] duration-75 dark:bg-neutral-700/70"
        style={{ width: `${pct}%` }}
      />
      <span className="relative z-10 font-medium text-neutral-600 dark:text-neutral-300">
        {label}
      </span>
      <span className="relative z-10 font-mono text-[11px] font-medium text-neutral-800 tabular-nums dark:text-neutral-100">
        {value}
        {unit}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 z-20 cursor-pointer opacity-0"
      />
    </label>
  );
}

export default function BenchoCommandBarDemo() {
  // 默认展开成命令条，与原站首屏截图一致；点击右侧图标或收回按钮可液态断开成单个圆钮，再点重新液态融合展开
  const [expanded, setExpanded] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [fillMode, setFillMode] = React.useState<FillMode>("light");
  const [bridge, setBridge] = React.useState(9); // 液桥模糊半径（越大拉伸不断开的距离越远）
  const [corner, setCorner] = React.useState(28); // 圆角半径（默认 28px 即全胶囊）
  const [edge, setEdge] = React.useState(22); // 液面锐度（ColorMatrix alpha 斜率）
  const [submitted, setSubmitted] = React.useState<string | null>(null);
  const [replaying, setReplaying] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const focusOnExpandRef = React.useRef(false);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setReplaying(false);
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  React.useEffect(() => {
    if (expanded && focusOnExpandRef.current) {
      const t = window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 160);
      return () => window.clearTimeout(t);
    }
  }, [expanded]);

  const handleOpen = () => {
    clearTimers();
    focusOnExpandRef.current = true;
    setSubmitted(null);
    setExpanded(true);
  };

  const handleClose = () => {
    clearTimers();
    setQuery("");
    setExpanded(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = query.trim();
    if (!text) {
      handleClose();
      return;
    }
    setSubmitted(text);
    setQuery("");
    setExpanded(false);
  };

  /** 自动重放：收回（液态拉断）→ 停顿 → 展开（液态融合）→ 键入文字（右侧送出圆钮液态分离）→ 清空 */
  const handleReplay = () => {
    clearTimers();
    setSubmitted(null);
    setQuery("");
    setReplaying(true);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    schedule(80, () => setExpanded(false));
    schedule(1050, () => {
      focusOnExpandRef.current = false;
      setExpanded(true);
    });
    const demoText = "Summarize Q4 metrics";
    demoText.split("").forEach((_, idx) => {
      schedule(1750 + idx * 55, () => setQuery(demoText.slice(0, idx + 1)));
    });
    schedule(3300, () => {
      setSubmitted(demoText);
      setQuery("");
      setExpanded(false);
    });
    schedule(4450, () => {
      focusOnExpandRef.current = false;
      setExpanded(true);
      setReplaying(false);
    });
  };

  const hasText = query.trim().length > 0;
  // 展开有文字时，右侧操作圆钮拉出 11px 缝隙：Bridge 调大时可见液态粘连颈部，调小时利落断开
  const pillWidth = expanded ? (hasText ? 276 : 300) : 56;
  const pillOffsetX = expanded ? (hasText ? -28 : 0) : 0;
  const orbOffsetX = expanded ? (hasText ? 149 : 122) : 0;

  // ColorMatrix 的偏移取 -(edge * 0.45)，随 edge 锐度变化保持体积稳定
  const alphaOffset = -(edge * 0.45);
  const darkSurface = fillMode === "dark";

  const surfaceBgClass =
    fillMode === "dark"
      ? "bg-[#222226]"
      : fillMode === "light"
        ? "bg-white"
        : "bg-white dark:bg-[#222226]";

  const stageBgClass =
    fillMode === "dark"
      ? "bg-[#111113] border-neutral-800"
      : fillMode === "light"
        ? "bg-[#f3f3f5] border-neutral-200/90"
        : "bg-[#f3f3f5] border-neutral-200/90 dark:bg-[#111113] dark:border-neutral-800";

  const springConfig = {
    type: "spring" as const,
    stiffness: 320,
    damping: 26,
    mass: 0.9,
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 主演示舞台（仿原站柔和浅灰/深灰底） */}
      <div
        className={cn(
          "relative flex h-[280px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border transition-colors duration-200",
          stageBgClass,
        )}
      >
        {/* 顶部轻量操作栏 */}
        <div className="absolute inset-x-3.5 top-3 flex items-center justify-between text-xs">
          <span
            className={cn(
              "text-[11.5px]",
              darkSurface ? "text-neutral-400" : "text-neutral-500",
            )}
          >
            {expanded ? "输入文字拉出发送圆钮，点右侧收回" : "点按钮液态融成命令框"}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => (expanded ? handleClose() : handleOpen())}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-1 text-[11.5px] font-medium transition-colors",
                darkSurface
                  ? "border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
              )}
            >
              {expanded ? "收回成按钮" : "液态展开"}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11.5px] font-medium transition-colors",
                darkSurface
                  ? "border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
              )}
            >
              <RotateCcw className="size-3" />
              重放
            </button>
          </div>
        </div>

        {/* SVG 液态融合滤镜（仅作用于底层轮廓层，不影响文字清晰度） */}
        <svg className="pointer-events-none absolute size-0" aria-hidden="true">
          <defs>
            <filter id={FILTER_ID} x="-35%" y="-60%" width="170%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={bridge} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${edge} ${alphaOffset}`}
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>

        {/* 液态命令条本体：双层叠放（底层滤波形体 + 顶层清晰交互） */}
        <div
          className="relative flex h-[96px] w-full max-w-[420px] items-center justify-center"
          onKeyDown={(e) => {
            if (e.key === "Escape" && expanded) {
              e.preventDefault();
              handleClose();
            }
          }}
        >
          {/* 底层：纯色形体层（挂 gooey SVG 滤镜，拉出液态连接桥） */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{
              filter: `url(#${FILTER_ID}) drop-shadow(0 6px 18px ${darkSurface ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.06)"})`,
            }}
          >
            {/* 主胶囊形体 */}
            <motion.div
              animate={{
                width: pillWidth,
                x: pillOffsetX,
                borderRadius: corner,
              }}
              transition={springConfig}
              className={cn("absolute h-[56px]", surfaceBgClass)}
            />

            {/* 右侧伴随圆钮形体：收回时融进按钮、展开时嵌在右端、输入时向右拉出形成液桥 */}
            <motion.div
              animate={{
                x: orbOffsetX,
                scale: expanded ? (hasText ? 1 : 0.96) : 1,
                borderRadius: corner,
              }}
              transition={springConfig}
              className={cn("absolute size-[56px]", surfaceBgClass)}
            />
          </div>

          {/* 顶层：清晰交互层（不经滤镜，文字和图标保持锐利） */}
          <form
            onSubmit={handleSubmit}
            className="relative z-10 flex h-[56px] w-full items-center justify-center"
          >
            {/* 展开后的输入框 */}
            <motion.div
              animate={{
                width: pillWidth,
                x: pillOffsetX,
              }}
              transition={springConfig}
              className="absolute flex h-[56px] items-center overflow-hidden"
            >
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    key="input-wrap"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex h-full w-full items-center pr-12 pl-5"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => {
                        if (replaying) clearTimers();
                        setSubmitted(null);
                        setQuery(e.target.value);
                      }}
                      placeholder="Ask anything..."
                      aria-label="Ask anything"
                      className={cn(
                        "w-full bg-transparent text-[17px] font-normal tracking-[-0.01em] outline-none",
                        darkSurface
                          ? "text-neutral-100 placeholder:text-neutral-500"
                          : "text-neutral-900 placeholder:text-neutral-400",
                      )}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* 右侧动态圆钮：未展开时点击展开；展开空输入时点击收回；输入文字后滑出变成发送按钮 */}
            <motion.button
              type={expanded && hasText ? "submit" : "button"}
              onClick={() => {
                if (!expanded) {
                  handleOpen();
                } else if (!hasText) {
                  handleClose();
                }
              }}
              animate={{
                x: orbOffsetX,
              }}
              whileTap={{ scale: 0.93 }}
              transition={springConfig}
              aria-label={
                !expanded
                  ? "Expand command bar"
                  : hasText
                    ? "Submit command"
                    : "Collapse command bar"
              }
              title={
                !expanded
                  ? "点击液态展开命令框"
                  : hasText
                    ? "发送命令"
                    : "点击液态收回成按钮"
              }
              className={cn(
                "absolute flex size-[56px] cursor-pointer items-center justify-center rounded-full outline-none",
                darkSurface
                  ? "text-neutral-300 hover:text-white"
                  : "text-neutral-500 hover:text-neutral-900",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {expanded && hasText ? (
                  <motion.span
                    key="send"
                    initial={{ opacity: 0, scale: 0.65, rotate: -25 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.65, rotate: 25 }}
                    transition={{ duration: 0.16 }}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full",
                      darkSurface
                        ? "bg-white text-neutral-950"
                        : "bg-neutral-900 text-white",
                    )}
                  >
                    <ArrowUp className="size-4" strokeWidth={2.25} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="wave"
                    initial={{ opacity: 0, scale: 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.75 }}
                    transition={{ duration: 0.16 }}
                    className="flex items-center justify-center"
                  >
                    <WaveformIcon className="size-[21px]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* 输入文字时在主胶囊右端提供一个轻量清空按钮 */}
            <AnimatePresence>
              {expanded && hasText && (
                <motion.button
                  key="clear-text"
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear text"
                  style={{ x: 88 }}
                  className={cn(
                    "absolute flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors",
                    darkSurface
                      ? "text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200"
                      : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
                  )}
                >
                  <X className="size-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* 提交结果提示 */}
        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={cn(
                "absolute bottom-3 rounded-full px-3 py-1 text-xs shadow-xs",
                darkSurface
                  ? "bg-neutral-800 text-neutral-200"
                  : "bg-neutral-900 text-white",
              )}
            >
              执行了：{submitted}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 参数面板（对应原站右侧 Fill / Bridge / Corner / Edge 调节项） */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="flex h-8 items-center justify-between rounded-lg bg-neutral-200/70 px-2.5 text-xs dark:bg-neutral-800/80">
          <span className="font-medium text-neutral-600 dark:text-neutral-300">Fill</span>
          <div className="inline-flex rounded-md bg-white/75 p-0.5 dark:bg-neutral-900/80">
            {(["light", "dark"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFillMode(m)}
                className={cn(
                  "cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium capitalize transition-colors",
                  fillMode === m
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <ParamSlider
          label="Bridge"
          value={bridge}
          min={2}
          max={14}
          unit="px"
          onChange={setBridge}
        />
        <ParamSlider
          label="Corner"
          value={corner}
          min={10}
          max={28}
          unit="px"
          onChange={setCorner}
        />
        <ParamSlider label="Edge" value={edge} min={12} max={36} onChange={setEdge} />
      </div>
    </div>
  );
}
