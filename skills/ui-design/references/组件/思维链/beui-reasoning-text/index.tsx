// 来源：https://beui.dev/components/agents/loading-states/reasoning-text（starc007/ui-components，registry https://beui.dev/r/reasoning-text.json） · 许可证：MIT
// 移植：reasoning-text.tsx、text-scramble.tsx、ease.ts、messages.ts 原样；去掉 i18n（只留 labels 覆盖 + 英文默认）；
// loader.tsx 只留用到的 ASCII 转圈；流光 keyframes 和标记类改名 beui-reasoning-text-shimmer。
// Demo 照官方 preview：三种换法、各自的短句、max-w-sm、text-base；「全部」是官方 preview 原样三行并排，另外三个单看一种。
// 原作只有进行中的轮换，没有完成态，这里不另造；「重放」从第一句重新开始。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ReasoningText, type ReasoningTextVariant } from "./reasoning-text";

const EXAMPLES: { label: string; variant: ReasoningTextVariant; phrases: string[] }[] = [
  {
    label: "Cascade",
    variant: "cascade",
    phrases: ["Thinking", "Reading the request", "Working through the details", "Preparing the answer"],
  },
  {
    label: "Swap",
    variant: "swap",
    phrases: ["Thinking", "Reading the request", "Working through the details", "Preparing the answer"],
  },
  {
    label: "Scramble",
    variant: "scramble",
    phrases: ["Thinking", "Searching", "Reasoning", "Composing"],
  },
];

const TABS = [
  { key: "all", label: "全部" },
  { key: "cascade", label: "Cascade 逐字落入" },
  { key: "swap", label: "Swap 淡入上滑" },
  { key: "scramble", label: "Scramble 乱码解码" },
] as const;
type Tab = (typeof TABS)[number]["key"];

export default function Demo() {
  const [tab, setTab] = useState<Tab>("all");
  const [run, setRun] = useState(0);
  const shown = tab === "all" ? EXAMPLES : EXAMPLES.filter((e) => e.variant === tab);

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs
        items={TABS}
        value={tab}
        onChange={(k) => {
          setTab(k);
          setRun((r) => r + 1);
        }}
      />
      <div className="relative flex h-[260px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background px-6">
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          aria-label="重放"
          className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
        <div key={run} className="grid w-full max-w-sm gap-7">
          {shown.map(({ label, variant, phrases }) => (
            <div key={variant} className="grid gap-2">
              <span className="text-[11px] font-medium tracking-wider text-muted-foreground/60 uppercase">{label}</span>
              <ReasoningText variant={variant} phrases={phrases} className="text-base" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
