// 来源：https://www.prompt-kit.com/docs/file-upload | 许可证：MIT (ibelick/prompt-kit)
// 移植说明：遵循候选页隔离规范，将原作挂在 window 的拖拽监听与 document.body fixed Portal 收束到 Demo 工作台容器内（containerRef + absolute inset-0），避免多卡片并存时全局劫持拖拽；保留 dragCounter 防闪烁、asChild 触发器与 animate-in 磨砂浮层样式，并补充演示控制按钮方便一键预览拖拽浮层与添加文件。

import { useRef, useState } from "react";
import { ArrowUp, Eye, FilePlus2, FileText, Paperclip, UploadCloud, X } from "lucide-react";
import { Button } from "@/ui/button";
import { FileUpload, FileUploadContent, FileUploadTrigger } from "./file-upload";

const SAMPLE_FILES = [
  () => new File(["Architecture spec content"], "architecture-spec.md", { type: "text/markdown" }),
  () => new File(["Quarterly revenue data"], "q4-metrics.csv", { type: "text/csv" }),
  () => new File(["PNG placeholder bytes"], "wireframe-v2.png", { type: "image/png" }),
];

export default function PromptKitFileUploadDemo() {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<File[]>([
    () => new File(["Release notes"], "release-notes.md", { type: "text/markdown" }),
  ].map((fn) => fn()));
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<{ text: string; attachments: string[] }[]>([]);
  const [previewOverlay, setPreviewOverlay] = useState(false);
  const [sampleIdx, setSampleIdx] = useState(0);

  const handleFilesAdded = (newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    setPreviewOverlay(false);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addSampleFile = () => {
    const nextFile = SAMPLE_FILES[sampleIdx % SAMPLE_FILES.length]();
    setSampleIdx((i) => i + 1);
    setFiles((prev) => [...prev, nextFile]);
  };

  const handleSend = () => {
    if (!prompt.trim() && files.length === 0) return;
    setMessages((prev) => [
      ...prev,
      {
        text: prompt.trim() || "请分析这些附件内容",
        attachments: files.map((f) => f.name),
      },
    ]);
    setPrompt("");
    setFiles([]);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          拖文件到下方工作台任意位置，或点击右侧按钮预览全屏浮层
        </span>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={previewOverlay ? "default" : "outline"}
            size="sm"
            onClick={() => setPreviewOverlay((v) => !v)}
            className="h-7 gap-1.5 text-xs"
          >
            <Eye className="size-3.5" />
            {previewOverlay ? "收起拖拽浮层" : "预览拖拽浮层"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSampleFile}
            className="h-7 gap-1.5 text-xs"
          >
            <FilePlus2 className="size-3.5" />
            模拟添加文件
          </Button>
        </div>
      </div>

      <div
        ref={workspaceRef}
        className="relative flex h-[320px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-background p-4 shadow-xs"
      >
        <FileUpload
          onFilesAdded={handleFilesAdded}
          containerRef={workspaceRef}
          forceDragging={previewOverlay}
          multiple
        >
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto pb-3">
            {messages.length === 0 ? (
              <div className="my-auto flex flex-col items-center justify-center gap-1.5 text-center">
                <p className="text-sm font-medium text-foreground">AI Prompt Workspace</p>
                <p className="max-w-xs text-xs text-muted-foreground">
                  平时不占大块虚线区；将文件拖进此容器任意角落，立即弹出 Portal 磨砂拖拽浮层
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className="ml-auto max-w-[85%] rounded-2xl bg-secondary px-3.5 py-2 text-sm text-secondary-foreground"
                >
                  {msg.attachments.length > 0 && (
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {msg.attachments.map((name, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-md bg-background/80 px-1.5 py-0.5 text-[11px] text-muted-foreground"
                        >
                          <FileText className="size-3" />
                          {name}
                        </span>
                      ))}
                    </div>
                  )}
                  <p>{msg.text}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border bg-card p-2.5 shadow-xs">
            {files.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                  >
                    <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="max-w-[140px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      aria-label={`移除 ${file.name}`}
                      className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-secondary-foreground/10 hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <FileUploadTrigger asChild>
                <button
                  type="button"
                  aria-label="选择上传文件"
                  className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Paperclip className="size-4" />
                </button>
              </FileUploadTrigger>

              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask anything or drop files anywhere..."
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              <button
                type="button"
                onClick={handleSend}
                aria-label="发送"
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                disabled={!prompt.trim() && files.length === 0}
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
          </div>

          <FileUploadContent>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-background/95 px-8 py-6 text-center shadow-lg">
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UploadCloud className="size-5" />
              </div>
              <p className="text-sm font-medium text-foreground">Drop files here to attach</p>
              <p className="text-xs text-muted-foreground">
                Release to add files to your prompt
              </p>
              {previewOverlay && (
                <button
                  type="button"
                  onClick={() => {
                    addSampleFile();
                    setPreviewOverlay(false);
                  }}
                  className="mt-1 cursor-pointer rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
                >
                  模拟松手放入文件
                </button>
              )}
            </div>
          </FileUploadContent>
        </FileUpload>
      </div>
    </div>
  );
}
