// 来源：https://uselayouts.com/docs/components/holographic-referral-card | 许可证：MIT（iurvish/uselayouts）
// 移植说明：完整呈现原作 HolographicReferralCard 暗黑 3D 全息通行证，顶部增加预设切换与「演示扫光」「聚焦微光」按钮便于试用各状态。

import { useEffect, useRef, useState } from "react";
import { Focus, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { HolographicReferralCard } from "./holographic-referral-card";

const PRESETS = [
  { key: "comet", label: "Comet 内测卡" },
  { key: "referral", label: "推荐邀请函" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function HolographicReferralCardDemo() {
  const [preset, setPreset] = useState<PresetKey>("comet");
  const [demoPose, setDemoPose] = useState<{
    x: number;
    y: number;
    active: boolean;
    focusOnly?: boolean;
  } | null>(null);
  const [sweeping, setSweeping] = useState(false);
  const [focusGlow, setFocusGlow] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const runSweep = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setFocusGlow(false);
    setSweeping(true);
    const start = performance.now();
    const duration = 1800;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      if (t < 1) {
        const angle = t * Math.PI * 2;
        const x = 0.5 + Math.cos(angle) * 0.36;
        const y = 0.5 + Math.sin(angle) * 0.32;
        setDemoPose({ x, y, active: true });
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDemoPose({ x: 0.5, y: 0.5, active: false });
        setSweeping(false);
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const toggleFocusGlow = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      setSweeping(false);
    }
    const next = !focusGlow;
    setFocusGlow(next);
    setDemoPose(
      next
        ? { x: 0.5, y: 0.5, active: true, focusOnly: true }
        : { x: 0.5, y: 0.5, active: false }
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="卡片预设"
          items={PRESETS}
          onChange={setPreset}
          value={preset}
        />
        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={runSweep}
            size="sm"
            type="button"
            variant="outline"
          >
            <Sparkles className="size-3.5" />
            {sweeping ? "扫光中…" : "演示 3D 扫光"}
          </Button>
          <Button
            className="h-8 text-xs"
            onClick={toggleFocusGlow}
            size="sm"
            type="button"
            variant={focusGlow ? "default" : "outline"}
          >
            <Focus className="size-3.5" />
            聚焦微光
          </Button>
        </div>
      </div>

      <div className="flex w-full items-center justify-center py-2">
        {preset === "comet" ? (
          <HolographicReferralCard demoPose={demoPose} />
        ) : (
          <HolographicReferralCard
            ariaLabel="VIP referral invite card"
            demoPose={demoPose}
            description="VIP Invite"
            secondLogo={
              <span className="font-serif text-base leading-none text-white/50">
                08
              </span>
            }
            title="Founding Member"
          />
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        在卡片上移动光标体验 3D 弹性倾斜与全息高光，或按 Tab 聚焦查看柔和微光
      </p>
    </div>
  );
}
