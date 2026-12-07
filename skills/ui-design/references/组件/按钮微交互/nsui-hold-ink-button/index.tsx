// 来源：https://design.helpmarq.com/components/confirm-hold-ink（https://design.helpmarq.com/r/confirm-hold-ink.json） · 许可证：MIT（nikolas-sapa/ns-ui）
// 移植：registry cssVars 挪进 nsui-chi.css 并加前缀；Demo 照原作 demo.tsx（按满后 1.5 秒换 key 复位，可反复按），去掉 min-h-screen 外壳。
// 按住按钮墨水从按下的位置涌上来，快满时微颤；提前松手回缩；按满弹一下换成 Deleted。也可以 Tab 聚焦后按住空格 / 回车
import { useState } from "react";
import "./nsui-chi.css";
import { HoldToConfirm } from "./component";

export default function HoldToConfirmDemo() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <div className="nsui-chi-demo flex flex-col items-center justify-center gap-8 py-10">
      <p className="nsui-chi-label text-xs tracking-[0.2em] text-(--nsui-chi-muted) uppercase">
        ns-ui / confirm-hold-ink — press and hold
      </p>
      <HoldToConfirm
        key={resetKey}
        confirmedLabel="Deleted"
        onConfirm={() => setTimeout(() => setResetKey((k) => k + 1), 1500)}
      >
        Hold to delete
      </HoldToConfirm>
    </div>
  );
}
