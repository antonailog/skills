// 来源：https://coss.com/ui/docs/components/slider（slider.json、p-slider-22.json、p-slider-5.json）｜许可证：MIT（cosscom/ui）
// 移植说明：完整保留 Coss UI 基于 Base UI Slider 的双端价格直方图筛选器（p-slider-22）与刻度滑块（p-slider-5）；复用 @/ui/button 与 @/ui/input-group，本地封装 Base UI NumberField 实现双向数值同步。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from "@/ui/input-group";
import { NumberField, NumberFieldInput } from "./number-field";
import { Slider } from "./slider";

const VARIANTS = [
  { key: "histogram", label: "直方图价格区间 (p-slider-22)" },
  { key: "ticks", label: "刻度滑块 (p-slider-5)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const items = [
  { id: 1, price: 80 },
  { id: 2, price: 95 },
  { id: 3, price: 110 },
  { id: 4, price: 125 },
  { id: 5, price: 130 },
  { id: 6, price: 140 },
  { id: 7, price: 145 },
  { id: 8, price: 150 },
  { id: 9, price: 155 },
  { id: 10, price: 165 },
  { id: 11, price: 175 },
  { id: 12, price: 185 },
  { id: 13, price: 195 },
  { id: 14, price: 205 },
  { id: 15, price: 215 },
  { id: 16, price: 225 },
  { id: 17, price: 235 },
  { id: 18, price: 245 },
  { id: 19, price: 255 },
  { id: 20, price: 260 },
  { id: 21, price: 265 },
  { id: 22, price: 270 },
  { id: 23, price: 275 },
  { id: 24, price: 280 },
  { id: 25, price: 285 },
  { id: 26, price: 290 },
  { id: 27, price: 290 },
  { id: 28, price: 295 },
  { id: 29, price: 295 },
  { id: 30, price: 295 },
  { id: 31, price: 298 },
  { id: 32, price: 299 },
  { id: 33, price: 300 },
  { id: 34, price: 305 },
  { id: 35, price: 310 },
  { id: 36, price: 315 },
  { id: 37, price: 320 },
  { id: 38, price: 325 },
  { id: 39, price: 330 },
  { id: 40, price: 335 },
  { id: 41, price: 340 },
  { id: 42, price: 345 },
  { id: 43, price: 350 },
  { id: 44, price: 355 },
  { id: 45, price: 360 },
  { id: 46, price: 365 },
  { id: 47, price: 365 },
  { id: 48, price: 375 },
  { id: 49, price: 380 },
  { id: 50, price: 385 },
  { id: 51, price: 390 },
  { id: 52, price: 395 },
  { id: 53, price: 400 },
  { id: 54, price: 405 },
  { id: 55, price: 410 },
  { id: 56, price: 415 },
  { id: 57, price: 420 },
  { id: 58, price: 425 },
  { id: 59, price: 430 },
  { id: 60, price: 435 },
  { id: 61, price: 440 },
  { id: 62, price: 445 },
  { id: 63, price: 450 },
  { id: 64, price: 455 },
  { id: 65, price: 460 },
  { id: 66, price: 465 },
  { id: 67, price: 470 },
  { id: 68, price: 475 },
  { id: 69, price: 480 },
  { id: 70, price: 485 },
  { id: 71, price: 490 },
  { id: 72, price: 495 },
  { id: 73, price: 495 },
  { id: 74, price: 498 },
  { id: 75, price: 499 },
  { id: 76, price: 500 },
  { id: 77, price: 500 },
  { id: 78, price: 500 },
  { id: 79, price: 515 },
  { id: 80, price: 530 },
  { id: 81, price: 545 },
  { id: 82, price: 560 },
  { id: 83, price: 575 },
  { id: 84, price: 590 },
  { id: 85, price: 605 },
  { id: 86, price: 620 },
  { id: 87, price: 635 },
  { id: 88, price: 650 },
  { id: 89, price: 655 },
  { id: 90, price: 660 },
  { id: 91, price: 665 },
  { id: 92, price: 670 },
  { id: 93, price: 675 },
  { id: 94, price: 680 },
  { id: 95, price: 685 },
  { id: 96, price: 690 },
  { id: 97, price: 695 },
  { id: 98, price: 700 },
  { id: 99, price: 700 },
  { id: 100, price: 700 },
  { id: 101, price: 700 },
  { id: 102, price: 700 },
  { id: 103, price: 700 },
  { id: 104, price: 725 },
  { id: 105, price: 750 },
  { id: 106, price: 775 },
  { id: 107, price: 800 },
  { id: 108, price: 815 },
  { id: 109, price: 830 },
  { id: 110, price: 845 },
  { id: 111, price: 845 },
  { id: 112, price: 845 },
  { id: 113, price: 870 },
  { id: 114, price: 875 },
  { id: 115, price: 880 },
  { id: 116, price: 885 },
  { id: 117, price: 890 },
  { id: 118, price: 895 },
  { id: 119, price: 898 },
  { id: 120, price: 900 },
];

const tickCount = 40;
const min = Math.min(...items.map((item) => item.price));
const max = Math.max(...items.map((item) => item.price));
const priceStep = (max - min) / tickCount;

const itemCounts = Array.from({ length: tickCount }, (_, tick) => {
  const rangeMin = min + tick * priceStep;
  const rangeMax = min + (tick + 1) * priceStep;
  return items.filter((item) => item.price >= rangeMin && item.price < rangeMax)
    .length;
});

const maxCount = Math.max(...itemCounts);

function HistogramPriceSlider() {
  const [values, setValues] = useState([200, 780]);
  const [applied, setApplied] = useState<string | null>(null);

  const updateValue = (index: number, newValue: number | null) => {
    const v = newValue ?? min;
    setApplied(null);
    setValues((prev) => {
      const next = [...prev];
      if (index === 0) {
        next[0] = Math.min(v, prev[1] ?? max);
      } else {
        next[1] = Math.max(v, prev[0] ?? min);
      }
      return next;
    });
  };

  const countItemsInRange = () =>
    items.filter(
      (item) =>
        item.price >= (values[0] ?? min) && item.price <= (values[1] ?? max),
    ).length;

  const isBarInSelectedRange = (index: number) => {
    const rangeMin = min + index * priceStep;
    const rangeMax = min + (index + 1) * priceStep;
    return (
      countItemsInRange() > 0 &&
      rangeMin <= (values[1] ?? max) &&
      rangeMax >= (values[0] ?? min)
    );
  };

  const matchedCount = countItemsInRange();

  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
      <div>
        <div aria-hidden="true" className="flex h-12 w-full items-end px-2">
          {itemCounts.map((count, i) => (
            <div
              className="flex flex-1 justify-center"
              key={String(i)}
              style={{ height: `${(count / maxCount) * 100}%` }}
            >
              <span
                className="mx-px size-full rounded-t-[1px] bg-primary/20 transition-colors data-[selected=true]:bg-primary/55"
                data-selected={isBarInSelectedRange(i)}
              />
            </div>
          ))}
        </div>
        <Slider
          getAriaLabel={(index) =>
            index === 0 ? "Minimum price" : "Maximum price"
          }
          className="*:min-w-0!"
          max={max}
          min={min}
          onValueChange={(v) => {
            setApplied(null);
            setValues(Array.isArray(v) ? [...v] : [v]);
          }}
          value={values}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <InputGroup>
          <NumberField
            max={values[1]}
            min={min}
            onValueChange={(v) => updateValue(0, v)}
            value={values[0]}
          >
            <NumberFieldInput
              aria-label="Minimum price"
              className="text-left"
            />
          </NumberField>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <NumberField
            max={max}
            min={values[0]}
            onValueChange={(v) => updateValue(1, v)}
            value={values[1]}
          >
            <NumberFieldInput
              aria-label="Maximum price"
              className="text-left"
            />
          </NumberField>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <Button
        className="w-full"
        variant="outline"
        onClick={() =>
          setApplied(`Filtered $${values[0]}–$${values[1]} (${matchedCount} items)`)
        }
      >
        Show {matchedCount} items
      </Button>

      {applied && (
        <p className="text-center text-xs text-muted-foreground">{applied}</p>
      )}
    </div>
  );
}

const tickMax = 12;
const skipInterval = 2;
const ticks = [...Array(tickMax + 1)].map((_, i) => i);

function TicksSlider() {
  const [value, setValue] = useState(5);

  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-5 shadow-xs">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">Scale</span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {value} / {tickMax}
        </span>
      </div>
      <Slider
        getAriaLabel={() => "Value selector"}
        value={value}
        onValueChange={(v) => setValue(Array.isArray(v) ? v[0] : v)}
        max={tickMax}
      />
      <div
        aria-label="Value scale from 0 to 12"
        className="mt-2 flex w-full items-center justify-between gap-1 px-2 text-xs font-medium text-muted-foreground"
        role="group"
      >
        {ticks.map((_, i) => (
          <span
            className="flex w-0 flex-col items-center justify-center gap-2"
            key={String(i)}
          >
            <span
              className={
                i % skipInterval !== 0
                  ? "h-0.5 w-px bg-muted-foreground/72"
                  : "h-1 w-px bg-muted-foreground/72"
              }
            />
            <span className={i % skipInterval !== 0 ? "opacity-0" : undefined}>
              {i}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function CossSliderHistogramDemo() {
  const [variant, setVariant] = useState<Variant>("histogram");

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "histogram" ? <HistogramPriceSlider /> : <TicksSlider />}
    </div>
  );
}
