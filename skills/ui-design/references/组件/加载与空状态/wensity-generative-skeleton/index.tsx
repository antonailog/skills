// 来源：https://ui.wensity.com/r/generative-skeleton-mesh.json & https://ui.wensity.com/r/shimmering-skeleton-wrapper.json（演示页 https://ui.wensity.com/primitives/generative-skeleton-mesh） | 许可证：MIT（wensity/registry）
// 移植改动：framer-motion 改为 motion/react；将内联 <style> 移至带前缀的 CSS 文件并补全 ShimmeringSkeletonWrapper 依赖的 shimmer-bg keyframe；通过 VariantTabs 完整展示极光呼吸网格与统一扫光包裹器两套形态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { GenerativeSkeletonMesh } from "./generative-skeleton-mesh";
import {
  ShimmeringSkeletonWrapper,
  SkeletonBox,
  SkeletonCircle,
  SkeletonLine,
} from "./shimmering-skeleton-wrapper";
import "./wensity-generative-skeleton.css";

const TABS = [
  { key: "mesh", label: "Generative Mesh 极光网格" },
  { key: "wrapper", label: "Shimmer Wrapper 统一扫光" },
] as const;

type Tab = (typeof TABS)[number]["key"];

export default function WensityGenerativeSkeletonDemo() {
  const [tab, setTab] = useState<Tab>("mesh");
  const [lines, setLines] = useState(4);
  const [speed, setSpeed] = useState(1);
  const [wrapperLoading, setWrapperLoading] = useState(true);
  const [duration, setDuration] = useState(1.6);

  return (
    <div className="wgs-scope flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={TABS} value={tab} onChange={setTab} />
        {tab === "mesh" ? (
          <div className="flex items-center gap-1.5">
            {([3, 4, 6] as const).map((n) => (
              <Button
                key={n}
                type="button"
                size="sm"
                variant={lines === n ? "default" : "outline"}
                onClick={() => setLines(n)}
              >
                {n} 行
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setSpeed((s) => (s === 1 ? 1.8 : s === 1.8 ? 0.65 : 1))
              }
            >
              速率 {speed}x
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={wrapperLoading ? "default" : "outline"}
              onClick={() => setWrapperLoading((v) => !v)}
            >
              {wrapperLoading ? "加载中（点此显示内容）" : "已就绪（点此恢复骨架）"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setDuration((d) => (d === 1.6 ? 1.0 : d === 1.0 ? 2.4 : 1.6))
              }
            >
              周期 {duration}s
            </Button>
          </div>
        )}
      </div>

      {tab === "mesh" ? (
        <GenerativeSkeletonMesh lines={lines} speed={speed} />
      ) : (
        <div className="rounded-2xl border bg-card p-5">
          {wrapperLoading ? (
            <ShimmeringSkeletonWrapper
              loading={wrapperLoading}
              duration={duration}
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-3">
                <SkeletonCircle size={40} delay={0} />
                <div className="flex flex-1 flex-col gap-2">
                  <SkeletonLine width="42%" height={13} delay={60} />
                  <SkeletonLine width="28%" height={10} delay={110} />
                </div>
                <SkeletonBox width={68} height={26} radius={9999} delay={150} />
              </div>

              <SkeletonBox width="100%" height={116} radius={12} delay={180} />

              <div className="flex flex-col gap-2.5">
                <SkeletonLine width="100%" height={11} delay={220} />
                <SkeletonLine width="88%" height={11} delay={260} />
                <SkeletonLine width="64%" height={11} delay={300} />
              </div>
            </ShimmeringSkeletonWrapper>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  WN
                </div>
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium text-foreground">
                    Weekly Design Digest
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Updated 2 minutes ago
                  </span>
                </div>
                <span className="rounded-full border px-2.5 py-1 text-xs font-medium text-foreground">
                  Published
                </span>
              </div>

              <div className="flex h-[116px] items-center justify-between rounded-xl border bg-muted/40 px-5">
                <div>
                  <p className="text-xs text-muted-foreground">Synthesis Latency</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                    142 ms
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Cache Hit Rate</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                    98.4%
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-sm leading-relaxed text-muted-foreground">
                <p>
                  ShimmeringSkeletonWrapper synchronizes sweep duration and
                  tokens across nested SkeletonCircle, SkeletonBox, and
                  SkeletonLine primitives with optional stagger delays.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
