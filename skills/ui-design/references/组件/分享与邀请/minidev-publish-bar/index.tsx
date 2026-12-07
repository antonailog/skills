// 来源：https://ui.minidev.pro/docs/publish-bar | 许可证：MIT（amankaushik481/minidev-ui）
// 移植说明：完整保留原作 PublishBar 与 StatusBadge 结构及语义色，隔离 MiniDev CSS token 至 minidev-publish-bar.css；Demo 补全 Draft / Scheduled / Published 切换、点击 Publish 进入 Publishing… 加载禁用态并自动转已发布、以及点击 Preview 展开内联预览条。

import { useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { PublishBar, type PublishStatus } from "./publish-bar";
import "./minidev-publish-bar.css";

const STATUS_TABS = [
  { key: "draft", label: "Draft 草稿" },
  { key: "scheduled", label: "Scheduled 定时" },
  { key: "published", label: "Published 已发布" },
] as const;

const DEFAULT_NOTES: Record<PublishStatus, string> = {
  draft: "Changes save automatically",
  scheduled: "Scheduled for Thu, 09:00 UTC",
  published: "Live · updated 2m ago",
};

export default function MinidevPublishBarDemo() {
  const [status, setStatus] = useState<PublishStatus>("draft");
  const [note, setNote] = useState<string>(DEFAULT_NOTES.draft);
  const [publishing, setPublishing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleStatusChange = (next: PublishStatus) => {
    window.clearTimeout(timerRef.current);
    setPublishing(false);
    setStatus(next);
    setNote(DEFAULT_NOTES[next]);
  };

  const handlePublish = () => {
    if (publishing) return;
    setPublishing(true);
    setNote("Publishing changes…");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPublishing(false);
      setStatus("published");
      setNote("Published just now");
    }, 1100);
  };

  const handlePreview = () => {
    setPreviewOpen((open) => !open);
  };

  return (
    <div className="minidev-publish-bar-scope flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="发布状态"
          items={STATUS_TABS}
          value={status}
          onChange={handleStatusChange}
        />
        <span className="text-xs text-muted-foreground">
          点击 Publish 体验 Publishing… 加载态
        </span>
      </div>

      {/* 主交互条 */}
      <PublishBar
        status={status}
        note={note}
        publishing={publishing}
        onPreview={handlePreview}
        onPublish={handlePublish}
      />

      {/* Preview 触发后的轻量预览条 */}
      {previewOpen && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-(--minidev-publish-bar-sunken) px-3.5 py-2.5 text-xs text-(--minidev-publish-bar-fg-muted)">
          <div className="flex min-w-0 items-center gap-2">
            <ExternalLink className="size-3.5 shrink-0 opacity-70" />
            <span className="truncate font-mono">
              https://docs.acme.dev/preview/release-notes?state={status}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            aria-label="Close preview"
            className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-(--minidev-publish-bar-fg-muted) transition-colors hover:bg-background hover:text-(--minidev-publish-bar-fg)"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* 三态静态对比参考 */}
      <div className="flex flex-col gap-2 border-t border-border/70 pt-3">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          三态徽标对照
        </span>
        <div className="flex flex-col gap-2">
          <PublishBar
            status="scheduled"
            note="Publishes tomorrow at 09:00"
            onPreview={handlePreview}
            onPublish={handlePublish}
          />
          <PublishBar
            status="published"
            note="Live on acme.dev/changelog"
            onPreview={handlePreview}
            onPublish={handlePublish}
          />
        </div>
      </div>
    </div>
  );
}
