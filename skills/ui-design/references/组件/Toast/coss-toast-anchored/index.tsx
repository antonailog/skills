// 来源：https://coss.com/ui/docs/components/toast （cosscom/ui，MIT）
// 移植改动：堆叠 Viewport 由 fixed 改为框内 absolute 并通过 portalProps 挂载到演示框；补齐重播动画 keyframes（cta- 前缀）与语义图标色变量；useCopyToClipboard 增加无剪贴板权限时的回退以确保锚定气泡可稳定演示。

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, CopyIcon, DownloadIcon, SaveIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./coss-toast-anchored.css";
import {
  AnchoredToastProvider,
  ToastPrimitive,
  ToastProvider,
  type CossToastManager,
  type ToastPosition,
} from "./toast";
import {
  Button,
  Spinner,
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
  useCopyToClipboard,
} from "./ui-primitives";

const VARIANTS = [
  { key: "anchored", label: "Anchored（贴着按钮）" },
  { key: "stacked", label: "Stacked（角落堆叠）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ANCHORED_SAVE_TOAST_ID = "coss-demo-anchored-save-toast";

/* ---- Anchored particles (p-toast-7, p-toast-12, p-toast-8) -------------- */

function AnchoredShowcase({
  manager,
  portalContainer,
}: {
  manager: CossToastManager;
  portalContainer: HTMLDivElement | null;
}) {
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitToastIdRef = useRef<string | null>(null);
  const saveCountRef = useRef(0);

  const { copyToClipboard, isCopied } = useCopyToClipboard({
    onCopy: () => {
      if (copyButtonRef.current) {
        manager.add({
          data: { tooltipStyle: true },
          positionerProps: {
            anchor: copyButtonRef.current,
            side: "top",
            sideOffset: 6,
          },
          timeout: 2200,
          title: "Copied!",
        });
      }
    },
    timeout: 2200,
  });

  function handleSave() {
    if (!saveButtonRef.current) return;
    saveCountRef.current += 1;
    manager.add({
      data: { tooltipStyle: true },
      id: ANCHORED_SAVE_TOAST_ID,
      positionerProps: {
        anchor: saveButtonRef.current,
        side: "top",
        sideOffset: 6,
      },
      timeout: 2400,
      title: saveCountRef.current > 1 ? `Draft saved (${saveCountRef.current})` : "Draft saved",
    });
  }

  function handleSubmit() {
    if (!submitRef.current || isSubmitting) return;
    if (submitToastIdRef.current) {
      manager.close(submitToastIdRef.current);
      submitToastIdRef.current = null;
    }
    setIsSubmitting(true);
    new Promise<void>((_, reject) => {
      window.setTimeout(() => {
        setIsSubmitting(false);
        reject(new Error("The server is not responding. Please try again later."));
      }, 1400);
    }).catch((error: Error) => {
      if (!submitRef.current) return;
      submitToastIdRef.current = manager.add({
        description: error.message,
        positionerProps: {
          anchor: submitRef.current,
          side: "bottom",
          sideOffset: 6,
        },
        timeout: 6000,
        title: "Error submitting form",
        type: "error",
      });
    });
  }

  // Show an initial anchored tooltip-style toast on Copy button, and clean up anchored toasts on unmount
  useEffect(() => {
    if (!portalContainer || !copyButtonRef.current) return;
    const t = window.setTimeout(() => {
      if (!copyButtonRef.current) return;
      manager.add({
        data: { tooltipStyle: true },
        positionerProps: {
          anchor: copyButtonRef.current,
          side: "top",
          sideOffset: 6,
        },
        timeout: 8000,
        title: "Copied!",
      });
    }, 180);
    return () => {
      window.clearTimeout(t);
      manager.close();
    };
  }, [portalContainer, manager]);

  const tooltipPortalProps = portalContainer ? { container: portalContainer } : undefined;

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col items-center justify-between px-6 py-5">
        <p className="text-center text-xs text-muted-foreground">
          Click Copy for a bubble · Click Save repeatedly for deduplicated replay · Click Submit for an anchored error
        </p>

        <div className="flex flex-wrap items-center justify-center gap-8 pb-10">
          {/* p-toast-7: Copy button with tooltip-style anchored toast */}
          <div className="flex flex-col items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Copy link"
                    disabled={isCopied}
                    onClick={() => copyToClipboard("https://coss.com")}
                    ref={copyButtonRef}
                    size="icon"
                    variant="outline"
                  />
                }
              >
                {isCopied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
              </TooltipTrigger>
              <TooltipPopup portalProps={tooltipPortalProps}>
                <p>Copy to clipboard</p>
              </TooltipPopup>
            </Tooltip>
            <span className="text-[11px] text-muted-foreground">Copy bubble</span>
          </div>

          {/* p-toast-12: Deduplicated anchored toast (click repeatedly) */}
          <div className="flex flex-col items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                delay={0}
                render={
                  <Button
                    aria-label="Save"
                    onClick={handleSave}
                    ref={saveButtonRef}
                    size="icon"
                    variant="outline"
                  />
                }
              >
                <SaveIcon aria-hidden="true" />
              </TooltipTrigger>
              <TooltipPopup portalProps={tooltipPortalProps}>
                <p>Save (deduplicated)</p>
              </TooltipPopup>
            </Tooltip>
            <span className="text-[11px] text-muted-foreground">Deduplicated</span>
          </div>

          {/* p-toast-8: Async submit failing with anchored error toast */}
          <div className="flex flex-col items-center gap-2">
            <Button
              disabled={isSubmitting}
              onClick={handleSubmit}
              ref={submitRef}
              variant="outline"
            >
              {isSubmitting ? (
                <>
                  <Spinner />
                  Submitting…
                </>
              ) : (
                "Submit"
              )}
            </Button>
            <span className="text-[11px] text-muted-foreground">Anchored error</span>
          </div>
        </div>
        <div />
      </div>
    </TooltipProvider>
  );
}

/* ---- Stacked particles (p-toast-1, 2, 4, 5, 9) -------------------------- */

function StackedShowcase({
  manager,
  position,
  onPositionChange,
  portalContainer,
}: {
  manager: CossToastManager;
  position: ToastPosition;
  onPositionChange: (p: ToastPosition) => void;
  portalContainer: HTMLDivElement | null;
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const promiseCount = useRef(0);

  useEffect(() => {
    if (!portalContainer) return;
    const t = window.setTimeout(() => {
      manager.add({
        description: "Monday, January 3rd at 6:00pm",
        title: "Event has been created",
        timeout: 12000,
      });
      manager.add({
        description: "Your changes have been saved.",
        title: "Success!",
        type: "success",
        timeout: 12000,
      });
    }, 150);
    return () => window.clearTimeout(t);
  }, [portalContainer, manager]);

  useEffect(() => {
    if (!isGenerating) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(99, prev + Math.round(Math.random() * 8 + 4)));
    }, 280);
    return () => window.clearInterval(interval);
  }, [isGenerating]);

  async function handleDownload() {
    if (isGenerating) return;
    setIsGenerating(true);
    setProgress(0);
    abortControllerRef.current = new AbortController();

    const toastId = manager.add({
      actionProps: {
        children: "Cancel",
        onClick: () => abortControllerRef.current?.abort(),
      },
      description: "Your download will begin once ready.",
      title: "Generating report…",
      type: "loading",
    });

    try {
      await new Promise<string>((resolve, reject) => {
        const timeoutId = window.setTimeout(() => resolve("Report ready"), 3200);
        abortControllerRef.current?.signal.addEventListener("abort", () => {
          window.clearTimeout(timeoutId);
          reject(new DOMException("Cancelled", "AbortError"));
        });
      });
      manager.update(toastId, {
        actionProps: undefined,
        description: "Your file is now downloading.",
        title: "Download started",
        type: "success",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        manager.update(toastId, {
          actionProps: undefined,
          description: "Report generation was cancelled.",
          title: "Cancelled",
          type: "info",
        });
      } else {
        manager.update(toastId, {
          actionProps: undefined,
          description: "Please try again later.",
          title: "Failed to generate report",
          type: "error",
        });
      }
    } finally {
      setIsGenerating(false);
      setProgress(0);
      abortControllerRef.current = null;
    }
  }

  async function handlePromise() {
    const n = ++promiseCount.current;
    const shouldSucceed = n % 3 !== 0;
    try {
      await manager.promise(
        new Promise<string>((resolve, reject) => {
          window.setTimeout(() => {
            if (shouldSucceed) resolve("Data loaded successfully");
            else reject(new Error("Failed to load data"));
          }, 1600);
        }),
        {
          error: () => ({
            description: "Please try again.",
            title: "Something went wrong",
          }),
          loading: {
            description: "The promise is loading.",
            title: "Loading…",
          },
          success: (data: string) => ({
            description: `Success: ${data}`,
            title: "This is a success toast!",
          }),
        },
      );
    } catch {
      // handled by toast
    }
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap gap-1.5">
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            manager.add({
              description: "Monday, January 3rd at 6:00pm",
              title: "Event has been created",
            })
          }
        >
          Default
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            manager.add({
              description: "Your changes have been saved.",
              title: "Success!",
              type: "success",
            })
          }
        >
          Success
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            manager.add({
              description: "There was a problem with your request.",
              title: "Uh oh! Something went wrong.",
              type: "error",
            })
          }
        >
          Error
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            manager.add({
              description: "You can add components to your app using the cli.",
              title: "Heads up!",
              type: "info",
            })
          }
        >
          Info
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            manager.add({
              description: "Your session is about to expire.",
              title: "Warning!",
              type: "warning",
            })
          }
        >
          Warning
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            const id = manager.add({
              actionProps: {
                children: "Undo",
                onClick: () => {
                  manager.close(id);
                  manager.add({
                    description: "The action has been reverted.",
                    title: "Action undone",
                    type: "info",
                  });
                },
              },
              description: "You can undo this action.",
              timeout: 10000,
              title: "Action performed",
              type: "success",
            });
          }}
        >
          Undo
        </Button>
        <Button size="xs" variant="outline" onClick={handlePromise}>
          Promise
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={isGenerating}
          onClick={handleDownload}
        >
          {isGenerating ? (
            <>
              Loading… <span className="tabular-nums">{progress}%</span>
            </>
          ) : (
            <>
              <DownloadIcon />
              Cancelable
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {POSITIONS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPositionChange(p)}
            className={cn(
              "cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
              position === p
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CossToastAnchoredDemo() {
  const [variant, setVariant] = useState<Variant>("anchored");
  const [position, setPosition] = useState<ToastPosition>("bottom-right");
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);

  const stackedManager = useMemo(() => ToastPrimitive.createToastManager(), []);
  const anchoredManager = useMemo(() => ToastPrimitive.createToastManager(), []);

  const handleVariantChange = (next: Variant) => {
    anchoredManager.close();
    stackedManager.close();
    setVariant(next);
  };

  return (
    <div className="cta-scope flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={handleVariantChange} />

      <div
        ref={setStageEl}
        className="relative h-[320px] w-full rounded-xl border border-border bg-background shadow-inner"
      >
        <ToastProvider
          manager={stackedManager}
          position={position}
          portalProps={{ container: stageEl }}
        >
          <AnchoredToastProvider
            manager={anchoredManager}
            portalProps={{ container: stageEl }}
          >
            {variant === "anchored" ? (
              <AnchoredShowcase manager={anchoredManager} portalContainer={stageEl} />
            ) : (
              <StackedShowcase
                manager={stackedManager}
                position={position}
                onPositionChange={setPosition}
                portalContainer={stageEl}
              />
            )}
          </AnchoredToastProvider>
        </ToastProvider>
      </div>
    </div>
  );
}
