import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import {
  AlertTriangle,
  Check,
  GripVertical,
  Pause,
  Play,
  RotateCw,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import "./uibrik-file-dropzone.css";

export type UploadStatus = "uploading" | "paused" | "done" | "error";

export interface DropzoneQueueItem {
  id: string;
  name: string;
  ext: string;
  sizeBytes: number;
  uploadedBytes: number;
  status: UploadStatus;
  errorMessage?: string;
  /** 超体积等不可重试错误 */
  unretryable?: boolean;
  /** 单项模拟基准速率 (bytes/s) */
  speedBps: number;
}

export interface UibrikFileDropzoneHandle {
  resetDemoQueue: () => void;
  addMockFile: () => void;
  setSimulatedDrag: (mode: "none" | "wake" | "overflow") => void;
}

export interface UibrikFileDropzoneProps {
  maxFiles?: number;
  maxSizeMB?: number;
  className?: string;
}

const MB = 1024 * 1024;

function createInitialQueue(): DropzoneQueueItem[] {
  return [
    {
      id: "init-mp4",
      name: "launch-film-final-cut.mp4",
      ext: "MP4",
      sizeBytes: 16.8 * MB,
      uploadedBytes: 10.0 * MB,
      status: "error",
      errorMessage: "Connection lost",
      speedBps: 2.9 * MB,
    },
    {
      id: "init-fig",
      name: "onboarding-screens.fig",
      ext: "FIG",
      sizeBytes: 12.8 * MB,
      uploadedBytes: 8.0 * MB,
      status: "uploading",
      speedBps: 2.8 * MB,
    },
    {
      id: "init-zip",
      name: "press-kit.zip",
      ext: "ZIP",
      sizeBytes: 11.2 * MB,
      uploadedBytes: 6.8 * MB,
      status: "error",
      errorMessage: "Connection lost",
      speedBps: 2.4 * MB,
    },
    {
      id: "init-pdf",
      name: "brand-guidelines-2026.pdf",
      ext: "PDF",
      sizeBytes: 4.2 * MB,
      uploadedBytes: 4.2 * MB,
      status: "done",
      speedBps: 2.6 * MB,
    },
  ];
}

const MOCK_POOL = [
  { name: "hero-banner-retina.png", ext: "PNG", sizeMB: 3.6 },
  { name: "q4-metrics-export.csv", ext: "CSV", sizeMB: 1.9 },
  { name: "motion-prototype-v3.mp4", ext: "MP4", sizeMB: 14.4 },
  { name: "design-tokens.json", ext: "JSON", sizeMB: 0.8 },
  { name: "product-deck-final.pdf", ext: "PDF", sizeMB: 6.4 },
];

function getExtColorClass(ext: string) {
  switch (ext.toUpperCase()) {
    case "MP4":
    case "MOV":
    case "WEBM":
      return "text-[#7c3aed] dark:text-violet-400";
    case "FIG":
    case "SKETCH":
    case "SVG":
      return "text-[#0d9488] dark:text-teal-400";
    case "ZIP":
    case "TAR":
    case "RAR":
      return "text-[#d97706] dark:text-amber-400";
    case "PDF":
      return "text-[#dc2626] dark:text-red-400";
    case "PNG":
    case "JPG":
    case "JPEG":
    case "WEBP":
      return "text-[#2563eb] dark:text-blue-400";
    case "CSV":
    case "XLSX":
      return "text-[#16a34a] dark:text-emerald-400";
    default:
      return "text-neutral-600 dark:text-neutral-300";
  }
}

function formatMB(bytes: number, alwaysDecimal = true) {
  const mb = bytes / MB;
  if (mb < 0.1 && bytes > 0) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  if (!alwaysDecimal && Math.abs(mb - Math.round(mb)) < 0.05) {
    return `${Math.round(mb)} MB`;
  }
  return `${mb.toFixed(1)} MB`;
}

function formatEta(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "1s left";
  const rounded = Math.max(1, Math.ceil(seconds));
  if (rounded < 60) return `${rounded}s left`;
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  return s > 0 ? `${m}m ${s}s left` : `${m}m left`;
}

function extractExt(filename: string) {
  const parts = filename.split(".");
  if (parts.length < 2) return "FILE";
  return parts[parts.length - 1].slice(0, 4).toUpperCase();
}

interface SortableFileRowProps {
  item: DropzoneQueueItem;
  onRetry: (id: string) => void;
  onTogglePause: (id: string) => void;
  onRemove: (id: string) => void;
}

function SortableFileRow({
  item,
  onRetry,
  onTogglePause,
  onRemove,
}: SortableFileRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const progress =
    item.sizeBytes > 0
      ? Math.min(100, Math.max(0, (item.uploadedBytes / item.sizeBytes) * 100))
      : 0;
  const remainingBytes = Math.max(0, item.sizeBytes - item.uploadedBytes);
  const etaSeconds =
    item.status === "uploading" && item.speedBps > 0
      ? remainingBytes / item.speedBps
      : 0;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0, overflow: "hidden" }}
      transition={{ duration: 0.18 }}
      className={cn(
        "group relative flex items-center gap-3 rounded-[14px] px-2.5 py-2.5 transition-colors",
        isDragging
          ? "z-30 bg-white shadow-md ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-700"
          : "hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50",
      )}
    >
      {/* 左侧 6 点拖拽排序手柄 */}
      <button
        type="button"
        aria-label={`Reorder ${item.name}`}
        className="flex h-7 w-4 shrink-0 cursor-grab items-center justify-center rounded text-neutral-300 transition-colors hover:text-neutral-500 active:cursor-grabbing dark:text-neutral-600 dark:hover:text-neutral-400"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" />
      </button>

      {/* 文件类型徽章 + 右下角状态圆标 */}
      <div className="relative flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-neutral-200/80 bg-[#f4f4f5] dark:border-neutral-800 dark:bg-neutral-900">
        <span
          className={cn(
            "text-[11px] font-semibold tracking-tight select-none",
            getExtColorClass(item.ext),
          )}
        >
          {item.ext}
        </span>

        {item.status === "error" && (
          <span
            aria-label="Failed"
            className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-[#ef4444] text-[11px] leading-none font-bold text-white ring-2 ring-white dark:ring-neutral-950"
          >
            !
          </span>
        )}
        {item.status === "done" && (
          <span
            aria-label="Uploaded"
            className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-[#10b981] text-white ring-2 ring-white dark:ring-neutral-950"
          >
            <Check className="size-2.5 stroke-[3]" />
          </span>
        )}
      </div>

      {/* 中间文件名 + 状态文案 + 进度条 */}
      <div className="min-w-0 flex-1 pr-2">
        <div className="truncate text-[14.5px] leading-snug font-medium text-neutral-900 dark:text-neutral-100">
          {item.name}
        </div>

        <div className="mt-0.5 flex items-center gap-1.5 text-[13px] leading-snug tabular-nums">
          {item.status === "error" && (
            <span className="text-[#ef4444] dark:text-red-400">
              {item.errorMessage ?? "Connection lost"}
            </span>
          )}
          {item.status === "uploading" && (
            <span className="text-neutral-500 dark:text-neutral-400">
              {formatMB(item.uploadedBytes)} of {formatMB(item.sizeBytes)} ·{" "}
              {formatEta(etaSeconds)}
            </span>
          )}
          {item.status === "paused" && (
            <span className="text-neutral-500 dark:text-neutral-400">
              {formatMB(item.uploadedBytes)} of {formatMB(item.sizeBytes)} · Paused
            </span>
          )}
          {item.status === "done" && (
            <span className="text-neutral-500 dark:text-neutral-400">
              {formatMB(item.sizeBytes)}
            </span>
          )}
        </div>

        {(item.status === "uploading" || item.status === "paused") && (
          <div className="mt-2 h-[4px] w-full overflow-hidden rounded-full bg-[#ececef] dark:bg-neutral-800">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-200 ease-out",
                item.status === "paused"
                  ? "bg-neutral-400 dark:bg-neutral-500"
                  : "bg-gradient-to-r from-[#171717] via-[#262626] to-[#666666] dark:from-neutral-100 dark:to-neutral-400",
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* 右侧行内操作按钮 */}
      <div className="flex shrink-0 items-center gap-1">
        {item.status === "error" && !item.unretryable && (
          <button
            type="button"
            title="Retry upload"
            aria-label={`Retry ${item.name}`}
            onClick={() => onRetry(item.id)}
            className="flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            <RotateCw className="size-[15px]" />
          </button>
        )}

        {(item.status === "uploading" || item.status === "paused") && (
          <button
            type="button"
            title={item.status === "uploading" ? "Pause upload" : "Resume upload"}
            aria-label={
              item.status === "uploading"
                ? `Pause ${item.name}`
                : `Resume ${item.name}`
            }
            onClick={() => onTogglePause(item.id)}
            className="flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            {item.status === "uploading" ? (
              <Pause className="size-3.5 fill-current" />
            ) : (
              <Play className="size-3.5 fill-current" />
            )}
          </button>
        )}

        <button
          type="button"
          title="Remove file"
          aria-label={`Remove ${item.name}`}
          onClick={() => onRemove(item.id)}
          className="flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
        >
          <X className="size-4" />
        </button>
      </div>
    </motion.div>
  );
}

export const UibrikFileDropzone = forwardRef<
  UibrikFileDropzoneHandle,
  UibrikFileDropzoneProps
>(function UibrikFileDropzone({ maxFiles = 6, maxSizeMB = 25, className }, ref) {
  const [items, setItems] = useState<DropzoneQueueItem[]>(createInitialQueue);
  const [dragState, setDragState] = useState<{
    active: boolean;
    overDropzone: boolean;
    incomingCount: number;
  }>({ active: false, overDropzone: false, incomingCount: 0 });
  const [simulatedDrag, setSimulatedDrag] = useState<"none" | "wake" | "overflow">("none");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerDragDepthRef = useRef(0);
  const mockCursorRef = useRef(0);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
  );

  // 实时模拟上传进度推进（约每 300ms 步进一次，让进度条、环形总数、MB 与 ETA 丝滑变化）
  useEffect(() => {
    const hasUploading = items.some((x) => x.status === "uploading");
    if (!hasUploading) return;

    const timer = window.setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.status !== "uploading") return item;
          // 演示节奏偏舒缓（约为标称速率的 22% 步进速度），便于观察暂停与 ETA 变化
          const stepBytes = item.speedBps * 0.08;
          const nextUploaded = Math.min(item.sizeBytes, item.uploadedBytes + stepBytes);
          if (nextUploaded >= item.sizeBytes) {
            return {
              ...item,
              uploadedBytes: item.sizeBytes,
              status: "done",
            };
          }
          return {
            ...item,
            uploadedBytes: nextUploaded,
          };
        }),
      );
    }, 300);

    return () => window.clearInterval(timer);
  }, [items]);

  const enqueueFiles = useCallback(
    (incoming: { name: string; sizeBytes: number }[]) => {
      if (!incoming.length) return;
      setItems((prev) => {
        const slotsLeft = Math.max(0, maxFiles - prev.length);
        const accepted = incoming.slice(0, slotsLeft);
        if (!accepted.length) return prev;

        const nextRows: DropzoneQueueItem[] = accepted.map((file, idx) => {
          const tooBig = file.sizeBytes > maxSizeMB * MB;
          return {
            id: `file-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            ext: extractExt(file.name),
            sizeBytes: Math.max(file.sizeBytes, 0.2 * MB),
            uploadedBytes: 0,
            status: tooBig ? "error" : "uploading",
            errorMessage: tooBig ? `Exceeds ${maxSizeMB} MB limit` : undefined,
            unretryable: tooBig,
            speedBps: (2.2 + ((idx * 7) % 10) * 0.14) * MB,
          };
        });

        return [...nextRows, ...prev];
      });
    },
    [maxFiles, maxSizeMB],
  );

  const addMockFile = useCallback(() => {
    const pick = MOCK_POOL[mockCursorRef.current % MOCK_POOL.length];
    mockCursorRef.current += 1;
    enqueueFiles([{ name: pick.name, sizeBytes: pick.sizeMB * MB }]);
  }, [enqueueFiles]);

  const resetDemoQueue = useCallback(() => {
    setSimulatedDrag("none");
    setDragState({ active: false, overDropzone: false, incomingCount: 0 });
    setItems(createInitialQueue());
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      resetDemoQueue,
      addMockFile,
      setSimulatedDrag,
    }),
    [addMockFile, resetDemoQueue],
  );

  // 容器级拖拽唤醒（不挂全局 window 事件，避免多候选卡片冲突）
  const handleContainerDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    containerDragDepthRef.current += 1;
    const incomingCount = Math.max(1, e.dataTransfer?.items?.length || 1);
    setDragState((s) => ({
      ...s,
      active: true,
      incomingCount,
    }));
  };

  const handleContainerDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const incomingCount = Math.max(1, e.dataTransfer?.items?.length || 1);
    if (!dragState.active || dragState.incomingCount !== incomingCount) {
      setDragState((s) => ({ ...s, active: true, incomingCount }));
    }
  };

  const handleContainerDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    containerDragDepthRef.current = Math.max(0, containerDragDepthRef.current - 1);
    if (containerDragDepthRef.current === 0) {
      setDragState({ active: false, overDropzone: false, incomingCount: 0 });
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    containerDragDepthRef.current = 0;
    setDragState({ active: false, overDropzone: false, incomingCount: 0 });
    setSimulatedDrag("none");

    const dropped = Array.from(e.dataTransfer.files || []).map((f) => ({
      name: f.name,
      sizeBytes: f.size,
    }));
    enqueueFiles(dropped);
  };

  const handleRetry = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "uploading",
              errorMessage: undefined,
              uploadedBytes: Math.min(item.uploadedBytes, item.sizeBytes * 0.2),
            }
          : item,
      ),
    );
  }, []);

  const handleTogglePause = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: item.status === "uploading" ? "paused" : "uploading",
        };
      }),
    );
  }, []);

  const handleRemove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearDone = useCallback(() => {
    setItems((prev) => prev.filter((item) => item.status !== "done"));
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((x) => x.id === active.id);
        const newIndex = prev.findIndex((x) => x.id === over.id);
        if (oldIndex < 0 || newIndex < 0) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  // 批量汇总统计
  const summary = useMemo(() => {
    const totalCount = items.length;
    const doneCount = items.filter((x) => x.status === "done").length;
    const failedCount = items.filter((x) => x.status === "error").length;
    const uploadingItems = items.filter((x) => x.status === "uploading");
    const pausedCount = items.filter((x) => x.status === "paused").length;

    const totalBytes = items.reduce((acc, x) => acc + x.sizeBytes, 0);
    const uploadedBytes = items.reduce((acc, x) => acc + x.uploadedBytes, 0);
    const percent =
      totalBytes > 0 ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100)) : 0;

    const speedBps = uploadingItems.reduce((acc, x) => acc + x.speedBps, 0);
    const remainingUploadingBytes = uploadingItems.reduce(
      (acc, x) => acc + Math.max(0, x.sizeBytes - x.uploadedBytes),
      0,
    );
    // 兼顾截图里按总剩余量估算的直观 ETA
    const totalRemainingBytes = Math.max(0, totalBytes - uploadedBytes);
    const etaSeconds =
      speedBps > 0 ? Math.max(remainingUploadingBytes, totalRemainingBytes) / speedBps : 0;

    return {
      totalCount,
      doneCount,
      failedCount,
      uploadingCount: uploadingItems.length,
      pausedCount,
      totalBytes,
      uploadedBytes,
      percent,
      speedBps,
      etaSeconds,
    };
  }, [items]);

  // 拖拽唤醒 & 落手前计数预警状态
  const isWake = dragState.active || simulatedDrag !== "none";
  const slotsLeft = Math.max(0, maxFiles - items.length);
  const effectiveIncoming =
    simulatedDrag === "overflow"
      ? slotsLeft + 3
      : simulatedDrag === "wake"
        ? Math.min(2, Math.max(1, slotsLeft))
        : dragState.incomingCount;
  const isCountOverflow =
    isWake && (simulatedDrag === "overflow" || effectiveIncoming > slotsLeft);

  // 环形进度圈参数
  const ringRadius = 13.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - summary.percent / 100);

  return (
    <div
      onDragEnter={handleContainerDragEnter}
      onDragOver={handleContainerDragOver}
      onDragLeave={handleContainerDragLeave}
      onDrop={handleDrop}
      className={cn(
        "w-full max-w-[560px] rounded-[24px] border border-neutral-200/85 bg-[#f7f7f8] p-2.5 transition-colors dark:border-neutral-800 dark:bg-neutral-900/75",
        isWake &&
          !isCountOverflow &&
          "border-neutral-400/90 bg-neutral-100/95 dark:border-neutral-600 dark:bg-neutral-900",
        isCountOverflow &&
          "border-red-300 bg-red-50/50 dark:border-red-900/80 dark:bg-red-950/25",
        className,
      )}
    >
      {/* 1. 顶部虚线拖拽落区 */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragEnter={() => setDragState((s) => ({ ...s, overDropzone: true }))}
        onDragLeave={() => setDragState((s) => ({ ...s, overDropzone: false }))}
        className={cn(
          "relative flex cursor-pointer flex-col items-center justify-center rounded-[18px] bg-white px-6 py-7 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 dark:bg-neutral-950 dark:focus-visible:ring-white/25",
          isWake &&
            !isCountOverflow &&
            "bg-neutral-50/90 dark:bg-neutral-900/90",
          isCountOverflow && "bg-[#fff5f5] dark:bg-red-950/40",
        )}
      >
        {/* 精准圆角虚线边框 SVG */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <rect
            x="1"
            y="1"
            width="calc(100% - 2px)"
            height="calc(100% - 2px)"
            rx="17"
            ry="17"
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="7 6"
            className={cn(
              "transition-colors duration-200",
              isCountOverflow
                ? "stroke-[#ef4444] dark:stroke-red-500"
                : isWake
                  ? "uibrik-file-dropzone-wake-dash stroke-neutral-900 dark:stroke-neutral-100"
                  : "stroke-[#d4d4d8] dark:stroke-neutral-700",
            )}
          />
        </svg>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="sr-only"
          onChange={(e) => {
            const picked = Array.from(e.target.files || []).map((f) => ({
              name: f.name,
              sizeBytes: f.size,
            }));
            enqueueFiles(picked);
            e.target.value = "";
          }}
        />

        <motion.div
          animate={{
            y: isWake ? -3 : 0,
            scale: isWake ? 1.05 : 1,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className={cn(
            "mb-3.5 flex size-11 items-center justify-center rounded-[12px] border transition-colors",
            isCountOverflow
              ? "border-red-200 bg-red-100/80 text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
              : isWake
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-200/80 bg-[#f4f4f5] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
          )}
        >
          {isCountOverflow ? (
            <AlertTriangle className="size-5" />
          ) : (
            <Upload className="size-[18px]" />
          )}
        </motion.div>

        {isCountOverflow ? (
          <>
            <p className="text-[15px] font-medium text-red-600 dark:text-red-400">
              Too many files ({effectiveIncoming} dragged · {slotsLeft} slot
              {slotsLeft === 1 ? "" : "s"} left)
            </p>
            <p className="mt-1 text-[13px] text-red-500/85 dark:text-red-400/80">
              {slotsLeft > 0
                ? `Only the first ${slotsLeft} file${slotsLeft === 1 ? "" : "s"} will be queued · Max ${maxFiles} files`
                : `Queue is full (max ${maxFiles} files) · Remove a file first`}
            </p>
          </>
        ) : isWake ? (
          <>
            <p className="text-[15px] font-medium text-neutral-900 dark:text-neutral-100">
              Release to upload {effectiveIncoming} file
              {effectiveIncoming === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
              {slotsLeft} slot{slotsLeft === 1 ? "" : "s"} available · up to {maxSizeMB} MB
              each
            </p>
          </>
        ) : (
          <>
            <p className="text-[15px] font-medium text-neutral-900 dark:text-neutral-100">
              Drop files here or{" "}
              <span className="underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:decoration-neutral-500 dark:hover:decoration-neutral-100">
                browse
              </span>
            </p>
            <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
              Any file · up to {maxSizeMB} MB
            </p>
          </>
        )}
      </div>

      {/* 2. 中部批量环形总进度与速率统计栏 */}
      {items.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-3 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            {/* 环形百分比进度 */}
            <div className="relative flex size-[34px] shrink-0 items-center justify-center">
              <svg className="-rotate-90 size-[34px]" viewBox="0 0 34 34">
                <circle
                  cx="17"
                  cy="17"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="2.6"
                  className="stroke-[#e4e4e7] dark:stroke-neutral-800"
                />
                <circle
                  cx="17"
                  cy="17"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className={cn(
                    "transition-[stroke-dashoffset] duration-300 ease-out",
                    summary.percent === 100 && summary.failedCount === 0
                      ? "stroke-[#10b981]"
                      : "stroke-[#171717] dark:stroke-neutral-100",
                  )}
                />
              </svg>
              <span className="absolute text-[10px] font-semibold tracking-tight text-neutral-800 tabular-nums dark:text-neutral-100">
                {summary.percent}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-1.5 text-[14px] leading-snug">
                <span className="text-neutral-500 dark:text-neutral-400">
                  <strong className="font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
                    {summary.doneCount}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
                    {summary.totalCount}
                  </strong>{" "}
                  uploaded
                </span>
                {summary.failedCount > 0 && (
                  <span className="font-medium text-[#ef4444] tabular-nums dark:text-red-400">
                    · {summary.failedCount} failed
                  </span>
                )}
              </div>

              <div className="mt-0.5 truncate text-[12.5px] text-neutral-500 tabular-nums dark:text-neutral-400">
                {formatMB(summary.uploadedBytes)} of {formatMB(summary.totalBytes, false)}
                {summary.uploadingCount > 0 ? (
                  <>
                    {" "}
                    · {(summary.speedBps / MB).toFixed(1)} MB/s ·{" "}
                    {formatEta(summary.etaSeconds)}
                  </>
                ) : summary.pausedCount > 0 ? (
                  <> · Paused</>
                ) : summary.doneCount === summary.totalCount ? (
                  <> · All complete</>
                ) : null}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={summary.doneCount === 0}
            onClick={handleClearDone}
            className="shrink-0 cursor-pointer text-[13px] font-medium text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-400 dark:hover:text-neutral-100"
          >
            Clear done
          </button>
        </div>
      )}

      {/* 3. 下方独立白卡可排序文件队列 */}
      {items.length > 0 && (
        <div className="rounded-[18px] border border-neutral-200/75 bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-950">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((x) => x.id)}
              strategy={verticalListSortingStrategy}
            >
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <SortableFileRow
                    key={item.id}
                    item={item}
                    onRetry={handleRetry}
                    onTogglePause={handleTogglePause}
                    onRemove={handleRemove}
                  />
                ))}
              </AnimatePresence>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
});
