// 来源：https://kokonutui.com/docs/ai/ai-model-selector （kokonut-labs/kokonutui，registry ai-model-selector.json） · 许可证：MIT
// 移植：ai-model-selector.tsx 原样搬过来（自带 4 个演示模型：Opus 4 档、Sonnet 3 档、Haiku 2 档、GPT 4 档，切模型时滑轨重新分档并换算档位）；
//   原作演示是 <AIModelSelector className="mt-96" defaultOpen />，这里同样默认展开，并把它放进一个简单的输入框底栏，上方留出弹层向上展开的高度
import { ArrowUp } from "lucide-react";
import AIModelSelector from "./ai-model-selector";

export default function Demo() {
  return (
    <div className="flex min-h-[460px] w-full flex-col justify-end">
      <div className="w-full rounded-3xl border border-zinc-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <textarea
          rows={2}
          placeholder="Ask anything…"
          className="block w-full resize-none bg-transparent px-3 pt-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
        />
        <div className="flex items-center justify-between gap-2">
          <AIModelSelector className="w-auto max-w-none" defaultOpen />
          <button
            type="button"
            aria-label="Send"
            className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
