// 来源: https://kokonutui.com/docs/components/ai-attachment | 许可证: MIT (kokonut-labs/kokonutui)
// 移植说明: 完整保留原作 MotionValue 零重渲染上传环、逐页扫描缩略图与页码引文联动高亮；增加顶部模式切换与重放控制。

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

import AIAttachment, {
  DEMO_ANSWER,
  DEMO_FILE,
  DEMO_PROMPT,
} from "./ai-attachment";

const MODES = [
  { key: "auto", label: "自动全链路" },
  { key: "uploading", label: "上传中" },
  { key: "reading", label: "逐页阅读" },
  { key: "done", label: "完成 + 引文" },
  { key: "error", label: "读取失败" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function KokonutAiAttachmentDemo() {
  const [mode, setMode] = useState<Mode>("auto");
  const [replayKey, setReplayKey] = useState(0);
  const [uploadPct, setUploadPct] = useState(62);
  const [pagesRead, setPagesRead] = useState(5);

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        {mode === "auto" && (
          <Button
            size="xs"
            variant="outline"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            <RotateCcw className="size-3" />
            重放
          </Button>
        )}
      </div>

      {mode === "uploading" && (
        <div className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2 text-xs text-muted-foreground">
          <span className="shrink-0">上传进度</span>
          <input
            type="range"
            min={0}
            max={100}
            value={uploadPct}
            onChange={(e) => setUploadPct(Number(e.target.value))}
            className="flex-1 accent-foreground"
            aria-label="Upload progress"
          />
          <span className="w-9 text-right font-mono tabular-nums">{uploadPct}%</span>
        </div>
      )}

      {mode === "reading" && (
        <div className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2 text-xs text-muted-foreground">
          <span className="shrink-0">已读页数</span>
          <input
            type="range"
            min={0}
            max={DEMO_FILE.pages - 1}
            value={pagesRead}
            onChange={(e) => setPagesRead(Number(e.target.value))}
            className="flex-1 accent-foreground"
            aria-label="Pages read"
          />
          <span className="w-12 text-right font-mono tabular-nums">
            {pagesRead + 1} / {DEMO_FILE.pages}
          </span>
        </div>
      )}

      <div className="flex flex-col items-center rounded-xl border bg-background p-5">
        {mode === "auto" && (
          <AIAttachment key={replayKey} uploadMs={1400} pageMs={240} />
        )}
        {mode === "uploading" && (
          <AIAttachment
            file={DEMO_FILE}
            prompt={DEMO_PROMPT}
            status="uploading"
            uploaded={uploadPct / 100}
          />
        )}
        {mode === "reading" && (
          <AIAttachment
            file={DEMO_FILE}
            prompt={DEMO_PROMPT}
            status="reading"
            pagesRead={pagesRead}
            pageMs={900}
          />
        )}
        {mode === "done" && (
          <div className="flex w-full max-w-md flex-col gap-3">
            <AIAttachment
              file={DEMO_FILE}
              prompt={DEMO_PROMPT}
              answer={DEMO_ANSWER}
              status="done"
              duration={3.1}
            />
            <p className="text-center text-xs text-muted-foreground">
              悬停或点击回答中的 p.3 / p.6 / p.9 徽章，点亮上方对应微缩书页与引文行
            </p>
          </div>
        )}
        {mode === "error" && (
          <AIAttachment
            file={DEMO_FILE}
            prompt={DEMO_PROMPT}
            status="error"
            pagesRead={5}
            error="Encrypted PDF · couldn't parse page 6"
          />
        )}
      </div>
    </div>
  );
}
