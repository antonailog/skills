// 来源：https://uipolish.com/docs/model-picker （UI Polish，cortez/uipolish，MIT）
// 移植：ui/ 下照 registry model-picker.json 原样搬（model-picker / icons / text-morph / text，CSS Modules）；输入框场景用的 PromptInput
//   另取自 https://uipolish.com/r/prompt-input.json（prompt-input / button / animated-size，同为 MIT）。只改了：tokens 收窄到 .uip-mp（深色跟 html.dark）；
//   @property 变量和 keyframes 加 uip-mp 前缀；text-morph 的 findLastIndex 换成等价循环（工程 lib 是 ES2022）；Select 列表 portal 进 .uip-mp
// Demo 照原作 src/previews/model-picker.tsx：两个场景（In the composer / On its own）改成 VariantTabs 切换，各自留出列表展开的高度
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ModelPicker, type ModelOption } from "./ui/model-picker/model-picker";
import { PromptInput } from "./ui/prompt-input/prompt-input";
import styles from "./demo.module.css";
import "./uip-mp-tokens.css";

const MODELS: ModelOption[] = [
  { id: "fast", name: "Fast", description: "Quick answers to short questions" },
  { id: "balanced", name: "Balanced", description: "Everyday writing, code and analysis" },
  { id: "deep", name: "Deep", description: "Thinks longer on hard problems" },
  {
    id: "long-context",
    name: "Long context",
    description: "Whole cookbooks and long threads. Household plan only.",
    disabled: true,
  },
];

const SCENES = [
  { key: "composer", label: "In the composer" },
  { key: "standalone", label: "On its own" },
] as const;
type Scene = (typeof SCENES)[number]["key"];

export default function Demo() {
  const [scene, setScene] = useState<Scene>("composer");
  const [model, setModel] = useState("balanced");
  const [standalone, setStandalone] = useState("fast");
  const [sent, setSent] = useState("");
  const name = MODELS.find((m) => m.id === model)?.name;

  return (
    <div className="uip-mp flex w-full flex-col gap-4">
      <VariantTabs items={SCENES} value={scene} onChange={setScene} />
      {scene === "composer" ? (
        <section className={styles.stage} data-scene="composer">
          <PromptInput
            placeholder="Ask about Saturday’s menu…"
            attachments={false}
            footer={<ModelPicker models={MODELS} value={model} onValueChange={setModel} side="top" />}
            onSubmit={({ text }) => setSent(`Sent “${text}” to ${name}.`)}
          />
          <p className={styles.note} role="status">
            {sent || `Replies use ${name}.`}
          </p>
        </section>
      ) : (
        <section className={styles.stage} data-scene="standalone">
          <div className={styles.toolbar}>
            <span className={styles.label}>Summaries are written by</span>
            <ModelPicker models={MODELS} value={standalone} onValueChange={setStandalone} label="Summary model" />
          </div>
        </section>
      )}
    </div>
  );
}
