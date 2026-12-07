// 来源：https://bencho.dev/blocks/rolling-counter（https://bencho.dev/r/rolling-counter.json） · 许可证：MIT（cabralorenzo/bencho；Bencho 名称和山羊标不在许可内）
// 移植：bencho-tokens 只取用到的几个变量，挂在 Demo 外壳上（不进 :root）；类名、自定义属性加 bencho- 前缀。
// Demo 照原站演示页：下方摆原站调参面板里的 Fill / Stroke / Bounce / Stagger / Blur / Corner（Volume 是音效，registry 版没有声音，略去）。
// 点 − / + 一步；按住连发，越按越快，1.5 秒后一次 10；也可以按住数字上下拖、甩出去；聚焦数字后可用上下方向键
import { useState } from "react";
import "./counter.css";
import { Counter } from "./Counter";
import { Choice, KnobPanel, Slider, useFill, type Stroke } from "./knobs";

export default function RollingCounterDemo() {
  const [fill, setFill] = useFill();
  const [stroke, setStroke] = useState<Stroke>("Off");
  const [bounce, setBounce] = useState(45);
  const [stagger, setStagger] = useState(45);
  const [blur, setBlur] = useState(50);
  const [corner, setCorner] = useState(16);

  return (
    <div className="bencho-rct-root flex flex-col items-center gap-8" data-fill={fill} data-stroke={stroke}>
      <div className="flex h-[110px] w-full items-center justify-center">
        <Counter bounce={bounce} stagger={stagger} blur={blur} corner={corner} />
      </div>
      <KnobPanel>
        <Choice label="Fill" options={["Light", "Dark"] as const} value={fill} onChange={setFill} />
        <Choice label="Stroke" options={["Off", "On"] as const} value={stroke} onChange={setStroke} />
        <Slider label="Bounce" min={0} max={100} value={bounce} onChange={setBounce} />
        <Slider label="Stagger" min={0} max={120} value={stagger} onChange={setStagger} unit="ms" />
        <Slider label="Blur" min={0} max={100} value={blur} onChange={setBlur} />
        <Slider label="Corner" min={0} max={28} value={corner} onChange={setCorner} unit="px" />
      </KnobPanel>
    </div>
  );
}
