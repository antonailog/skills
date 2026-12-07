import * as React from "react";
import { ImagePlus, Loader2, Plus, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { validateFile } from "./browser-utils";

export interface MediaDropzoneRejection {
  file: File;
  reason: string;
}

export interface MediaDropzoneProps {
  onFiles: (files: File[]) => void;
  onReject?: (rejections: MediaDropzoneRejection[]) => void;
  accept?: string[];
  maxSize?: number;
  multiple?: boolean;
  processing?: boolean;
  processingLabel?: string;
  addAnother?: boolean;
  title?: string;
  subtitle?: string;
  disabled?: boolean;
  className?: string;
}

const FORMAT_LABELS: Record<string, string> = {
  png: "PNG",
  jpeg: "JPEG",
  jpg: "JPG",
  webp: "WebP",
  gif: "GIF",
  avif: "AVIF",
  bmp: "BMP",
  "svg+xml": "SVG",
};

function formatAcceptHint(accept?: string[]) {
  if (!accept || accept.length === 0) return "Any file type";
  return accept
    .map((type) => {
      const subtype = type.split("/")[1];
      if (!subtype) return type;
      return FORMAT_LABELS[subtype.toLowerCase()] ?? subtype.toUpperCase();
    })
    .join(" · ");
}

export function MediaDropzone({
  onFiles,
  onReject,
  accept = ["image/png", "image/jpeg", "image/webp", "image/gif"],
  maxSize = 10_000_000,
  multiple = true,
  processing = false,
  processingLabel = "Processing…",
  addAnother = false,
  title = "Drop an image here",
  subtitle = "or click to browse",
  disabled = false,
  className,
}: MediaDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);
  const dragDepth = React.useRef(0);

  const interactive = !disabled && !processing;

  function partition(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    const valid: File[] = [];
    const rejected: MediaDropzoneRejection[] = [];
    for (const file of files) {
      const error = validateFile({ file, accept, maxSize });
      if (error) rejected.push({ file, reason: error.message });
      else valid.push(file);
    }
    return { valid, rejected };
  }

  function emit(fileList: FileList | File[]) {
    const { valid, rejected } = partition(fileList);
    if (rejected.length > 0) onReject?.(rejected);
    if (valid.length > 0) onFiles(multiple ? valid : valid.slice(0, 1));
  }

  function handleDrop(event: React.DragEvent) {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragOver(false);
    if (!interactive) return;
    if (event.dataTransfer.files.length > 0) emit(event.dataTransfer.files);
  }

  function handleDragEnter(event: React.DragEvent) {
    event.preventDefault();
    if (!interactive) return;
    dragDepth.current += 1;
    setIsDragOver(true);
  }

  function handleDragLeave(event: React.DragEvent) {
    event.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragOver(false);
    }
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (event.target.files && event.target.files.length > 0) {
      emit(event.target.files);
    }
    event.target.value = "";
  }

  function openPicker() {
    if (interactive) inputRef.current?.click();
  }

  const hiddenInput = (
    <input
      ref={inputRef}
      type="file"
      accept={accept?.join(",")}
      multiple={multiple}
      disabled={!interactive}
      onChange={handleInputChange}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
    />
  );

  if (addAnother) {
    return (
      <>
        <button
          type="button"
          onClick={openPicker}
          disabled={!interactive}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          className={cn(
            "group flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card px-4 py-3 text-sm font-medium text-muted-foreground transition-colors",
            interactive &&
              "hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            isDragOver && "border-primary bg-primary/5 text-foreground",
            !interactive && "cursor-not-allowed opacity-60",
            className,
          )}
        >
          {processing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="size-4" aria-hidden="true" />
          )}
          {processing ? processingLabel : "Add another"}
        </button>
        {hiddenInput}
      </>
    );
  }

  return (
    <div
      role="button"
      tabIndex={interactive ? 0 : -1}
      aria-disabled={!interactive}
      aria-label={title}
      onClick={openPicker}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          openPicker();
        }
      }}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className={cn(
        "relative flex min-h-48 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-card p-8 text-center outline-none transition-all",
        interactive &&
          "cursor-pointer hover:border-primary/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        isDragOver && "scale-[1.01] border-primary bg-primary/5",
        !interactive && "cursor-not-allowed",
        className,
      )}
    >
      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors",
          isDragOver && "bg-primary/10 text-primary",
        )}
        aria-hidden="true"
      >
        {isDragOver ? (
          <ImagePlus className="size-6" />
        ) : (
          <UploadCloud className="size-6" />
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-foreground">
          {isDragOver ? "Drop to upload" : title}
        </p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
        <p className="text-[0.6875rem] font-medium tracking-wide text-muted-foreground">
          {formatAcceptHint(accept)}
          {maxSize ? ` · up to ${(maxSize / 1_000_000).toFixed(0)}\u00a0MB` : ""}
        </p>
      </div>

      {hiddenInput}

      {processing && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-background/80 backdrop-blur-sm">
          <Loader2
            className="size-6 animate-spin text-primary"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-foreground">
            {processingLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export default MediaDropzone;
