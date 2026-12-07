// 来源：https://ui.cuelark.com/components/model-selector （cuelark/ui，registry model-selector.json + command / popover / theme / motion） · 许可证：MIT
// 移植：model-selector / command / popover 照 registry 原文展开进本文件夹，motion.ts 取同库 motion（GSAP 的 popIn 弹出、cue 缓动、列表滑动高亮）；
//   theme.json 的颜色令牌改成 cuelark-ms.css，只在 Demo 根 .cuelark-ms 上生效，弹层 portal 进 Demo 根（PopoverContent 加了 container）；
//   cue-dash-b 改成带前缀的类，cue-label、h-ctl-lg、shadow-overlay 换成等值的工具类；command 去掉了本组件用不到的 CommandDialog / CommandShortcut，popover 去掉了 marks 选项
// Demo：原作演示的 5 个模型、默认 Claude Sonnet；原作只放一颗按钮，这里放进一个简单输入框的工具栏，下方留出弹层展开的高度
import { useState } from "react";
import { ArrowUpIcon } from "lucide-react";
import { ModelSelector } from "./model-selector";
import "./cuelark-ms.css";

const models = [
  { id: "opus", name: "Claude Opus", provider: "Anthropic", context: "200k", tags: ["reasoning"] },
  { id: "sonnet", name: "Claude Sonnet", provider: "Anthropic", context: "1M", tags: ["balanced"] },
  { id: "gpt5", name: "GPT-5", provider: "OpenAI", context: "400k", tags: ["reasoning"] },
  { id: "gpt5mini", name: "GPT-5 mini", provider: "OpenAI", context: "400k", tags: ["fast"] },
  { id: "gemini", name: "Gemini Pro", provider: "Google", context: "1M", tags: ["multimodal"] },
];

export default function Demo() {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setRoot} className="cuelark-ms relative min-h-[500px] w-full">
      <div className="rounded-xl bg-card text-card-foreground shadow-[0_1px_2px_var(--cl-shade)] ring-1 ring-foreground/10">
        <textarea
          rows={2}
          placeholder="Ask anything…"
          className="block w-full resize-none bg-transparent px-3.5 pt-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between gap-2 p-1.5">
          <ModelSelector models={models} defaultValue="sonnet" container={root} />
          <button
            type="button"
            aria-label="Send"
            className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"
          >
            <ArrowUpIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
