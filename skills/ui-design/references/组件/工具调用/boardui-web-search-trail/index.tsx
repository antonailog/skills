// 自建仿制：参考 https://boardui.com/zh-hans/components/web-search，不是原作代码
// 还原 BoardUI Pro · Web Search 的弧线引导搜索轨迹、站点品牌标记栈、悬停预览、平滑展开来源列表与流式节奏。

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RiRefreshLine } from "@remixicon/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { WebSearch, type WebSearchStep } from "./web-search";

const VARIANTS = [
  { key: "default", label: "默认演示" },
  { key: "overflow", label: "多来源 (+N)" },
  { key: "in-chat", label: "对话内嵌入" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

/** 与 BoardUI 官方预览页一致的默认示例 */
const DEFAULT_STEPS: WebSearchStep[] = [
  {
    id: "pricing-research",
    label: "搜索团队在组件库中实际支付的费用",
    meta: "5 个结果",
    dwell: 2200,
    sources: [
      {
        title: "Tailwind UI 与构建自己的 UI：成本明细",
        domain: "www.reddit.com",
        brand: "reddit",
        href: "https://www.reddit.com",
      },
      {
        title: "我们在 6 周内交付了我们的设计系统。这是它的成本",
        domain: "www.linkedin.com",
        brand: "linkedin",
        href: "https://www.linkedin.com",
      },
      {
        title: "shadcn/ui — 注册表模型解释",
        domain: "github.com",
        brand: "github",
        href: "https://github.com",
      },
      {
        title: "设计变量实用指南",
        domain: "www.figma.com",
        brand: "figma",
        href: "https://www.figma.com",
      },
      {
        title: "我们如何为组件库定价",
        domain: "www.notion.so",
        brand: "notion",
        href: "https://www.notion.so",
      },
    ],
  },
  {
    id: "x-search",
    label: "搜索 X 为",
    query: "component library OR design system pricing",
    brand: "x",
    meta: "7 帖子",
    dwell: 1500,
  },
  {
    id: "reddit-search",
    label: "在 Reddit 上搜索",
    query: "r/reactjs worth paying for",
    brand: "reddit",
    meta: "12 线程",
    dwell: 1350,
  },
  {
    id: "read-threads",
    label: "阅读最强三线程",
    dwell: 950,
  },
];

/** 演示超过 6 个来源自动折成 +N 计数，以及多步骤带来源分支 */
const OVERFLOW_STEPS: WebSearchStep[] = [
  {
    id: "ai-sdk-docs",
    label: "检索 React 19 流式工具调用架构实践",
    meta: "8 个结果",
    dwell: 1800,
    sources: [
      {
        title: "Vercel AI SDK — Tool Calling & Streaming UI",
        domain: "vercel.com",
        brand: "vercel",
        href: "https://vercel.com",
      },
      {
        title: "vercel/ai — Streaming tool parts RFC",
        domain: "github.com",
        brand: "github",
        href: "https://github.com",
      },
      {
        title: "Show HN: Designing low-latency agent trails",
        domain: "news.ycombinator.com",
        brand: "hackernews",
        href: "https://news.ycombinator.com",
      },
      {
        title: "Stripe Docs — Designing predictable webhook UI",
        domain: "stripe.com",
        brand: "stripe",
        href: "https://stripe.com",
      },
      {
        title: "Deep Dive: Streaming UI Patterns in React 19",
        domain: "www.youtube.com",
        brand: "youtube",
        href: "https://www.youtube.com",
      },
      {
        title: "Figma Engineering — Shared layout animations",
        domain: "www.figma.com",
        brand: "figma",
        href: "https://www.figma.com",
      },
      {
        title: "How to prevent layout shift in streaming chat feeds",
        domain: "stackoverflow.com",
        brand: "stackoverflow",
        href: "https://stackoverflow.com",
      },
      {
        title: "Why progressive disclosure beats raw JSON dumps",
        domain: "medium.com",
        brand: "medium",
        href: "https://medium.com",
      },
    ],
  },
  {
    id: "github-issues",
    label: "检查仓库实现",
    query: "web-search trail curved rail",
    brand: "github",
    meta: "3 个结果",
    dwell: 1400,
    sources: [
      {
        title: "Compound disclosure pattern for agent sources",
        domain: "github.com",
        brand: "github",
        href: "https://github.com",
      },
      {
        title: "Design tokens for nested timeline connectors",
        domain: "www.notion.so",
        brand: "notion",
        href: "https://www.notion.so",
      },
      {
        title: "Comparing collapsed favicon stacks vs citation chips",
        domain: "www.reddit.com",
        brand: "reddit",
        href: "https://www.reddit.com",
      },
    ],
  },
  {
    id: "synthesize",
    label: "交叉核对关键结论",
    dwell: 800,
  },
];

/** 对话内嵌入示例 */
const CHAT_STEPS: WebSearchStep[] = [
  {
    id: "chat-pricing",
    label: "搜索团队在组件库中实际支付的费用",
    meta: "5 个结果",
    dwell: 1650,
    sources: DEFAULT_STEPS[0].sources,
  },
  {
    id: "chat-x",
    label: "搜索 X 为",
    query: "design system buy vs build 2026",
    brand: "x",
    meta: "7 帖子",
    dwell: 1150,
  },
  {
    id: "chat-summary",
    label: "整理成本区间与选型建议",
    dwell: 800,
  },
];

export default function BoardUIWebSearchTrailDemo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [runId, setRunId] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    setCompleted(false);
    setRunId((n) => n + 1);
  };

  const handleRerun = () => {
    setCompleted(false);
    setRunId((n) => n + 1);
  };

  return (
    <div className="flex w-full max-w-[580px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
      </div>

      {/* 演示舞台卡片：保留干净白底/深色底，还原原站预览质感 */}
      <div className="w-full rounded-2xl border border-neutral-200/90 bg-white px-6 py-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-950">
        {variant === "default" && (
          <div className="flex flex-col">
            <WebSearch
              key={`default-${runId}`}
              heading="跑了 3 次搜索"
              headingDwell={1350}
              steps={DEFAULT_STEPS}
              working="工作"
              sourcesLabel="来源"
              onComplete={() => setCompleted(true)}
            />

            <AnimatePresence>
              {completed && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="mt-5"
                >
                  <button
                    type="button"
                    onClick={handleRerun}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                  >
                    <RiRefreshLine className="size-3.5" />
                    <span>再次运行</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {variant === "overflow" && (
          <div className="flex flex-col">
            <WebSearch
              key={`overflow-${runId}`}
              heading="跑了 2 次深度检索"
              headingDwell={950}
              steps={OVERFLOW_STEPS}
              working="检索中"
              sourcesLabel="来源"
              maxVisibleBadges={6}
              onComplete={() => setCompleted(true)}
            />

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3.5 dark:border-neutral-900">
              <span className="text-[12px] text-neutral-400 dark:text-neutral-500">
                悬停站点圆标看来源预览，点击「来源」或 +2 展开全部
              </span>
              <button
                type="button"
                onClick={handleRerun}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <RiRefreshLine className="size-3.5" />
                <span>再次运行</span>
              </button>
            </div>
          </div>
        )}

        {variant === "in-chat" && (
          <div className="flex flex-col gap-5">
            {/* 用户提问气泡 */}
            <div className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl rounded-br-md bg-neutral-100 px-3.5 py-2 text-[13.5px] leading-relaxed text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                中型研发团队买一套商用组件库，一般实际预算和回本周期是多少？
              </div>
            </div>

            {/* AI 回复：先流式输出搜索轨迹，onComplete 后浮现正文结论 */}
            <div className="flex flex-col gap-4">
              <WebSearch
                key={`chat-${runId}`}
                heading="跑了 2 次搜索"
                headingDwell={900}
                steps={CHAT_STEPS}
                working="工作"
                sourcesLabel="来源"
                onComplete={() => setCompleted(true)}
              />

              <AnimatePresence>
                {completed && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-2 text-[13.5px] leading-6 text-neutral-700 dark:text-neutral-300"
                  >
                    <p>
                      综合社区案例与团队复盘，商用组件库的一次性授权多在{" "}
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">
                        $299 – $1,500
                      </span>{" "}
                      区间；如果从零自建同等覆盖度的设计系统，通常需要 4–6
                      周前端与设计人力。
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleRerun}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                      >
                        <RiRefreshLine className="size-3.5" />
                        <span>重放对话</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
