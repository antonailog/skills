// 来源：https://eased.dev/components/progress | 许可证：MIT（easedui/ui 仓库 LICENSE）
// 移植说明：完整还原 Eased Progress 弹簧线性进度条、NumberRoll 滚动数字、TextSwap 状态切换及官方分片上传队列 + 存储配额演示；所有 CSS 变量与 keyframes 作用域限定在 .epu-scope 与 epu- 前缀下。

import { Button as BaseButton } from "@base-ui/react/button";
import { useInView } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { press } from "./motion";
import { NumberRoll } from "./number-roll";
import { Progress } from "./progress";
import { TextSwap } from "./text-swap";
import "./eased-progress-upload.css";

type Upload = { id: string; name: string; size: number; speed: number };

const FILES: Upload[] = [
  { id: "a", name: "Launch film final.mov", size: 842, speed: 46 },
  { id: "b", name: "Press kit.zip", size: 128, speed: 31 },
  { id: "c", name: "Hero stills.fig", size: 64, speed: 22 },
  { id: "d", name: "Captions (EN, DE, JA).srt", size: 3, speed: 1.4 },
];

type UploadState = Record<string, { sent: number; processing: number }>;

const fresh = (): UploadState =>
  Object.fromEntries(FILES.map((f) => [f.id, { sent: 0, processing: 0 }]));
const PROCESSING_TICKS = 6;

const VARIANTS = [
  { key: "upload", label: "上传队列（官方演示）" },
  { key: "playground", label: "状态与交互调试" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function EasedSpinner({ size = 14 }: { size?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const stroke = Math.max(1.5, Math.round(size * 0.114 * 4) / 4);
  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={{ width: size, height: size, "--spinner-w": `${stroke}px` } as CSSProperties}
      className="relative inline-block shrink-0 align-middle text-(--eased-text-muted)"
    >
      <span className="absolute inset-0 rounded-full border-(length:--spinner-w) border-current opacity-15" />
      <span
        className="epu-spinner-arc absolute inset-0 rounded-full border-(length:--spinner-w) border-transparent border-t-current"
        style={{ animationPlayState: inView ? "running" : "paused" }}
      />
    </span>
  );
}

function EasedGhostButton({
  children,
  onClick,
  active,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <BaseButton
      type="button"
      onClick={onClick}
      className={`inline-flex h-7 cursor-pointer items-center justify-center rounded-(--eased-radius-control-sm) border px-2.5 epu-text-ui-xs font-medium whitespace-nowrap select-none ${press} ${
        active
          ? "border-transparent bg-(--eased-brand) text-(--eased-text-on-brand)"
          : "border-transparent text-(--eased-text-muted) hover:bg-(--eased-surface-hover) hover:text-(--eased-text)"
      }`}
    >
      {children}
    </BaseButton>
  );
}

function DemoFrame({
  title,
  meta,
  actions,
  children,
}: {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[460px] min-w-0 flex-col overflow-hidden rounded-(--eased-radius-panel) border border-(--eased-line-subtle) bg-(--eased-surface) epu-text-ui text-(--eased-text) shadow-xs">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-4">
        <p className="truncate epu-text-ui font-medium text-(--eased-text)">{title}</p>
        <div className="flex shrink-0 items-center gap-2">
          {meta && (
            <div className="epu-text-ui-sm text-(--eased-text-muted) tabular-nums">{meta}</div>
          )}
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}

function Status({ phase }: { phase: "uploading" | "processing" | "done" }) {
  const text =
    phase === "uploading" ? "Uploading…" : phase === "processing" ? "Processing…" : "Uploaded";
  return (
    <TextSwap swapKey={phase} className={phase === "done" ? "text-(--eased-success-text)" : ""}>
      {phase === "done" && (
        <svg
          viewBox="0 0 14 14"
          aria-hidden
          className="size-3.5 fill-none stroke-current"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7.5 5.75 10 11 4" />
        </svg>
      )}
      {text}
    </TextSwap>
  );
}

function UploadQueueDemo() {
  const [state, setState] = useState<UploadState>(fresh);
  const root = useRef<HTMLUListElement>(null);
  const inView = useInView(root);

  useEffect(() => {
    if (!inView) return;
    const t = window.setInterval(() => {
      setState((s) => {
        const next = { ...s };
        for (const f of FILES) {
          const cur = s[f.id];
          if (cur.sent < f.size) {
            next[f.id] = {
              ...cur,
              sent: Math.min(f.size, cur.sent + f.speed * (0.4 + Math.random())),
            };
          } else if (cur.processing < PROCESSING_TICKS) {
            next[f.id] = { ...cur, processing: cur.processing + 1 };
          }
        }
        return next;
      });
    }, 450);
    return () => window.clearInterval(t);
  }, [inView]);

  const done = FILES.filter((f) => state[f.id].processing >= PROCESSING_TICKS).length;
  const busy = done < FILES.length;

  return (
    <DemoFrame
      title="Uploads"
      meta={
        <span className="inline-flex items-center gap-1.5">
          {busy && <EasedSpinner size={14} />}
          {done} of {FILES.length}
        </span>
      }
      actions={
        <EasedGhostButton onClick={() => setState(fresh())}>Restart</EasedGhostButton>
      }
    >
      <ul ref={root} className="flex flex-col gap-5 p-4">
        {FILES.map((f) => {
          const { sent, processing } = state[f.id];
          const phase =
            sent < f.size ? "uploading" : processing < PROCESSING_TICKS ? "processing" : "done";
          return (
            <li key={f.id} className="flex flex-col gap-1.5">
              <Progress
                label={f.name}
                value={phase === "processing" ? null : sent}
                max={f.size}
                getAriaValueText={(formatted) =>
                  phase === "processing" ? "Processing" : `${formatted} uploaded`
                }
              />
              <div className="flex items-center justify-between epu-text-ui-xs text-(--eased-text-muted) tabular-nums">
                <span>
                  <NumberRoll value={Math.round(Math.min(sent, f.size))} />
                  &nbsp;/&nbsp;{f.size}&nbsp;MB
                </span>
                <Status phase={phase} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto border-t border-(--eased-line-subtle) p-4">
        <Progress
          label="Workspace storage"
          value={7.4}
          max={10}
          format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }}
          size="sm"
          successOnComplete={false}
        />
      </div>
    </DemoFrame>
  );
}

function InteractivePlayground() {
  const [val, setVal] = useState<number | null>(64);
  const [size, setSize] = useState<"sm" | "md">("md");

  return (
    <DemoFrame
      title="Progress states"
      actions={
        <div className="flex items-center gap-1">
          <EasedGhostButton active={size === "sm"} onClick={() => setSize("sm")}>
            sm (4px)
          </EasedGhostButton>
          <EasedGhostButton active={size === "md"} onClick={() => setSize("md")}>
            md (6px)
          </EasedGhostButton>
        </div>
      }
    >
      <div className="flex flex-col gap-6 p-4">
        <Progress
          label={val === null ? "Analyzing chunks…" : val === 100 ? "Transfer complete" : "Syncing assets"}
          value={val}
          size={size}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {[0, 28, 64, 100].map((preset) => (
            <EasedGhostButton
              key={preset}
              active={val === preset}
              onClick={() => setVal(preset)}
            >
              {preset}%
            </EasedGhostButton>
          ))}
          <EasedGhostButton active={val === null} onClick={() => setVal(null)}>
            Indeterminate
          </EasedGhostButton>
        </div>

        <label className="flex flex-col gap-2 epu-text-ui-xs text-(--eased-text-muted)">
          <span>手动拖动数值（弹簧无过冲 + 数字滚动）</span>
          <input
            type="range"
            min={0}
            max={100}
            value={val ?? 50}
            onChange={(e) => setVal(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-neutral-100"
          />
        </label>

        <div className="flex flex-col gap-4 border-t border-(--eased-line-subtle) pt-4">
          <Progress label="Indeterminate sweep" value={null} size={size} />
          <Progress label="Completed (success green)" value={100} size={size} />
        </div>
      </div>
    </DemoFrame>
  );
}

export default function EasedProgressUploadDemo() {
  const [variant, setVariant] = useState<VariantKey>("upload");

  return (
    <div className="epu-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "upload" ? <UploadQueueDemo /> : <InteractivePlayground />}
    </div>
  );
}
