// 来源：https://hextaui.com/r/skeleton.json & https://hextaui.com/r/use-delayed-loading.json（演示页 https://hextaui.com/docs/skeleton） | 许可证：MIT（preetsuthar17/HextaUI 开源免费仓库）
// 移植改动：将 HextaUI theme.json 的 shimmer / skeleton-pulse keyframes 与 ease-out-quint 曲线收窄到 .hxsd-scope 并加前缀；提供快/慢请求模拟（直观对比 150ms 防闪烁延迟与 400ms 最短持续时间）、三种动画模式与 LTR/RTL 方向切换。

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Clock, Zap } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Skeleton,
  SkeletonText,
  type SkeletonAnimation,
} from "./skeleton";
import { useDelayedLoading } from "./use-delayed-loading";
import "./hextaui-skeleton-delayed.css";

const ANIMATIONS: readonly { key: SkeletonAnimation; label: string }[] = [
  { key: "shimmer", label: "Shimmer 扫光" },
  { key: "pulse", label: "Pulse 呼吸" },
  { key: "none", label: "None 静态" },
];

export default function HextauiSkeletonDelayedDemo() {
  const [animation, setAnimation] = useState<SkeletonAnimation>("shimmer");
  const [rawLoading, setRawLoading] = useState(true);
  const [rtl, setRtl] = useState(false);
  const [lastNote, setLastNote] = useState("当前为常驻加载态，可点击上方按钮测试防闪烁");
  const timerRef = useRef<number | null>(null);

  const delayedLoading = useDelayedLoading(rawLoading, {
    delay: 150,
    minDuration: 400,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const simulateRequest = (ms: number, label: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setRawLoading(true);
    setLastNote(label);
    timerRef.current = window.setTimeout(() => {
      setRawLoading(false);
      timerRef.current = null;
    }, ms);
  };

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="hxsd-scope flex w-full flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2" dir="ltr">
        <VariantTabs
          items={ANIMATIONS}
          value={animation}
          onChange={setAnimation}
        />
        <Button
          type="button"
          size="sm"
          variant={rtl ? "default" : "outline"}
          onClick={() => setRtl((v) => !v)}
        >
          <ArrowLeftRight className="size-3.5" />
          {rtl ? "RTL" : "LTR"}
        </Button>
      </div>

      {/* Anti-flicker request controls */}
      <div
        dir="ltr"
        className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2"
      >
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            simulateRequest(80, "80ms 快请求：短于 150ms 阈值，骨架完全不会闪现")
          }
        >
          <Zap className="size-3.5" />
          快请求 (80ms)
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            simulateRequest(
              1100,
              "1100ms 慢请求：150ms 后淡入骨架，返回后原地淡出显现内容"
            )
          }
        >
          <Clock className="size-3.5" />
          慢请求 (1.1s)
        </Button>
        <Button
          type="button"
          size="sm"
          variant={rawLoading ? "default" : "secondary"}
          onClick={() => {
            if (timerRef.current !== null) {
              window.clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            const next = !rawLoading;
            setRawLoading(next);
            setLastNote(
              next
                ? "手动切换为 loading=true（150ms 延迟后显现）"
                : "手动切换为 loading=false（保持至少 400ms 后平滑淡入）"
            );
          }}
        >
          {rawLoading ? "停止加载" : "切回加载态"}
        </Button>
        <div className="ml-auto flex items-center gap-1.5 text-xs">
          <Badge variant={rawLoading ? "default" : "secondary"}>
            请求: {rawLoading ? "进行中" : "空闲"}
          </Badge>
          <Badge variant={delayedLoading ? "default" : "outline"}>
            骨架: {delayedLoading ? "显示" : "隐藏"}
          </Badge>
        </div>
      </div>

      {/* Wrapped content: automatically inherits exact child dimensions */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-3.5">
          <Skeleton
            loading={delayedLoading}
            animation={animation}
            className="rounded-full"
          >
            <div className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              PS
            </div>
          </Skeleton>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton loading={delayedLoading} animation={animation}>
              <h3 className="text-sm font-semibold text-foreground">
                Preet Suthar
              </h3>
            </Skeleton>
            <Skeleton loading={delayedLoading} animation={animation}>
              <p className="text-xs text-muted-foreground">
                Design Engineer · HextaUI Maintainer
              </p>
            </Skeleton>
          </div>
          <Skeleton
            loading={delayedLoading}
            animation={animation}
            className="rounded-full"
          >
            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium text-foreground">
              Pro Active
            </span>
          </Skeleton>
        </div>

        <div className="mt-4">
          <Skeleton
            loading={delayedLoading}
            animation={animation}
            className="w-full"
          >
            <p className="text-sm leading-relaxed text-muted-foreground">
              Placeholders wait 150ms before showing, inherit the exact
              dimensions of the content they wrap, and fade real UI in without
              shifting a single pixel.
            </p>
          </Skeleton>
        </div>

        <div className="mt-4 border-t pt-4">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            独立 SkeletonText 占位（3 行，末行 60%）
          </p>
          <SkeletonText lines={3} animation={animation} className="text-sm" />
        </div>
      </div>

      <p dir="ltr" className="text-xs text-muted-foreground">
        {lastNote}
      </p>
    </div>
  );
}
