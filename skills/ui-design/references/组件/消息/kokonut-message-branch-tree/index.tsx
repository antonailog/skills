// 来源：https://kokonutui.com/docs/ai/ai-branches（https://kokonutui.com/r/ai-branches.json） · 许可证：MIT（kokonut-labs/kokonutui）
// 移植：ai-branches.tsx 原样。Demo 三个切换：「里斯本行程」是文档预览里的默认用法（自带演示数据，编辑后的回复逐词打出）；
// 「流式回复」「流式出错」照文档 demos/ai-branches-stream.tsx：reply 是异步生成器，等 0.7s 后逐词吐出（带光标），出错那条抛 Rate limited，
// 原作的 StreamPlate / useScript 播放台换成 VariantTabs 切换；「重放」重新挂载回到初始分支。
// 用法：点树上的节点切换分支，悬停节点看预览；悬停提问点铅笔编辑，Enter 发送开新分支，Esc 取消；分叉处 ‹ 1/2 › 切换。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AIBranches, { type BranchMessage } from "./ai-branches";

const AFTER_SPACE = /(?<= )/;

const STREAM_MESSAGES: BranchMessage[] = [
  { id: "u1", role: "user", text: "Name ideas for a budgeting app for students." },
  {
    id: "a1",
    role: "assistant",
    parent: "u1",
    text: "Pocket, Tally, Ramen Fund, Semester and Allowance.",
  },
];

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(signal.reason);
    });
  });

/** 文档演示里代替模型 textStream 的生成器 */
const makeReply = (fail: boolean) =>
  async function* reply(prompt: string, _: BranchMessage[], signal: AbortSignal) {
    await wait(700, signal);
    if (fail) {
      throw new Error("Rate limited. Wait a few seconds and send it again.");
    }
    const text = `For “${prompt}”: Penny, Stash, Next Loan and Halfway.`;
    for (const word of text.split(AFTER_SPACE)) {
      await wait(60, signal);
      yield word;
    }
  };

const streamReply = makeReply(false);
const errorReply = makeReply(true);

const VARIANTS = [
  { key: "default", label: "里斯本行程" },
  { key: "stream", label: "流式回复" },
  { key: "error", label: "流式出错" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex w-full justify-center">
        {variant === "default" ? (
          <AIBranches key={`default-${run}`} />
        ) : (
          <AIBranches
            key={`${variant}-${run}`}
            messages={STREAM_MESSAGES}
            reply={variant === "error" ? errorReply : streamReply}
            title="App names"
          />
        )}
      </div>
    </div>
  );
}
