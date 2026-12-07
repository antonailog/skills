// 来源：https://bencho.dev/blocks/emoji-reactions（https://bencho.dev/r/emoji-reactions.json） · 许可证：MIT（bencho.dev Free blocks；品牌名与山羊标除外）
// 移植：framer-motion 改 motion/react；bencho-tokens 挂在 Demo 外壳上不进 :root；所有类名与 keyframes 加 bencho-emoji-reactions- 前缀。
// 交互：点 + 让消息本体变形为表情选择胶囊，悬停放大并播独立微动效，选中后表情沿弧线飞落到计数 chip 并滚动数字；点 chip 可加入或退出反应。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import "./reactions.css";
import { Reactions, type EmojiSetName } from "./Reactions";
import { Choice, KnobPanel, Slider, useFill, type Stroke } from "./knobs";

export default function BenchoEmojiReactionsDemo() {
  const [fill, setFill] = useFill();
  const [stroke, setStroke] = useState<Stroke>("On");
  const [set, setSet] = useState<EmojiSetName>("Work");
  const [magnify, setMagnify] = useState(50);
  const [bounce, setBounce] = useState(45);
  const [corner, setCorner] = useState(20);
  const [resetKey, setResetKey] = useState(0);

  return (
    <div
      className="bencho-emoji-reactions-root flex w-full flex-col items-center gap-5"
      data-fill={fill}
      data-stroke={stroke}
    >
      <Reactions
        key={resetKey}
        set={set}
        magnify={magnify}
        bounce={bounce}
        corner={corner}
      />

      <KnobPanel>
        <Choice
          label="Set"
          options={["Work", "Classic", "Hearts"] as const}
          value={set}
          onChange={setSet}
        />
        <Choice
          label="Fill"
          options={["Light", "Dark"] as const}
          value={fill}
          onChange={setFill}
        />
        <Choice
          label="Stroke"
          options={["Off", "On"] as const}
          value={stroke}
          onChange={setStroke}
        />
        <Slider label="Magnify" min={0} max={100} value={magnify} onChange={setMagnify} />
        <Slider label="Bounce" min={0} max={100} value={bounce} onChange={setBounce} />
        <Slider
          label="Corner"
          min={0}
          max={24}
          value={corner}
          onChange={setCorner}
          unit="px"
        />
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="flex h-[32px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <RotateCcw className="size-3.5" />
          Reset chips
        </button>
      </KnobPanel>
    </div>
  );
}
