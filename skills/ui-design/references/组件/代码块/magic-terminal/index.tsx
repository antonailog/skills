// 来源：https://magicui.design/docs/components/terminal（https://magicui.design/r/terminal.json） · 许可证：MIT（magicuidesign/magicui）
// 移植：terminal.tsx 原样（本来就用 motion/react）。Demo 两个切换分别照官方 terminal-demo.tsx、terminal-demo-2.tsx 原文；
// 「重放」给 Terminal 换 key 重新挂载，从头打字（进入视口才开始播放的逻辑保留）。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AnimatedSpan, Terminal, TypingAnimation } from "./terminal";

function TerminalDemo() {
  return (
    <Terminal>
      <TypingAnimation>&gt; pnpm dlx shadcn@latest init</TypingAnimation>

      <AnimatedSpan className="text-green-500">✔ Preflight checks.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Verifying framework. Found Next.js.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Validating Tailwind CSS.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Validating import alias.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Writing components.json.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Checking registry.</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Updating tailwind.config.ts</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Updating app/globals.css</AnimatedSpan>

      <AnimatedSpan className="text-green-500">✔ Installing dependencies.</AnimatedSpan>

      <AnimatedSpan className="text-blue-500">
        <span>ℹ Updated 1 file:</span>
        <span className="pl-2">- lib/utils.ts</span>
      </AnimatedSpan>

      <TypingAnimation className="text-muted-foreground">Success! Project initialization completed.</TypingAnimation>

      <TypingAnimation className="text-muted-foreground">You may now add components.</TypingAnimation>
    </Terminal>
  );
}

function TerminalDemo2() {
  return (
    <Terminal>
      <TypingAnimation delay={0}>$ ls</TypingAnimation>

      <AnimatedSpan delay={800} className="text-blue-500">
        Documents Downloads Pictures
      </AnimatedSpan>

      <TypingAnimation delay={1600}>$ cd Documents</TypingAnimation>

      <TypingAnimation delay={2400}>$ pwd</TypingAnimation>

      <AnimatedSpan delay={3200} className="text-green-500">
        /home/user/Documents
      </AnimatedSpan>
    </Terminal>
  );
}

const VARIANTS = [
  { key: "init", label: "安装过程" },
  { key: "shell", label: "命令行" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("init");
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
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex min-h-[440px] w-full items-start justify-center">
        {variant === "init" ? <TerminalDemo key={run} /> : <TerminalDemo2 key={run} />}
      </div>
    </div>
  );
}
