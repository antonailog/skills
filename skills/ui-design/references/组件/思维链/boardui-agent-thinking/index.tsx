// 来源：https://www.boardui.com/zh-hans/components/agent-thinking（BoardUI/boardui，components/application/agent-thinking + styles/globals.css） · 许可证：MIT
// 移植：agent-thinking.tsx 逻辑和参数原样；去掉 useTemplateCopy（文案本地化包装，单语下是恒等），cx 换成 cn；
// BoardUI 的排版类 text-body-medium / text-caption-1-regular 和语义色 text-tertiary 等按 theme.css、typography.css 的原值写成本地类和 CSS 变量；
// globals.css 的 Agent Thinking 段搬进 agent-thinking.css，类名、keyframes 加 id 前缀。
// Demo 照官方页：四种动画用切换条（点波 / 点旋转 / 星星 / 无限），下面垫一个和官方预览同内容的简化输入框；
// 另加语气色切换（默认跟随变体 / subtle / default / primary / accent）。原作只有进行中、没有完成态；「重放」让计时从 0.0s 重新走。
import { useState } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AgentThinking, type AgentThinkingTone, type AgentThinkingVariant } from "./agent-thinking";
import "./agent-thinking.css";

const VARIANTS = [
  { key: "wave", label: "点波 wave" },
  { key: "spin", label: "点旋转 spin" },
  { key: "stars", label: "星星 stars" },
  { key: "infinity", label: "无限 infinity" },
] as const;

const TONES = [
  { key: "auto", label: "默认色" },
  { key: "subtle", label: "subtle" },
  { key: "default", label: "default" },
  { key: "primary", label: "primary" },
  { key: "accent", label: "accent" },
] as const;
type Tone = (typeof TONES)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<AgentThinkingVariant>("wave");
  const [tone, setTone] = useState<Tone>("auto");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRun((r) => r + 1);
          }}
        />
        <VariantTabs items={TONES} value={tone} onChange={setTone} />
      </div>
      <div className="boardui-agent-thinking-scope relative flex h-[280px] w-full flex-col items-center justify-end overflow-hidden rounded-xl border border-border bg-background px-6 pb-8">
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          aria-label="重放"
          className="absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
        <div className="flex w-full max-w-[480px] flex-col gap-3">
          <AgentThinking
            key={run}
            variant={variant}
            label="思考"
            tone={tone === "auto" ? undefined : (tone as AgentThinkingTone)}
            className="px-1"
          />
          {/* 官方预览底下垫的输入框，只做静态外观 */}
          <div className="rounded-2xl border border-border bg-background p-3 shadow-xs">
            <p className="px-1 pb-6 text-sm text-(--color-text-primary)">重新设计定价页面英雄并收紧 CTA 文案。</p>
            <div className="flex items-center gap-2 text-xs text-(--color-text-secondary)">
              <span className="rounded-md bg-muted px-2 py-1">Fable 5</span>
              <span className="rounded-md bg-muted px-2 py-1">主要项目海</span>
              <span className="rounded-md bg-muted px-2 py-1">智能体</span>
              <span className="ml-auto tabular-nums">57%</span>
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-foreground text-background">
                <ArrowUp className="size-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
