// 来源：https://uipolish.com/docs/reasoning （UI Polish，cortez/uipolish，MIT）
// 移植：reasoning.tsx / reasoning.module.css 照原作；tokens.css 收窄到 .uip-r 作用域（深色跟 html.dark）；
// Icon 变形引擎只取 chevron-right 的静态笔画；Demo 照原作 src/previews/reasoning.tsx，三段预览改成 VariantTabs 切换，「Run again」改名「重放」

import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Reasoning } from "./reasoning";
import own from "./demo.module.css";
import "./uip-r-tokens.css";

const REASONING = `Fourteen guests, one main course, two sides, bread and dessert. Two of them are vegetarian and one of the others is a child, so the main needs 11.5 adult portions, plus a vegetarian main for two.

Salmon fillets at about 180 g raw per adult: 11 × 180 g is 1.98 kg, plus half a portion for the child, so roughly 2.1 kg. Buying 2.3 kg leaves room for trimming.

For the vegetarian main, a mushroom and leek galette sized for four covers the two guests and lets others try it.

Sides: roast potatoes at 200 g each comes to 2.8 kg; round to 3 kg because they're always the first thing gone. Green salad, about 60 g of leaves a person, so 850 g, call it four large bags.

Bread: two sourdough loaves cut into 16 slices each is 32 slices, a bit over two per person. Dessert: one lemon tart serves 10, so two tarts.

Drinks: assume half a bottle of wine per adult who drinks, about 10 adults, so 5 bottles, and 4 litres of sparkling water.`;

const STEPS = [
  "Counting guests and portions",
  "Working out the salmon",
  "Choosing a vegetarian main",
  "Sizing the sides",
  "Bread and dessert",
  "Adding the drinks",
];

const stepsFor = (text: string) => STEPS.slice(0, Math.max(1, text.split(/\n{2,}/).filter((p) => p.trim()).length));

const ANSWER =
  "For 14 guests, buy 2.3 kg of salmon, one mushroom and leek galette, 3 kg of potatoes, four bags of salad, two sourdough loaves, two lemon tarts, five bottles of wine and 4 litres of sparkling water.";

const STATIC_REASONING = `The plan for Saturday supper still counts 12 guests. Two more said yes this morning, so the lamb goes from 2.4 kg to 2.8 kg and the shopping list moves from $212 to $236.

Bread and dessert stay the same: two loaves and two tarts already cover 14. The wine was added after the menu went out, so it stays as a separate line.

The new total is $236 before tax. I'll mention the two extra guests in the note to Maya so the change isn't a surprise.`;

const PROMPT = "How much food should I buy for a dinner for 14 guests?";

const VARIANTS = [
  { key: "live", label: "While thinking, then done" },
  { key: "long", label: "Finished, long thought" },
  { key: "opened", label: "Finished, opened" },
] as const;
type V = (typeof VARIANTS)[number]["key"];

function Live() {
  const [run, setRun] = useState(0);
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(true);
  const [answer, setAnswer] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const words = REASONING.split(/(\s+)/);
    let i = 0;
    let out = "";
    const clear = () => timers.current.forEach(clearTimeout);
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

    // 先空等一拍，像模型还没吐字
    function step() {
      if (i >= words.length) {
        later(() => {
          setStreaming(false);
          setAnswer(true);
        }, 500);
        return;
      }
      const take = 2 + (i % 3);
      out += words.slice(i, i + take * 2).join("");
      i += take * 2;
      setText(out);
      later(step, 70 + ((i * 37) % 60));
    }
    later(step, 900);
    return clear;
  }, [run]);

  function again() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setText("");
    setAnswer(false);
    setStreaming(true);
    setRun((r) => r + 1);
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-end">
        <Button variant="secondary" size="sm" onClick={again}>
          重放
        </Button>
      </div>
      {/* 和原作一样：隐形的最高态占位，播放时下面的东西不跳 */}
      <div className={own.reserve}>
        <div className={`${own.message} ${own.ghost}`} aria-hidden="true" inert>
          <p className={own.prompt}>{PROMPT}</p>
          <Reasoning streaming>{REASONING}</Reasoning>
        </div>
        <div className={`${own.message} ${own.ghost}`} aria-hidden="true" inert>
          <p className={own.prompt}>{PROMPT}</p>
          <Reasoning streaming={false} duration={8}>
            {REASONING}
          </Reasoning>
          <p className={own.answer}>{ANSWER}</p>
        </div>
        <div className={own.message}>
          <p className={own.prompt}>{PROMPT}</p>
          <Reasoning key={run} streaming={streaming} steps={text ? stepsFor(text) : undefined}>
            {text}
          </Reasoning>
          <p className={own.answer} data-shown={answer}>
            {answer ? ANSWER : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function UipolishReasoningDemo() {
  const [v, setV] = useState<V>("live");
  return (
    <div className="uip-r flex w-full max-w-[560px] flex-col gap-6">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "live" && <Live />}
      {v === "long" && (
        <div className={own.message}>
          <Reasoning streaming={false} duration={134}>
            {STATIC_REASONING}
          </Reasoning>
          <p className={own.answer} data-shown="true">
            The shopping list for Saturday supper is now $236 before tax. Two more guests add 400 g of lamb and $24;
            bread, dessert and wine are unchanged.
          </p>
        </div>
      )}
      {v === "opened" && (
        <div className={own.message}>
          <Reasoning streaming={false} duration={8} defaultOpen>
            {
              "Two guests can’t eat dairy. The gratin becomes roast potatoes with olive oil, and the tart gets a dairy-free crust. Nothing else on the menu uses butter or cream."
            }
          </Reasoning>
        </div>
      )}
    </div>
  );
}
