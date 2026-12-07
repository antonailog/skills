// 来源：https://www.assistant-ui.com/elements/model-selector#the-model-picker-design （assistant-ui/assistant-ui，MIT）
// 移植：model-picker.tsx 原样，surfaces.tsx 只内联用到的 paper、field、mono 三个样式常量。
// Demo：模型数据照官方 ModelPickerDemo（默认选 Sonnet 5），「可选」点行切换、对勾缩放淡入；「只读」不传 onSelect，行变成纯展示

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ModelPicker, type PickableModel } from "./model-picker";

const MODELS: readonly PickableModel[] = [
  {
    id: "opus",
    name: "Opus 5",
    family: "Anthropic",
    context: "500k",
    price: "$15/M",
    capabilities: ["vision", "tools", "thinking"],
  },
  {
    id: "sonnet",
    name: "Sonnet 5",
    family: "Anthropic",
    context: "500k",
    price: "$3/M",
    capabilities: ["vision", "tools"],
  },
  {
    id: "haiku",
    name: "Haiku 4.5",
    family: "Anthropic",
    context: "200k",
    price: "$0.80/M",
    capabilities: ["tools"],
  },
  {
    id: "local",
    name: "Qwen3 32B",
    family: "Local",
    context: "128k",
    price: "free",
    capabilities: ["tools"],
  },
];

const VARIANTS = [
  { key: "select", label: "可选" },
  { key: "readonly", label: "只读" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [v, setV] = useState<Variant>("select");
  const [selectedId, setSelectedId] = useState("sonnet");

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} className="self-start" />
      <div className="flex w-full justify-center rounded-xl bg-muted/50 p-8">
        <ModelPicker
          models={MODELS}
          selectedId={selectedId}
          onSelect={v === "select" ? setSelectedId : undefined}
        />
      </div>
    </div>
  );
}
