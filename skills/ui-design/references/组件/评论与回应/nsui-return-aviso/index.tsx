// Source: https://design.helpmarq.com/components/return-aviso | License: MIT (nikolas-sapa/ns-ui)
// Ported from return-aviso.tsx: extracted CSS with nsui-return-aviso- prefix and registry cssVars
// (--nsui-return-aviso-muted, --nsui-return-aviso-accent), added interactive replay & 3-state transport switcher.
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/lib/utils";
import { ReturnAviso, type AvisoDeliveryState } from "./return-aviso";

const STATES: { value: AvisoDeliveryState; label: string; hint: string }[] = [
  { value: 0, label: "0 · Sent", hint: "存根沿虚线齿孔撕离 12px（未读）" },
  {
    value: 1,
    label: "1 · Delivered",
    hint: "已送达但对方未读——刻意与 Sent 外观一致",
  },
  {
    value: 2,
    label: "2 · Seen",
    hint: "对方打开线程后，存根回传贴合填色并展开时间戳",
  },
];

export default function NsuiReturnAvisoDemo() {
  const [deliveryState, setDeliveryState] = useState<AvisoDeliveryState>(0);
  const [isReplaying, setIsReplaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const handleReplay = () => {
    clearTimers();
    setIsReplaying(true);
    setDeliveryState(0);

    const t1 = window.setTimeout(() => {
      setDeliveryState(1);
    }, 650);

    const t2 = window.setTimeout(() => {
      setDeliveryState(2);
      setIsReplaying(false);
    }, 1500);

    timersRef.current = [t1, t2];
  };

  useEffect(() => clearTimers, []);

  const currentMeta = STATES[deliveryState]!;

  return (
    <div className="nsui-return-aviso-scope w-full rounded-xl border bg-card p-5 shadow-xs text-card-foreground space-y-5">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-1 rounded-lg border bg-muted/40 p-1"
          role="group"
          aria-label="Delivery state"
        >
          {STATES.map((s) => {
            const active = deliveryState === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => {
                  clearTimers();
                  setIsReplaying(false);
                  setDeliveryState(s.value);
                }}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-foreground text-background shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReplay}
          className="h-7 gap-1.5 text-xs"
        >
          <RotateCcw
            className={cn("size-3.5", isReplaying && "animate-spin")}
          />
          {isReplaying ? "传输中..." : "重放回执"}
        </Button>
      </div>

      {/* Main Interactive Specimen */}
      <div className="rounded-lg border bg-background px-5 py-6 space-y-4">
        <p className="text-sm leading-8 text-foreground/90">
          Can{" "}
          <span className="mr-4 inline-block">
            <ReturnAviso
              name="dana"
              href="#dana"
              onClick={(e) => e.preventDefault()}
              deliveryState={deliveryState}
              seenAt="14:22"
              authoredByViewer
            />
          </span>{" "}
          double-check the margin notes before we lock the Q4 print proof?
        </p>

        <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>
            当前状态：<strong className="text-foreground">{currentMeta.label}</strong>
          </span>
          <span>{currentMeta.hint}</span>
        </div>
      </div>

      {/* Rest-State Comparison Row */}
      <div className="space-y-2">
        <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          静态对照（无需悬停即可分辨已读 / 未读）
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-lg border bg-muted/20 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <ReturnAviso
              name="kai"
              href="#kai"
              onClick={(e) => e.preventDefault()}
              deliveryState={1}
            />
            <span className="text-xs text-muted-foreground pl-2">
              等待查看（存根已撕离）
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ReturnAviso
              name="marcus"
              href="#marcus"
              onClick={(e) => e.preventDefault()}
              deliveryState={2}
              seenAt="14:08"
            />
            <span className="text-xs text-muted-foreground">
              已读回执（存根贴合填色）
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
