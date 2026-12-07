// 摘自 0nlyType ui/toast.tsx（https://thedirectors.agency/ui/r/toast.json，MIT）
// 移植：保留原作全部 Fermata / Footnote / Dateline 逻辑、SVG 延长记号倒计时与微 store；类名加 onlytype-toast-fermata- 前缀，增补 clearImmediate 供 Demo 切变体时干净重置。
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type ToastOptions = {
  /** An action keeps its name: "Undo", then the toast says what happened. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds. Pointing at it holds the pause. */
  duration?: number;
};

type ToastVariant = "fermata" | "footnote" | "dateline";

type ToastItem = {
  id: string;
  message: React.ReactNode;
  action?: ToastOptions["action"];
  duration: number;
  leaving: boolean;
  /** The footnote's number: counts up while notes stand, and starts again at 1 on an empty page. */
  n: number;
  at: number;
};

let items: ToastItem[] = [];
let count = 0;
let toasters: string[] = [];
const listeners = new Set<() => void>();
const none: ToastItem[] = [];

function set(next: ToastItem[]) {
  items = next;
  listeners.forEach((l) => l());
}

/** Say one thing, once. Returns the id, for dismiss(). At most three stay on screen. */
function toast(message: React.ReactNode, opts: ToastOptions = {}): string {
  const id = `toast-${++count}`;
  const n = (items.at(-1)?.n ?? 0) + 1;
  set(
    [
      ...items,
      { id, message, action: opts.action, duration: opts.duration ?? 5000, leaving: false, n, at: Date.now() },
    ].slice(-3)
  );
  return id;
}

/** Send one toast away (or all of them). It sinks, then it is removed. */
function dismiss(id?: string) {
  set(items.map((t) => (id === undefined || t.id === id ? { ...t, leaving: true } : t)));
}

function clearImmediate() {
  set([]);
}

const remove = (id: string) => set(items.filter((t) => t.id !== id));
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
const speaker = () => toasters.at(-1);
const clock = (at: number) =>
  new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(at);

type ToastProps = Omit<React.ComponentProps<"div">, "id"> &
  Partial<Omit<ToastItem, "message">> & { message: React.ReactNode; variant?: ToastVariant };

function Toast({
  id = "",
  message,
  action,
  duration = 5000,
  leaving = false,
  n = 1,
  at,
  variant = "fermata",
  className,
  style,
  ...props
}: ToastProps) {
  return (
    <div
      data-slot="toast"
      data-leaving={leaving || undefined}
      className={cn("onlytype-toast-fermata-toast", className)}
      style={{ "--life": `${duration}ms`, ...style } as React.CSSProperties}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) remove(id);
      }}
      {...props}
    >
      {variant === "footnote" ? (
        <sup className="onlytype-toast-fermata-n" aria-hidden="true">
          {n}
        </sup>
      ) : null}
      <p data-slot="toast-message">{message}</p>
      <svg
        data-slot="toast-timer"
        className="onlytype-toast-fermata-timer"
        viewBox="0 0 22 14"
        aria-hidden="true"
        onAnimationEnd={() => dismiss(id)}
      >
        <path d="M2 12.5 A9 9 0 0 1 20 12.5" pathLength="1" strokeDasharray="1" />
        <circle cx="11" cy="10.4" r="1.9" />
      </svg>
      {variant === "dateline" ? (
        <>
          <span className="onlytype-toast-fermata-rule" aria-hidden="true" />
          <time
            className="onlytype-toast-fermata-time"
            suppressHydrationWarning
            dateTime={new Date(at ?? 0).toISOString()}
          >
            {at === undefined ? "" : clock(at)}
          </time>
        </>
      ) : null}
      {action ? (
        <Button
          data-slot="toast-action"
          variant="bracket"
          onClick={() => {
            dismiss(id);
            action.onClick();
          }}
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}

type ToasterProps = React.ComponentProps<"section"> & {
  variant?: ToastVariant;
};

function Toaster({ className, variant = "fermata", ...props }: ToasterProps) {
  const me = React.useId();
  React.useEffect(() => {
    toasters = [...toasters, me];
    listeners.forEach((l) => l());
    return () => {
      toasters = toasters.filter((t) => t !== me);
      listeners.forEach((l) => l());
    };
  }, [me]);
  const all = React.useSyncExternalStore(subscribe, () => items, () => none);
  const list = React.useSyncExternalStore(subscribe, speaker, () => undefined) === me ? all : none;
  return (
    <section
      data-slot="toaster"
      data-variant={variant === "fermata" ? undefined : variant}
      role="status"
      aria-live="polite"
      aria-label="Notifications"
      className={cn("onlytype-toast-fermata-toaster", className)}
      {...props}
    >
      {list.map((item) => (
        <Toast key={item.id} {...item} variant={variant} />
      ))}
    </section>
  );
}

export { toast, dismiss, clearImmediate, Toast, Toaster, type ToastOptions, type ToastVariant };
