// 来源：https://eased.dev/components/thinking-bar （Eased，easedui/ui，MIT）
// 移植：thinking-bar 和它依赖的 auto-height / number-roll / text-swap / shimmer-text / thinking-core（use-elapsed、use-status-carousel）/ motion 原样搬进本文件夹；
// eased-tokens 的 Tailwind 主题类（text-ui、text-text-muted、hover-fine: ……）换成任意值类 + .eased-tb 作用域里的 --eased-* 变量；
// shimmer 的内联 <style> 挪进 eased-tb.css 并加前缀；Demo 照原作 thinking-bar-demo.tsx，DemoFrame 照 eased-demo-frame 手写，Button 换成本地按钮；
// 另加 inline / row 两种排布的切换（原作 demo 只演示 inline）

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { enter, useSafeReducedMotion } from "./motion";
import { ThinkingBar } from "./thinking-bar";
import "./eased-tb.css";

const TRACE = [
  "The team is on monthly at $14 a seat, 18 seats, renewing 1 March.",
  "Six seats added in March prorate on either plan, so they cancel out.",
  "Yearly is $140 a seat: 24 × 140 = $3,360, against 24 × 14 × 12 = $4,032.",
  "Yearly saves $672 even with the mid-year seats. Worth saying it locks the count until renewal.",
];

const ANSWER =
  "Yes. With 24 seats, yearly comes to $3,360 against $4,032 on monthly, so you save $672. The six March seats are prorated either way. The one catch: on yearly you can add seats any time, but you can't drop below 24 until renewal.";

const THINK_MS = 6400;

const VARIANTS = [
  { key: "inline", label: "inline" },
  { key: "row", label: "row" },
] as const;

const TEXT_UI = "text-[0.875rem]/[1.45] tracking-[-0.006em]";

export default function ThinkingBarDemo() {
  const [variant, setVariant] = useState<"inline" | "row">("inline");
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState<"thinking" | "done">("thinking");
  const [traced, setTraced] = useState(1);
  const [words, setWords] = useState(0);
  const reduced = useSafeReducedMotion();
  const answer = ANSWER.split(" ");

  // 脚本：思考时推理逐行落下，结束后答案逐词流出
  useEffect(() => {
    const timers = [
      ...TRACE.slice(1).map((_, i) => window.setTimeout(() => setTraced(i + 2), ((i + 1) * THINK_MS) / TRACE.length)),
      window.setTimeout(() => setStatus("done"), THINK_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [run]);

  useEffect(() => {
    if (status !== "done" || words >= answer.length) return;
    const t = window.setTimeout(() => setWords((w) => Math.min(answer.length, w + 1 + Math.round(Math.random() * 2))), 45 + Math.random() * 70);
    return () => clearTimeout(t);
  }, [status, words, answer.length]);

  const replay = () => {
    setStatus("thinking");
    setTraced(1);
    setWords(0);
    setRun((r) => r + 1);
  };

  return (
    <div className="eased-tb flex w-full max-w-[28rem] flex-col gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          replay();
        }}
      />
      {/* eased-demo-frame：420px 高、16px 圆角、48px 标题栏 */}
      <div
        className={`@container relative flex h-[420px] w-full min-w-0 flex-col overflow-hidden rounded-(--eased-radius-panel) border border-(--eased-line-subtle) bg-(--eased-surface) ${TEXT_UI} text-(--eased-text)`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-4">
          <p className={`truncate ${TEXT_UI} font-medium text-(--eased-text)`}>Billing assistant</p>
          <button
            type="button"
            onClick={replay}
            className={`-me-2 inline-flex h-8 cursor-pointer items-center rounded-(--eased-radius-control-sm) px-2 ${TEXT_UI} font-medium text-(--eased-text-secondary) transition-colors duration-150 eased-tb-focus-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-(--eased-surface-hover) [@media(hover:hover)_and_(pointer:fine)]:hover:text-(--eased-text)`}
          >
            重放
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 [scrollbar-width:thin]">
          <p className={`ml-auto max-w-[85%] rounded-(--eased-radius-panel) bg-(--eased-surface-sunken) px-3.5 py-2 ${TEXT_UI} text-(--eased-text) text-pretty`}>
            What are we paying now?
          </p>
          <p className={`${TEXT_UI} text-(--eased-text) text-pretty`}>$252 a month: 18 seats on monthly at $14 each, renewing 1 March.</p>
          <p className={`ml-auto max-w-[85%] rounded-(--eased-radius-panel) bg-(--eased-surface-sunken) px-3.5 py-2 ${TEXT_UI} text-(--eased-text) text-pretty`}>
            If we add 6 seats in March, is yearly still cheaper?
          </p>

          <div className="flex flex-col gap-3">
            <ThinkingBar
              key={run}
              status={status}
              variant={variant}
              lines={["Reading your plan", "Prorating 6 seats from March", "Comparing monthly and yearly"]}
            >
              <div className="flex flex-col gap-1.5">
                {TRACE.slice(0, traced).map((line) => (
                  <motion.p
                    key={line}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={enter}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            </ThinkingBar>

            {words > 0 && (
              <p className={`${TEXT_UI} text-(--eased-text) text-pretty`} aria-live="polite">
                {answer.slice(0, words).map((w, i) => (
                  <motion.span
                    key={i}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    transition={enter}
                  >
                    {w}{" "}
                  </motion.span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
