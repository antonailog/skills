// 来源：https://bencho.dev/blocks/slide-confirm（https://bencho.dev/r/slide-confirm.json） · 许可证：MIT（cabralorenzo/bencho；Bencho 名称和山羊标不在许可内）
// 移植：framer-motion 改 motion/react；bencho-tokens 只取用到的几个变量，挂在 Demo 外壳上（不进 :root）；类名加 bencho-sc- 前缀。
// Demo 照原站演示页：下方摆原站调参面板里的 Fill / Stroke / Speed / Width / Corner（Volume 是音效，原作 registry 版没有声音，略去）。
// 确认后 1.5 秒自动复位是原作自带的，可反复滑。
import { useState } from "react";
import "./slide-confirm.css";
import { SlideConfirm } from "./SlideConfirm";
import { Choice, KnobPanel, Slider, useFill, type Stroke } from "./knobs";

export default function SlideConfirmDemo() {
  const [fill, setFill] = useFill();
  const [stroke, setStroke] = useState<Stroke>("Off");
  const [speed, setSpeed] = useState(50);
  const [width, setWidth] = useState(280);
  const [corner, setCorner] = useState(28);

  return (
    <div className="bencho-sc-root flex flex-col items-center gap-8" data-fill={fill} data-stroke={stroke}>
      <div className="flex h-[140px] w-full items-center justify-center">
        <SlideConfirm speed={speed} width={width} corner={corner} />
      </div>
      <KnobPanel>
        <Choice label="Fill" options={["Light", "Dark"] as const} value={fill} onChange={setFill} />
        <Choice label="Stroke" options={["Off", "On"] as const} value={stroke} onChange={setStroke} />
        <Slider label="Speed" min={0} max={100} value={speed} onChange={setSpeed} />
        <Slider label="Width" min={220} max={380} value={width} onChange={setWidth} unit="px" />
        <Slider label="Corner" min={0} max={28} value={corner} onChange={setCorner} unit="px" />
      </KnobPanel>
    </div>
  );
}
