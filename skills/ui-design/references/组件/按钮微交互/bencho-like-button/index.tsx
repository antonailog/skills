// 来源：https://bencho.dev/blocks/like（https://bencho.dev/r/like.json） · 许可证：MIT（cabralorenzo/bencho；Bencho 名称和山羊标不在许可内）
// 移植：framer-motion 改 motion/react；bencho-tokens 只取用到的几个变量，挂在 Demo 外壳上（不进 :root）；类名、keyframes 加 bencho- 前缀。
// Demo 照原站演示页：下方摆原站调参面板里的 Fill / Stroke / Color / Effect / Burst / Corner（Volume 是音效，registry 版没有声音，略去）。
// 点一下点赞（心形弹满 + 粒子 + 计数 +1），再点取消（计数 -1），可反复点
import { useState } from "react";
import "./like.css";
import { Like } from "./Like";
import { Choice, KnobPanel, Slider, useFill, type Stroke } from "./knobs";

export default function LikeDemo() {
  const [fill, setFill] = useFill();
  const [stroke, setStroke] = useState<Stroke>("Off");
  const [color, setColor] = useState<"Red" | "Ink">("Red");
  const [effect, setEffect] = useState<"Bloom" | "Firework">("Bloom");
  const [burst, setBurst] = useState(50);
  const [corner, setCorner] = useState(22);

  return (
    <div className="bencho-lk-root flex flex-col items-center gap-4" data-fill={fill} data-stroke={stroke}>
      <Like color={color} effect={effect} burst={burst} corner={corner} />
      <KnobPanel>
        <Choice label="Fill" options={["Light", "Dark"] as const} value={fill} onChange={setFill} />
        <Choice label="Stroke" options={["Off", "On"] as const} value={stroke} onChange={setStroke} />
        <Choice label="Color" options={["Red", "Ink"] as const} value={color} onChange={setColor} />
        <Choice label="Effect" options={["Bloom", "Firework"] as const} value={effect} onChange={setEffect} />
        <Slider label="Burst" min={0} max={100} value={burst} onChange={setBurst} />
        <Slider label="Corner" min={0} max={22} value={corner} onChange={setCorner} unit="px" />
      </KnobPanel>
    </div>
  );
}
