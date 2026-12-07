// 来源：https://beamline.io/components/reasoning （Beamline UI，dprvda/beamline，MIT，免费样本）
// 移植：Beamline 运行时（UIRoot / appearance / localization / activity）去掉，十来个 hooks 收进 hooks.ts；
// prism 外观和 foundation 里用到的变量、工具类、keyframes 收进 bl-r.css（.bl-r 作用域、bl-r- 前缀）；Geist 字体没打包，用系统字体。
// 原作演示页没有公开源码，Demo 按组件四种 mode 自写：本地计时器逐行推进 → 计时滚动 → 完成后自动收起并显示摘要

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Reasoning, type ReasoningRow, type ReasoningVariant } from "./reasoning";
import "./bl-r.css";

type Script = { label?: string; query?: string; more?: number; rows: ReasoningRow[] };

const SCRIPTS: Record<ReasoningVariant, Script> = {
  // 行文照原作仓库 src/agent-run.tsx 的退款示例
  steps: {
    rows: [
      { primary: "Found order #48213", secondary: "Halden desk lamp" },
      { primary: "Checked the refund policy", secondary: "Full refund within 30 days" },
      { primary: "Refunded $129.00", secondary: "1 retry after a timeout" },
      { primary: "Drafted the reply" },
    ],
  },
  reasoning: {
    rows: [
      { primary: "The customer says the lamp arrived with a cracked shade, and the photo backs that up." },
      { primary: "The order was delivered on 2 Oct, so it is well inside the 30-day window for a full refund." },
      { primary: "Asking for the lamp back would cost more in shipping than it is worth; a refund without a return is the kinder call." },
    ],
  },
  search: {
    label: "Searching the web",
    query: "sourdough hydration for beginners",
    more: 7,
    rows: [
      { primary: "A beginner's guide to hydration", secondary: "theperfectloaf.com", href: "https://www.theperfectloaf.com/" },
      { primary: "Why 70% is the sweet spot", secondary: "kingarthurbaking.com", href: "https://www.kingarthurbaking.com/" },
      { primary: "High hydration without the mess", secondary: "seriouseats.com", href: "https://www.seriouseats.com/" },
      { primary: "Sourdough FAQ", secondary: "breadtopia.com", href: "https://breadtopia.com/" },
    ],
  },
  coding: {
    label: "Working",
    rows: [
      { primary: "Read", secondary: "src/cart/checkout.ts", mono: true },
      { primary: "Searched", secondary: "useCart(", mono: true },
      { primary: "Edited", secondary: "src/cart/checkout.ts", mono: true, add: 12, del: 4 },
      { primary: "Edited", secondary: "src/cart/checkout.test.ts", mono: true, add: 9, del: 1 },
      { primary: "Ran", secondary: "pnpm test checkout", mono: true },
    ],
  },
};

const VARIANTS = [
  { key: "steps", label: "steps" },
  { key: "reasoning", label: "reasoning" },
  { key: "search", label: "search" },
  { key: "coding", label: "coding" },
] as const;

function Run({ mode }: { mode: ReasoningVariant }) {
  const script = SCRIPTS[mode];
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    script.rows.forEach((_, i) => timers.push(window.setTimeout(() => setCount(i + 1), 700 + i * 1300)));
    timers.push(window.setTimeout(() => setDone(true), 700 + script.rows.length * 1300 + 900));
    return () => timers.forEach(clearTimeout);
  }, [script]);

  return (
    <Reasoning
      mode={mode}
      status={done ? "done" : "running"}
      activeLabel={script.label}
      query={script.query}
      more={done ? script.more : undefined}
      rows={script.rows.slice(0, count)}
    />
  );
}

export default function BeamlineReasoningDemo() {
  const [mode, setMode] = useState<ReasoningVariant>("steps");
  const [run, setRun] = useState(0);
  return (
    <div className="bl-r flex w-full max-w-lg flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(m) => {
            setMode(m);
            setRun((r) => r + 1);
          }}
        />
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-700 shadow-sm hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="min-h-[220px]">
        <Run key={`${mode}-${run}`} mode={mode} />
      </div>
    </div>
  );
}
