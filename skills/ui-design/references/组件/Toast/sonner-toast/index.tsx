// 来源：https://sonner.emilkowal.ski （emilkowalski/sonner，MIT）+ https://ui.shadcn.com/r/styles/new-york-v4/sonner.json （MIT）
// 移植改动：去掉 next-themes，改用 MutationObserver 跟随 html.dark；通过专属 toasterId 与 CSS 覆盖将 [data-sonner-toaster] 从 fixed 改为卡片内 absolute；关闭全局 Alt+T 快捷键（hotkey={[]}）避免抢焦点。

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import "sonner/dist/styles.css";
import { cn } from "@/lib/utils";
import "./sonner-toast.css";

const TOASTER_ID = "sonner-toast-candidate";

type Position = NonNullable<ToasterProps["position"]>;

const POSITIONS: Position[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

function useHtmlDark() {
  const [dark, setDark] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false,
  );

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return dark;
}

/** shadcn/ui New York v4 Sonner wrapper */
function ShadcnToaster({ ...props }: ToasterProps) {
  const dark = useHtmlDark();

  return (
    <Sonner
      theme={dark ? "dark" : "light"}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      {...props}
    />
  );
}

export default function SonnerToastDemo() {
  const [position, setPosition] = useState<Position>("bottom-right");
  const [richColors, setRichColors] = useState(false);
  const [closeButton, setCloseButton] = useState(false);
  const [expand, setExpand] = useState(false);
  const seededIds = useRef<Array<string | number>>([]);
  const promiseCount = useRef(0);

  const opts = { toasterId: TOASTER_ID };

  const pushDemoStack = () => {
    const id1 = toast("Event has been created", {
      ...opts,
      description: "Monday, January 3rd at 6:00pm",
      duration: 15000,
    });
    const id2 = toast.info("Be at the area 10 minutes before", {
      ...opts,
      description: "Doors close promptly at 6:00pm",
      duration: 15000,
    });
    const id3 = toast.success("Changes saved to workspace", {
      ...opts,
      description: "All 3 files synced",
      duration: 15000,
    });
    seededIds.current.push(id1, id2, id3);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      pushDemoStack();
    }, 120);
    return () => {
      window.clearTimeout(timer);
      for (const id of seededIds.current) {
        toast.dismiss(id);
      }
      seededIds.current = [];
    };
  }, []);

  const triggerPromise = () => {
    const n = ++promiseCount.current;
    const shouldFail = n % 3 === 0;
    const id = toast.promise(
      () =>
        new Promise<{ name: string }>((resolve, reject) => {
          window.setTimeout(() => {
            if (shouldFail) {
              reject(new Error("Network timeout"));
            } else {
              resolve({ name: "Sonner" });
            }
          }, 1600);
        }),
      {
        ...opts,
        loading: "Loading...",
        success: (data) => `${data.name} toast has been added`,
        error: "Error — please try again",
      },
    );
    if (typeof id === "string" || typeof id === "number") {
      seededIds.current.push(id);
    }
  };

  const track = (id: string | number) => {
    if (typeof id === "string" || typeof id === "number") {
      seededIds.current.push(id);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => track(toast("Event has been created", opts))}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Default
        </button>
        <button
          type="button"
          onClick={() =>
            track(
              toast("Event has been created", {
                ...opts,
                description: "Sunday, December 03, 2023 at 9:00 AM",
              }),
            )
          }
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Description
        </button>
        <button
          type="button"
          onClick={() => track(toast.success("Event has been created", opts))}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Success
        </button>
        <button
          type="button"
          onClick={() =>
            track(toast.info("Be at the area 10 minutes before the event time", opts))
          }
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Info
        </button>
        <button
          type="button"
          onClick={() =>
            track(toast.warning("Event start time cannot be earlier than 8am", opts))
          }
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Warning
        </button>
        <button
          type="button"
          onClick={() => track(toast.error("Event has not been created", opts))}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Error
        </button>
        <button
          type="button"
          onClick={() =>
            track(
              toast("Event has been created", {
                ...opts,
                description: "You can undo this action",
                action: {
                  label: "Undo",
                  onClick: () =>
                    track(toast.info("Action undone", opts)),
                },
                cancel: {
                  label: "Cancel",
                  onClick: () => {},
                },
              }),
            )
          }
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Action
        </button>
        <button
          type="button"
          onClick={triggerPromise}
          className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Promise
        </button>
        <button
          type="button"
          onClick={pushDemoStack}
          className="cursor-pointer rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          Stack 3
        </button>
      </div>

      {/* Options bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {POSITIONS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPosition(p)}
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
        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={richColors}
              onChange={(e) => setRichColors(e.target.checked)}
              className="accent-foreground"
            />
            richColors
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={closeButton}
              onChange={(e) => setCloseButton(e.target.checked)}
              className="accent-foreground"
            />
            closeButton
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={expand}
              onChange={(e) => setExpand(e.target.checked)}
              className="accent-foreground"
            />
            expand
          </label>
        </div>
      </div>

      {/* Contained stage */}
      <div className="sonner-toast-stage relative h-[320px] w-full overflow-hidden rounded-xl border border-border bg-background/90 shadow-inner">
        <p className="pointer-events-none px-4 pt-3 text-[11px] text-muted-foreground">
          Hover stack to expand &amp; pause timers · Swipe a toast to dismiss
        </p>
        <ShadcnToaster
          id={TOASTER_ID}
          position={position}
          richColors={richColors}
          closeButton={closeButton}
          expand={expand}
          visibleToasts={3}
          hotkey={[]}
          offset={16}
          mobileOffset={16}
        />
      </div>
    </div>
  );
}
