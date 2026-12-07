// 来源: https://agent-elements.21st.dev/ | 许可证: MIT (21st-dev/agent-elements)
// 移植说明: 保留 FileAttachment + ImageLightbox 完整实现，将 agent-ui.css 几何变量收敛到组件根容器；演示 chip 与 image-only 双形态及多图灯箱切换。

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

import { FileAttachment } from "./file-attachment";
import type { LightboxImage } from "./image-lightbox";
import "./agent-elements-file-attachment.css";

const MODES = [
  { key: "chip", label: "Chip 附件胶囊" },
  { key: "image-only", label: "Image-only 纯缩略方格" },
] as const;

type DisplayMode = (typeof MODES)[number]["key"];

function makeGalleryArt(
  bg1: string,
  bg2: string,
  accent: string,
  label: string,
  pattern: "waves" | "cards" | "prism",
) {
  const art =
    pattern === "waves"
      ? `<circle cx="480" cy="110" r="54" fill="${accent}" opacity="0.9"/><path d="M0 280 Q150 180 310 250 T640 220 V400 H0Z" fill="#0f172a" opacity="0.35"/><path d="M0 330 Q210 250 420 310 T640 290 V400 H0Z" fill="#0f172a" opacity="0.58"/>`
      : pattern === "cards"
        ? `<rect x="76" y="88" width="220" height="224" rx="18" fill="#ffffff" fill-opacity="0.18"/><rect x="330" y="88" width="234" height="104" rx="18" fill="${accent}" fill-opacity="0.86"/><rect x="330" y="212" width="234" height="100" rx="18" fill="#ffffff" fill-opacity="0.24"/>`
        : `<polygon points="320,66 520,320 120,320" fill="${accent}" fill-opacity="0.72"/><circle cx="320" cy="210" r="68" fill="#ffffff" fill-opacity="0.24"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/>${art}<text x="32" y="54" fill="#ffffff" fill-opacity="0.92" font-family="ui-sans-serif,system-ui" font-size="22" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type SampleFile = {
  id: string;
  filename: string;
  size: number;
  isImage?: boolean;
  url?: string;
};

const INITIAL_FILES: SampleFile[] = [
  {
    id: "img-1",
    filename: "alpine-ridge.png",
    size: 1_842_000,
    isImage: true,
    url: makeGalleryArt("#0284c7", "#1e3a8a", "#fde047", "01 / Alpine Ridge", "waves"),
  },
  {
    id: "img-2",
    filename: "agent-ui-wireframe.png",
    size: 940_200,
    isImage: true,
    url: makeGalleryArt("#6366f1", "#312e81", "#c4b5fd", "02 / Agent UI Wireframe", "cards"),
  },
  {
    id: "img-3",
    filename: "prism-study.webp",
    size: 615_400,
    isImage: true,
    url: makeGalleryArt("#ea580c", "#9f1239", "#fed7aa", "03 / Prism Study", "prism"),
  },
  {
    id: "code-1",
    filename: "agent-runner.tsx",
    size: 14_820,
  },
  {
    id: "data-1",
    filename: "tools-config.json",
    size: 3_410,
  },
  {
    id: "text-1",
    filename: "release-notes.md",
    size: 8_960,
  },
];

export default function AgentElementsFileAttachmentDemo() {
  const [display, setDisplay] = useState<DisplayMode>("chip");
  const [files, setFiles] = useState<SampleFile[]>(INITIAL_FILES);

  const visibleFiles = useMemo(
    () => (display === "image-only" ? files.filter((f) => f.isImage && f.url) : files),
    [display, files],
  );

  const galleryImages = useMemo<LightboxImage[]>(
    () =>
      files
        .filter((f) => f.isImage && f.url)
        .map((f) => ({ id: f.id, url: f.url!, filename: f.filename })),
    [files],
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="agent-elements-file-attachment-root mx-auto flex w-full max-w-[600px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={display} onChange={setDisplay} />
        {files.length < INITIAL_FILES.length && (
          <Button
            size="xs"
            variant="outline"
            onClick={() => setFiles(INITIAL_FILES)}
          >
            <RotateCcw className="size-3" />
            恢复附件
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
        <p className="text-xs text-muted-foreground">
          点击任意图片缩略图打开全屏 ImageLightbox（支持 ←/→ 切图、底部圆点跳转、Esc 关闭）；悬停附件右上角显示移除键
        </p>

        {visibleFiles.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-sm text-muted-foreground">
            <span>当前无附件</span>
            <Button
              size="xs"
              variant="secondary"
              onClick={() => setFiles(INITIAL_FILES)}
            >
              恢复示例文件
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {visibleFiles.map((file) => {
              const galleryIndex = galleryImages.findIndex((g) => g.id === file.id);
              return (
                <FileAttachment
                  key={file.id}
                  id={file.id}
                  filename={file.filename}
                  size={file.size}
                  isImage={file.isImage}
                  url={file.url}
                  display={display}
                  onRemove={() => removeFile(file.id)}
                  galleryImages={galleryImages.length > 0 ? galleryImages : undefined}
                  galleryIndex={galleryIndex >= 0 ? galleryIndex : 0}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
