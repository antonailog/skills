// 来源：https://thedirectors.agency/ui/docs/attachment/ （0nlyType，luv-jeri/0nlyType） | 许可证：MIT（仓库 package.json license: MIT）
// 移植说明：完整保留 0nlyType Attachment 的 default / reverse / enclosure 三版式与 idle / uploading / processing / done / error 五态及 bracket 括号按钮；所有 CSS 类名、变量收窄至 .onlytype-attachment 并加 id 前缀，深色（nocturne）跟随 html.dark；Demo 提供实时上传进度重放、失败重试与移除/恢复交互。

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Attachment, AttachmentList, OnlyTypeButton } from "./attachment";
import "./onlytype-attachment.css";

type Variant = "default" | "reverse" | "enclosure";
type UploadState = "idle" | "uploading" | "processing" | "done" | "error";

type DemoFile = {
  id: string;
  name: string;
  size: string;
  state: UploadState;
  progress: number;
  status?: string;
};

const VARIANTS = [
  { key: "default", label: "默认排版" },
  { key: "reverse", label: "油墨反白" },
  { key: "enclosure", label: "书信串排" },
] as const;

const INITIAL_FILES: DemoFile[] = [
  {
    id: "halden-specimen",
    name: "halden-specimen-v4.pdf",
    size: "2.4 MB",
    state: "done",
    progress: 1,
  },
  {
    id: "editorial-notes",
    name: "editorial-notes.md",
    size: "48 KB",
    state: "uploading",
    progress: 0.64,
    status: "64% · 31 KB of 48 KB",
  },
  {
    id: "type-schedule",
    name: "foundry-schedule.csv",
    size: "184 KB",
    state: "processing",
    progress: 1,
    status: "Checking",
  },
  {
    id: "cover-plates",
    name: "cover-plates-300dpi.tif",
    size: "18.6 MB",
    state: "error",
    progress: 0.42,
    status: "The connection dropped.",
  },
  {
    id: "colophon-draft",
    name: "colophon-draft.txt",
    size: "12 KB",
    state: "idle",
    progress: 0,
    status: "Queued",
  },
];

export default function OnlyTypeAttachmentDemo() {
  const [variant, setVariant] = React.useState<Variant>("default");
  const [files, setFiles] = React.useState<DemoFile[]>(INITIAL_FILES);
  const [running, setRunning] = React.useState(false);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const startReplay = React.useCallback(() => {
    clearTimers();
    setRunning(true);
    setFiles([
      {
        id: "halden-specimen",
        name: "halden-specimen-v4.pdf",
        size: "2.4 MB",
        state: "done",
        progress: 1,
      },
      {
        id: "editorial-notes",
        name: "editorial-notes.md",
        size: "48 KB",
        state: "idle",
        progress: 0,
        status: "Queued",
      },
      {
        id: "type-schedule",
        name: "foundry-schedule.csv",
        size: "184 KB",
        state: "idle",
        progress: 0,
        status: "Queued",
      },
      {
        id: "cover-plates",
        name: "cover-plates-300dpi.tif",
        size: "18.6 MB",
        state: "uploading",
        progress: 0.14,
        status: "14% · 2.6 MB of 18.6 MB",
      },
    ]);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    const steps = [0.22, 0.48, 0.76, 1];
    steps.forEach((p, idx) => {
      schedule(250 + idx * 450, () => {
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === "editorial-notes") {
              return {
                ...f,
                state: "uploading",
                progress: p,
                status: `${Math.round(p * 100)}% · ${Math.round(p * 48)} KB of 48 KB`,
              };
            }
            if (f.id === "type-schedule" && idx >= 1) {
              const tp = Math.min(1, p * 0.9);
              return {
                ...f,
                state: "uploading",
                progress: tp,
                status: `${Math.round(tp * 100)}% · ${Math.round(tp * 184)} KB of 184 KB`,
              };
            }
            if (f.id === "cover-plates" && idx === 1) {
              return {
                ...f,
                state: "error",
                progress: 0.42,
                status: "The connection dropped.",
              };
            }
            return f;
          }),
        );
      });
    });

    schedule(2150, () => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === "editorial-notes"
            ? { ...f, state: "processing", progress: 1, status: "Checking" }
            : f.id === "type-schedule"
              ? { ...f, state: "processing", progress: 1, status: "Checking" }
              : f,
        ),
      );
    });

    schedule(2950, () => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === "editorial-notes" || f.id === "type-schedule"
            ? { ...f, state: "done", progress: 1, status: undefined }
            : f,
        ),
      );
      setRunning(false);
    });
  }, [clearTimers]);

  const retryFailed = React.useCallback(() => {
    clearTimers();
    setFiles((prev) =>
      prev.map((f) =>
        f.state === "error"
          ? { ...f, state: "uploading", progress: 0.58, status: "58% · Retrying…" }
          : f,
      ),
    );
    timersRef.current.push(
      window.setTimeout(() => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === "cover-plates"
              ? { ...f, state: "processing", progress: 1, status: "Checking" }
              : f,
          ),
        );
      }, 650),
      window.setTimeout(() => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === "cover-plates"
              ? { ...f, state: "done", progress: 1, status: undefined }
              : f,
          ),
        );
      }, 1350),
    );
  }, [clearTimers]);

  const resetAll = React.useCallback(() => {
    clearTimers();
    setRunning(false);
    setFiles(INITIAL_FILES);
  }, [clearTimers]);

  const hasError = files.some((f) => f.state === "error");

  return (
    <div className="flex w-full max-w-[580px] flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="onlytype-attachment w-full rounded-xl border border-border px-6 py-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span
            style={{
              fontSize: "var(--onlytype-attachment-pp)",
              color: "var(--onlytype-attachment-pencil)",
            }}
          >
            {variant === "default"
              ? "Extension as glyph · ring closes to a dot"
              : variant === "reverse"
                ? "Ink prints across the extension as bytes arrive"
                : "Letter enclosure line · ring only while in transit"}
          </span>
          <div className="flex items-center gap-4">
            <OnlyTypeButton variant="quiet" disabled={running} onClick={startReplay}>
              {running ? "Uploading…" : "Replay upload"}
            </OnlyTypeButton>
            {hasError && (
              <OnlyTypeButton variant="quiet" onClick={retryFailed}>
                Retry failed
              </OnlyTypeButton>
            )}
            {files.length < INITIAL_FILES.length && (
              <OnlyTypeButton variant="quiet" onClick={resetAll}>
                Restore
              </OnlyTypeButton>
            )}
          </div>
        </div>

        {files.length === 0 ? (
          <div className="flex items-center justify-between border-t border-(--onlytype-attachment-rule) pt-4">
            <span
              style={{
                fontSize: "var(--onlytype-attachment-pp)",
                color: "var(--onlytype-attachment-pencil)",
              }}
            >
              No attachments left.
            </span>
            <OnlyTypeButton variant="bracket" onClick={resetAll}>
              Restore all
            </OnlyTypeButton>
          </div>
        ) : (
          <AttachmentList variant={variant}>
            {files.map((file) => (
              <Attachment
                key={file.id}
                name={file.name}
                size={file.size}
                status={file.status}
                state={file.state}
                progress={file.progress}
                onRemove={
                  variant === "enclosure"
                    ? undefined
                    : () => setFiles((prev) => prev.filter((item) => item.id !== file.id))
                }
              />
            ))}
          </AttachmentList>
        )}
      </div>
    </div>
  );
}
