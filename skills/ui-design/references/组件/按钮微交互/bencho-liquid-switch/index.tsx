// 来源：https://bencho.dev/blocks/liq-toggle（https://bencho.dev/r/liq-toggle.json） · 许可证：MIT（cabralorenzo/bencho；Bencho 名称和山羊标不在许可内）
// 移植：framer-motion 改 motion/react；bencho-tokens 只取用到的几个变量，挂在 Demo 外壳上（不进 :root），跟页面深浅色走；类名加 bencho-lq- 前缀。
// Demo 照原站演示页：下方摆原站调参面板里的 Stroke / Speed / Stretch（原站这个块没有 Fill；Volume 是音效，registry 版没有声音，略去）。
// 点一下切换，也可以按住水滴拖过去（过中线就翻），快速拖动时拉长更明显
import { useState } from "react";
import "./liquid-toggle.css";
import { Toggle } from "./Toggle";
import { Choice, KnobPanel, Slider, useFill, type Stroke } from "./knobs";

export default function LiquidToggleDemo() {
  const [fill] = useFill();
  const [stroke, setStroke] = useState<Stroke>("Off");
  const [speed, setSpeed] = useState(50);
  const [stretch, setStretch] = useState(36);

  return (
    <div className="bencho-lq-root flex flex-col items-center gap-6" data-fill={fill} data-stroke={stroke}>
      <Toggle speed={speed} stretch={stretch} />
      <KnobPanel>
        <Choice label="Stroke" options={["Off", "On"] as const} value={stroke} onChange={setStroke} />
        <Slider label="Speed" min={0} max={100} value={speed} onChange={setSpeed} />
        <Slider label="Stretch" min={0} max={100} value={stretch} onChange={setStretch} />
      </KnobPanel>
    </div>
  );
}
