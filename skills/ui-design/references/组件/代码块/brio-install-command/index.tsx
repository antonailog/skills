// 来源：https://brioui.com/docs/components/install-command （Brio UI，brio-ui/brio-ui，MIT · Copyright (c) 2026 Harjot Singh Rana）
// 移植：Demo 照原作文档的 Usage（add="motion"）和 Presets（dev 依赖、exec、create、run）五个块，全部 sync，点任一块的标签其余块按挂载顺序依次跟着换，选择记在 localStorage；
// 顶部 VariantTabs 切「正常 / 减少动效 / 复制失败」，后两个通过移植加的 prop 强制演示；主题 token 取自 brioui.com 站点（深浅两套）
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InstallCommand } from "./install-command";
import "./demo.css";

const VARIANTS = [
  { key: "normal", label: "正常" },
  { key: "reduced", label: "减少动效" },
  { key: "fail", label: "复制失败" },
] as const;

export default function Demo() {
  const [v, setV] = useState<(typeof VARIANTS)[number]["key"]>("normal");
  const extra = { reducedMotion: v === "reduced" ? true : undefined, simulateCopyFailure: v === "fail" };
  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="brio-install-command-demo mx-auto flex w-full max-w-xl flex-col gap-3">
        <InstallCommand add="motion" {...extra} />
        <InstallCommand add={["typescript", "@types/react"]} dev {...extra} />
        <InstallCommand exec="shadcn@latest add button" {...extra} />
        <InstallCommand create="vite@latest my-app" {...extra} />
        <InstallCommand run="dev" {...extra} />
      </div>
    </div>
  );
}
