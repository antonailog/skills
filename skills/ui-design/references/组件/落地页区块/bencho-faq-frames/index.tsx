// 自建仿制：参考 https://bencho.dev/blocks/faq-frames，不是原作代码
// 说明：按原站展示图与公开属性说明自建独立外框 FAQ 手风琴（每条问题独享圆角外框、展开高度按 bounce 像素过冲回弹 0–16px、支持 dim 退暗其余关闭项与 Light/Dark Fill 切换）；右侧附紧凑参数面板实时调节原站同款开关。

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Switch } from "@/ui/switch";
import { cn } from "@/lib/utils";
import { FaqFrames, type FaqFrameItem } from "./faq-frames";

const PRESETS = [
  { key: "default", label: "默认（3px 回弹）" },
  { key: "dim", label: "聚焦退暗（Fade the others）" },
  { key: "bouncy", label: "强回弹（12px）" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];
type FillMode = "light" | "dark" | "auto";

const FAQ_ITEMS: readonly FaqFrameItem[] = [
  {
    id: "client-work",
    question: "Can I use it in client work?",
    answer:
      "Yes. Anything you build, personal or commercial, with no credit needed.",
  },
  {
    id: "tailwind",
    question: "Does it work with Tailwind?",
    answer:
      "Yes. Every block is styled with utility classes and drops straight into Tailwind v3 or v4 projects.",
  },
  {
    id: "dark-mode",
    question: "Is there a dark mode?",
    answer:
      "Every frame adapts cleanly to light and dark surfaces with tuned contrast, borders, and subtle elevation.",
  },
  {
    id: "cadence",
    question: "How often are blocks added?",
    answer:
      "New interactive blocks and micro-interactions ship every week and are included automatically.",
  },
] as const;

export default function Demo() {
  const [preset, setPreset] = React.useState<PresetKey>("default");
  const [openId, setOpenId] = React.useState<string | null>("client-work");
  const [dim, setDim] = React.useState(false);
  const [bounce, setBounce] = React.useState(3);
  const [fill, setFill] = React.useState<FillMode>("auto");
  const replayTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
      }
    };
  }, []);

  const applyPreset = (next: PresetKey) => {
    setPreset(next);
    if (next === "default") {
      setDim(false);
      setBounce(3);
    } else if (next === "dim") {
      setDim(true);
      setBounce(3);
    } else {
      setDim(true);
      setBounce(12);
    }
    if (openId === null) {
      setOpenId("client-work");
    }
  };

  const handleReplay = () => {
    const target = openId ?? "client-work";
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
    }
    setOpenId(null);
    replayTimerRef.current = window.setTimeout(() => {
      setOpenId(target);
      replayTimerRef.current = null;
    }, 240);
  };

  const stageBg =
    fill === "light"
      ? "bg-[#f3f3f4]"
      : fill === "dark"
        ? "bg-[#0e0e10]"
        : "bg-[#f3f3f4] dark:bg-[#0e0e10]";

  const bouncePct = (bounce / 16) * 100;

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={PRESETS} value={preset} onChange={applyPreset} />

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="grid h-full grid-cols-1 md:grid-cols-[minmax(0,1fr)_272px]">
          {/* Preview stage */}
          <div
            className={cn(
              "flex h-full items-center justify-center overflow-y-auto px-6 py-8 transition-colors duration-200",
              stageBg,
            )}
          >
            <FaqFrames
              items={FAQ_ITEMS}
              openId={openId}
              onOpenChange={setOpenId}
              bounce={bounce}
              dim={dim}
              fill={fill}
            />
          </div>

          {/* Bencho-style live tuning panel */}
          <aside className="hidden h-full flex-col justify-between border-l border-border bg-card p-5 md:flex">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between pb-1">
                <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
                  FAQ frames
                </h3>
                <button
                  type="button"
                  onClick={handleReplay}
                  title="重放展开回弹"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="size-3" />
                  <span>重放</span>
                </button>
              </div>

              {/* Fill switch */}
              <div className="flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2">
                <span className="text-[12.5px] font-medium text-muted-foreground">
                  Fill
                </span>
                <div className="inline-flex items-center rounded-lg bg-background/80 p-0.5 ring-1 ring-border/60">
                  {(
                    [
                      { key: "light", label: "Light" },
                      { key: "dark", label: "Dark" },
                      { key: "auto", label: "Auto" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setFill(opt.key)}
                      className={cn(
                        "cursor-pointer rounded-md px-2 py-0.5 text-[11.5px] font-medium transition-colors",
                        fill === opt.key
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fade the others (dim) */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-muted/70 px-3 py-2.5">
                <span className="text-[12.5px] font-medium text-foreground">
                  Fade the others
                </span>
                <Switch
                  checked={dim}
                  onCheckedChange={(checked) => setDim(checked)}
                />
              </label>

              {/* Bounce (0–16px) */}
              <div className="relative overflow-hidden rounded-xl bg-muted/70 px-3 py-2.5 select-none">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-foreground/[0.08] transition-[width] duration-75 dark:bg-foreground/[0.14]"
                  style={{ width: `${bouncePct}%` }}
                />
                <div className="relative z-10 flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-foreground">Bounce</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {bounce}px
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Bounce overshoot in pixels"
                  min={0}
                  max={16}
                  step={1}
                  value={bounce}
                  onChange={(e) => setBounce(Number(e.target.value))}
                  className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>

              <p className="px-1 text-[11.5px] leading-relaxed text-muted-foreground">
                点击任意卡片体验高度过冲回弹；开启 Fade the others 后，其余关闭项会退暗并轻微后退。
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setOpenId((cur) => (cur === null ? "client-work" : null))
              }
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-xl bg-foreground text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
            >
              {openId === null ? "展开首条问题" : "全部收起"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
