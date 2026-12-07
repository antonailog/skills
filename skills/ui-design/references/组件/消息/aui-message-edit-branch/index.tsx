// 来源：https://www.assistant-ui.com/elements/edit-message 与 https://www.assistant-ui.com/elements/message-branches（r.assistant-ui.com/elements-edit-message.json、elements-message-branches.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：edit-message / message-branches / surfaces 原样（standalone 版，纯 props，不需要 @assistant-ui/react 运行时）。
// Demo：「编辑 + 翻页」把官方两个 demo 上下摆成一轮对话（点用户消息原地编辑，取消还原、发送收起；回复下面 ‹ 1 / 3 › 翻页）；
// 另外三个切换照官方 states 夹具（单条回复用单数提示、没有回复不提示、只有一个版本不显示翻页），这里都接上本地 state 能点。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { EditMessage } from "./edit-message";
import { MessageBranches } from "./message-branches";

const ORIGINAL = "Explain how the composer keeps its draft.";

const BRANCHES = [
  "Persist the composer draft in the runtime with the thread id as its key. When the active thread changes, read that value back into the composer.",
  "Keep drafts in a thread keyed runtime map, then hydrate the composer whenever a new thread becomes active. Delete the matching entry only after a successful send.",
  "Treat each draft as thread state instead of component state. Restoring it on thread selection keeps the composer stable without adding a second store.",
];

/** 官方 demo/elements/edit-message.tsx 的本地 state 写法 */
function EditStory({
  original,
  discardedReplies,
  startEditing,
}: {
  original: string;
  discardedReplies: number;
  startEditing: boolean;
}) {
  const [value, setValue] = useState(original);
  const [editing, setEditing] = useState(startEditing);

  return (
    <EditMessage
      value={value}
      discardedReplies={discardedReplies}
      editing={editing}
      onValueChange={setValue}
      onStartEdit={() => setEditing(true)}
      onCancel={() => {
        setValue(original);
        setEditing(false);
      }}
      onSave={() => setEditing(false)}
    />
  );
}

function BranchesStory({ variants }: { variants: readonly string[] }) {
  const [index, setIndex] = useState(0);
  return <MessageBranches variants={variants} index={index} onIndexChange={setIndex} />;
}

const VARIANTS = [
  { key: "thread", label: "编辑 + 翻页" },
  { key: "one-reply", label: "单条回复提示" },
  { key: "no-loss", label: "没有回复" },
  { key: "single", label: "只有一个版本" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("thread");

  return (
    <div className="flex w-full flex-col gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="flex min-h-64 w-full justify-center py-2">
        <div key={variant} className="flex w-full max-w-sm flex-col gap-5">
          {variant === "thread" && (
            <>
              <EditStory original={ORIGINAL} discardedReplies={3} startEditing={false} />
              <BranchesStory variants={BRANCHES} />
            </>
          )}
          {variant === "one-reply" && (
            <>
              <EditStory
                original="Explain how the composer keeps its draft between threads."
                discardedReplies={1}
                startEditing
              />
              <BranchesStory variants={BRANCHES.slice(0, 1)} />
            </>
          )}
          {variant === "no-loss" && (
            <EditStory original={ORIGINAL} discardedReplies={0} startEditing />
          )}
          {variant === "single" && (
            <>
              <EditStory original={ORIGINAL} discardedReplies={1} startEditing={false} />
              <BranchesStory variants={BRANCHES.slice(0, 1)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
