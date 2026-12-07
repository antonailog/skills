// 来源：https://kokonutui.com/docs/ai/ai-citations （kokonut-labs/kokonutui，MIT）
// 移植：ai-citations.tsx 几乎原样保留（自带官方演示数据与完整交互：悬停胶囊句子高亮、单预览卡平滑滑动、400ms 热切换、底部 4 sources 折叠与列表反查高亮）；
// 仅在 place() 中补充检测 .stage 顶部边界，避免卡片在候选卡容器内向上越界裁切。

import AICitations from "./ai-citations";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-lg rounded-xl border border-border/60 bg-white p-6 shadow-xs dark:bg-zinc-950">
      <AICitations />
    </div>
  );
}
