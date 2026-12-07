// 来源：https://beui.dev/components/agents/image-generation（https://beui.dev/r/image-generation.json），许可证：MIT（starc007/ui-components）
// 移植说明：完整移植 5 态零偏移状态机（queued/generating/refining/complete/error）、指针交互像素抖动簇与 i18n/缓动工具；增加 html.dark 主题切换监听以即时同步 Canvas 抖动点色，并提供 5 态切换与全流程自动播放按钮。

import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  ImageGeneration,
  type ImageGenerationStatus,
} from "./image-generation";

const STATUS_TABS: readonly { key: ImageGenerationStatus; label: string }[] = [
  { key: "queued", label: "Queued" },
  { key: "generating", label: "Generating" },
  { key: "refining", label: "Refining" },
  { key: "complete", label: "Complete" },
  { key: "error", label: "Error" },
];

function createCourtyardArtwork(): string {
  if (typeof document === "undefined") return "";
  const s = 640;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Warm sunlit Mediterranean sky
  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.55);
  sky.addColorStop(0, "#1d4ed8");
  sky.addColorStop(0.55, "#60a5fa");
  sky.addColorStop(1, "#fde68a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s);

  // Terracotta left & right walls
  const wall = ctx.createLinearGradient(0, s * 0.16, s, s * 0.85);
  wall.addColorStop(0, "#f59e0b");
  wall.addColorStop(0.45, "#d97706");
  wall.addColorStop(1, "#9a3412");
  ctx.fillStyle = wall;
  ctx.fillRect(0, s * 0.22, s, s * 0.78);

  // Arched portal revealing sunlit courtyard
  ctx.save();
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.48, s * 0.22, Math.PI, 0, false);
  ctx.lineTo(s * 0.72, s * 0.84);
  ctx.lineTo(s * 0.28, s * 0.84);
  ctx.closePath();
  const portal = ctx.createLinearGradient(0, s * 0.26, 0, s * 0.84);
  portal.addColorStop(0, "#fef3c7");
  portal.addColorStop(0.6, "#fdba74");
  portal.addColorStop(1, "#fb923c");
  ctx.fillStyle = portal;
  ctx.fill();

  // Diagonal architectural shadow inside arch
  ctx.clip();
  ctx.fillStyle = "rgba(124, 45, 18, 0.28)";
  ctx.beginPath();
  ctx.moveTo(s * 0.25, s * 0.24);
  ctx.lineTo(s * 0.58, s * 0.24);
  ctx.lineTo(s * 0.42, s * 0.86);
  ctx.lineTo(s * 0.25, s * 0.86);
  ctx.closePath();
  ctx.fill();

  // Olive tree silhouette
  ctx.fillStyle = "#14532d";
  ctx.beginPath();
  ctx.arc(s * 0.57, s * 0.57, s * 0.11, 0, Math.PI * 2);
  ctx.arc(s * 0.65, s * 0.63, s * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#451a03";
  ctx.fillRect(s * 0.56, s * 0.64, 14, s * 0.22);
  ctx.restore();

  // Wet stone floor with sky reflections
  const floor = ctx.createLinearGradient(0, s * 0.82, 0, s);
  floor.addColorStop(0, "#78350f");
  floor.addColorStop(1, "#451a03");
  ctx.fillStyle = floor;
  ctx.fillRect(0, s * 0.82, s, s * 0.18);

  ctx.fillStyle = "rgba(254, 243, 199, 0.35)";
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.91, s * 0.2, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/png");
}

export default function BeuiImageGenerationDemo() {
  const [status, setStatus] = useState<ImageGenerationStatus>("generating");
  const [playing, setPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const artwork = useMemo(() => createCourtyardArtwork(), []);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  const runSequence = () => {
    clearTimers();
    setPlaying(true);
    setStatus("queued");
    timersRef.current.push(
      window.setTimeout(() => setStatus("generating"), 900),
      window.setTimeout(() => setStatus("refining"), 2900),
      window.setTimeout(() => {
        setStatus("complete");
        setPlaying(false);
      }, 4300),
    );
  };

  useEffect(() => clearTimers, []);

  const handleTabChange = (next: ImageGenerationStatus) => {
    clearTimers();
    setPlaying(false);
    setStatus(next);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={STATUS_TABS}
          value={status}
          onChange={handleTabChange}
        />
        <button
          type="button"
          onClick={runSequence}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <Play className="size-3.5" />
          {playing ? "演示中…" : "播放全流程"}
        </button>
      </div>

      <div className="w-full max-w-[264px] py-1">
        <ImageGeneration
          size="fluid"
          status={status}
          resolution="1024 × 1024"
          aspectRatio="1 / 1"
          prompt="Sunlit terracotta courtyard after rain, soft shadows"
          onRetry={runSequence}
        >
          <img
            src={artwork}
            alt="Sunlit terracotta courtyard after rain"
          />
        </ImageGeneration>
      </div>

      <p className="text-xs text-muted-foreground">
        {status === "generating" || status === "queued"
          ? "移动鼠标滑过画框，体验指针跟随的交互式像素抖动簇"
          : status === "refining"
            ? "精修态：抖动层半透明退去，成图逐步去模糊显影"
            : status === "error"
              ? "错误态保留画幅不抖动，点击「Try again」可重新触发生成流"
              : "零布局偏移成图状态，分辨率角标常驻右上角"}
      </p>
    </div>
  );
}
