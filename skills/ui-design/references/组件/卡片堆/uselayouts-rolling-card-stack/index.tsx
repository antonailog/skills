// Source: https://uselayouts.com/docs/components/rolling-card-stack | License: MIT
// Demo wrapper: provides manual vs auto-play toggle via VariantTabs on top of the original RollingCardStack (which includes Desktop/Mobile switcher, drag, click, pagination dots, and keyboard navigation).
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RollingCardStack } from "./rolling-card-stack";

const MODES = [
  { key: "manual", label: "手动交互" },
  { key: "autoplay", label: "自动轮播（悬停暂停）" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function RollingCardStackDemo() {
  const [mode, setMode] = useState<Mode>("manual");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={setMode}
        ariaLabel="轮播模式"
      />
      <RollingCardStack
        autoPlay={mode === "autoplay"}
        autoPlayInterval={3000}
        showDeviceToggle
        showPagination
      />
    </div>
  );
}
