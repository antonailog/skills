"use client";

import { useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import {
  CircleAlert,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Headphones,
  Image as ImageIcon,
  RefreshCw,
  Upload,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Alert, AlertAction, AlertDescription, AlertTitle, Progress, ReuiBadge } from "./primitives";
import { formatBytes, useFileUpload, type FileMetadata, type FileWithPreview } from "./use-file-upload";

interface FileUploadItem extends FileWithPreview {
  progress: number;
  status: "uploading" | "completed" | "error";
  error?: string;
}

export interface ProgressUploadHandle {
  addFiles: (files: File[]) => void;
  clearFiles: () => void;
}

interface ProgressUploadProps {
  maxFiles?: number;
  maxSize?: number;
  accept?: string;
  multiple?: boolean;
  className?: string;
  onFilesChange?: (files: FileWithPreview[]) => void;
  simulateUpload?: boolean;
  actionsRef?: RefObject<ProgressUploadHandle | null>;
}

function makePreviewSvg(label: string, from: string, to: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs><rect width="120" height="120" fill="url(#p)"/><circle cx="84" cy="36" r="18" fill="white" fill-opacity="0.25"/><text x="14" y="102" fill="white" fill-opacity="0.9" font-family="ui-monospace,monospace" font-size="13" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_IMAGES: FileMetadata[] = [
  {
    id: "default-3",
    name: "image-1.png",
    size: 42048,
    type: "image/png",
    url: makePreviewSvg("IMG 1", "#3f3f46", "#71717a"),
  },
  {
    id: "default-4",
    name: "image-2.png",
    size: 62807,
    type: "image/png",
    url: makePreviewSvg("IMG 2", "#27272a", "#52525b"),
  },
];

export function ProgressUpload({
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024,
  accept = "*",
  multiple = true,
  className,
  onFilesChange,
  simulateUpload = true,
  actionsRef,
}: ProgressUploadProps) {
  const failedOnceRef = useRef(new Set<string>());

  const [uploadFiles, setUploadFiles] = useState<FileUploadItem[]>(() =>
    DEFAULT_IMAGES.map((image) => ({
      id: image.id,
      file: image,
      preview: image.url,
      progress: 100,
      status: "completed" as const,
    })),
  );

  const [
    { isDragging, errors },
    {
      addFiles,
      removeFile,
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles,
    maxSize,
    accept,
    multiple,
    initialFiles: DEFAULT_IMAGES,
    onFilesChange: (newFiles) => {
      setUploadFiles((prev) =>
        newFiles.map((file) => {
          const existing = prev.find((e) => e.id === file.id);
          if (existing) {
            return { ...existing, ...file };
          }
          return { ...file, progress: 0, status: "uploading" as const };
        }),
      );
      onFilesChange?.(newFiles);
    },
  });

  useImperativeHandle(
    actionsRef,
    () => ({
      addFiles: (files: File[]) => addFiles(files),
      clearFiles: () => {
        failedOnceRef.current.clear();
        clearFiles();
      },
    }),
    [addFiles, clearFiles],
  );

  useEffect(() => {
    if (!simulateUpload) return;

    const interval = setInterval(() => {
      setUploadFiles((prev) =>
        prev.map((file) => {
          if (file.status !== "uploading") return file;

          const increment = Math.random() * 16 + 8;
          const newProgress = Math.min(file.progress + increment, 100);
          const flaky = file.file.name.includes("report") && !failedOnceRef.current.has(file.id);

          if ((flaky && newProgress > 55) || (newProgress > 50 && Math.random() < 0.08 && !failedOnceRef.current.has(file.id))) {
            failedOnceRef.current.add(file.id);
            return {
              ...file,
              status: "error" as const,
              error: "Upload failed. Please try again.",
            };
          }

          if (newProgress >= 100) {
            return { ...file, progress: 100, status: "completed" as const };
          }

          return { ...file, progress: newProgress };
        }),
      );
    }, 350);

    return () => clearInterval(interval);
  }, [simulateUpload]);

  const retryUpload = (fileId: string) => {
    setUploadFiles((prev) =>
      prev.map((file) =>
        file.id === fileId
          ? { ...file, progress: 0, status: "uploading" as const, error: undefined }
          : file,
      ),
    );
  };

  const removeUploadFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((file) => file.id !== fileId));
    removeFile(fileId);
  };

  const getFileIcon = (file: File | FileMetadata) => {
    const type = file.type;
    if (type.startsWith("image/")) return <ImageIcon className="size-4" />;
    if (type.startsWith("video/")) return <Video className="size-4" />;
    if (type.startsWith("audio/")) return <Headphones className="size-4" />;
    if (type.includes("pdf") || type.includes("word") || type.includes("doc")) return <FileText className="size-4" />;
    if (type.includes("excel") || type.includes("sheet") || type.includes("csv"))
      return <FileSpreadsheet className="size-4" />;
    if (type.includes("zip") || type.includes("rar")) return <FileArchive className="size-4" />;
    return <FileText className="size-4" />;
  };

  const completedCount = uploadFiles.filter((f) => f.status === "completed").length;
  const errorCount = uploadFiles.filter((f) => f.status === "error").length;
  const uploadingCount = uploadFiles.filter((f) => f.status === "uploading").length;

  return (
    <div className={cn("w-full max-w-2xl", className)}>
      <div
        className={cn(
          "relative rounded-lg border border-dashed p-6 text-center transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-muted-foreground/50",
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps()} className="sr-only" />

        <div className="flex flex-col items-center gap-3">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full",
              isDragging ? "bg-primary/10" : "bg-muted",
            )}
          >
            <Upload className={cn("size-5", isDragging ? "text-primary" : "text-muted-foreground")} />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-semibold text-foreground">Upload your files</h3>
            <p className="text-xs text-muted-foreground">Drag and drop files here or click to browse</p>
            <p className="text-xs text-muted-foreground">
              Support for multiple file types up to {formatBytes(maxSize)} each
            </p>
          </div>

          <Button size="sm" onClick={openFileDialog}>
            <Upload className="size-4" />
            Select files
          </Button>
        </div>
      </div>

      {uploadFiles.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-medium text-foreground">Upload Progress</h4>
            <div className="flex items-center gap-1.5">
              {completedCount > 0 && (
                <ReuiBadge size="sm" variant="success-light">
                  Completed: {completedCount}
                </ReuiBadge>
              )}
              {errorCount > 0 && (
                <ReuiBadge size="sm" variant="destructive">
                  Failed: {errorCount}
                </ReuiBadge>
              )}
              {uploadingCount > 0 && (
                <ReuiBadge size="sm" variant="secondary">
                  Uploading: {uploadingCount}
                </ReuiBadge>
              )}
            </div>
          </div>

          <Button onClick={clearFiles} variant="outline" size="sm" className="h-7 text-xs">
            Clear all
          </Button>
        </div>
      )}

      {uploadFiles.length > 0 && (
        <div className="mt-3 space-y-2.5">
          {uploadFiles.map((fileItem) => (
            <div key={fileItem.id} className="rounded-lg border border-border bg-card p-2.5">
              <div className="flex items-start gap-2.5">
                <div className="shrink-0">
                  {fileItem.preview && fileItem.file.type.startsWith("image/") ? (
                    <img
                      src={fileItem.preview}
                      alt={fileItem.file.name}
                      className="h-11 w-11 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground">
                      {getFileIcon(fileItem.file)}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex min-w-0 flex-col justify-center gap-0.5 truncate font-medium">
                      <span className="truncate text-sm text-foreground">{fileItem.file.name}</span>
                      <span className="text-xs text-muted-foreground">{formatBytes(fileItem.file.size)}</span>
                    </p>
                    <Button
                      onClick={() => removeUploadFile(fileItem.id)}
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${fileItem.file.name}`}
                      className="size-6 shrink-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>

                  {fileItem.status === "uploading" && (
                    <div className="mt-2">
                      <Progress value={fileItem.progress} className="h-1" />
                    </div>
                  )}

                  {fileItem.status === "error" && fileItem.error && (
                    <Alert variant="destructive" className="mt-2 px-2.5 py-1.5">
                      <CircleAlert className="size-4" />
                      <AlertTitle className="text-xs">{fileItem.error}</AlertTitle>
                      <AlertAction>
                        <Button
                          onClick={() => retryUpload(fileItem.id)}
                          variant="ghost"
                          size="icon"
                          aria-label={`Retry ${fileItem.file.name}`}
                          className="size-6 text-destructive hover:bg-destructive/10"
                        >
                          <RefreshCw className="size-3.5" />
                        </Button>
                      </AlertAction>
                    </Alert>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {errors.length > 0 && (
        <Alert variant="destructive" className="mt-4">
          <CircleAlert />
          <AlertTitle>File upload error(s)</AlertTitle>
          <AlertDescription>
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0">
                {error}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
