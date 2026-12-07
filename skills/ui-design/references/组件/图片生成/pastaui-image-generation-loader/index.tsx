// 来源：https://pastaui.com/docs/component/image-generation-loader（https://pastaui.com/r/image-generation-loader.json），许可证：MIT（syeddhasnainn/pastaui）
// 移植说明：完整移植 Canvas 双光球呼吸点阵进度画布、17×17 内置可玩贪吃蛇与原地成图浮现（Edit / Share）；将贪吃蛇聚焦改为 preventScroll 防止页面跳动，补全缺失的 card-heading 排版类，并保证深浅模式下成图底栏按钮高对比度。

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ImageGenerationLoader } from "./image-generation-loader";

type PastaStatus = "queued" | "generating" | "complete";

const STATUS_TABS: readonly { key: PastaStatus; label: string }[] = [
  { key: "queued", label: "排队 Queued" },
  { key: "generating", label: "生成中（可玩贪吃蛇）" },
  { key: "complete", label: "成图 Complete" },
];

function createBotanicalGlassArtwork(): string {
  if (typeof document === "undefined") return "";
  const s = 640;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, s, s);
  bg.addColorStop(0, "#052e16");
  bg.addColorStop(0.5, "#115e59");
  bg.addColorStop(1, "#0f172a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  const beam = ctx.createRadialGradient(s * 0.5, s * 0.25, 16, s * 0.5, s * 0.25, 360);
  beam.addColorStop(0, "rgba(254, 249, 195, 0.78)");
  beam.addColorStop(0.45, "rgba(110, 231, 183, 0.35)");
  beam.addColorStop(1, "rgba(5, 46, 22, 0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, s, s);

  // Conservatory glass dome ribs
  ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(s * 0.5, s * 0.88, s * (0.14 + i * 0.1), s * 0.68, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Stylized botanical leaves
  const leaves: Array<[number, number, number, number, string]> = [
    [0.24, 0.72, 130, -0.5, "#15803d"],
    [0.74, 0.7, 135, 0.55, "#166534"],
    [0.42, 0.76, 150, -0.2, "#22c55e"],
    [0.6, 0.78, 140, 0.28, "#10b981"],
    [0.5, 0.84, 120, 0, "#4ade80"],
  ];
  for (const [nx, ny, r, rot, fill] of leaves) {
    ctx.save();
    ctx.translate(s * nx, s * ny);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.36, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Luminous orb sculpture at center
  const orb = ctx.createRadialGradient(s * 0.48, s * 0.44, 6, s * 0.5, s * 0.48, 86);
  orb.addColorStop(0, "#ffffff");
  orb.addColorStop(0.55, "#fde68a");
  orb.addColorStop(1, "rgba(245, 158, 11, 0.12)");
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.48, 82, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/png");
}

export default function PastauiImageGenerationLoaderDemo() {
  const [status, setStatus] = useState<PastaStatus>("generating");
  const [progress, setProgress] = useState(24);
  const [actionNote, setActionNote] = useState<string | null>(null);

  const artwork = useMemo(() => createBotanicalGlassArtwork(), []);

  useEffect(() => {
    if (status !== "generating") return undefined;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setStatus("complete");
          return 100;
        }
        return prev + 1;
      });
    }, 140);
    return () => window.clearInterval(timer);
  }, [status]);

  const handleTabChange = (next: PastaStatus) => {
    setActionNote(null);
    setStatus(next);
    if (next === "queued") setProgress(0);
    if (next === "generating") setProgress(18);
    if (next === "complete") setProgress(100);
  };

  const handleReplay = () => {
    setActionNote(null);
    setProgress(8);
    setStatus("generating");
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
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放进度
        </button>
      </div>

      <div className="w-full max-w-[320px] py-1">
        <ImageGenerationLoader
          alt="Sunlit botanical glass conservatory"
          imageUrl={artwork}
          playable
          progress={progress}
          prompt="Sunlit botanical glass conservatory with warm suspended orb"
          status={status}
          onEdit={() => setActionNote("已触发 Edit：可在此打开局部重绘 / 精修工具")}
          onShare={() => setActionNote("已触发 Share：已复制成图分享链接")}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {actionNote ??
          (status === "generating"
            ? "点击点阵画布即可在等待期玩 17×17 贪吃蛇（方向键/WASD/滑动控制，Space 暂停，Esc 退出）"
            : status === "queued"
              ? "排队态展示呼吸点阵与 Queued 胶囊，进入生成中后自动解锁贪吃蛇"
              : "成图原地丝滑显影并浮现 Edit 与 Share 按钮")}
      </p>
    </div>
  );
}
