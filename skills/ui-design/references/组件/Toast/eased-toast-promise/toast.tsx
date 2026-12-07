import { Toast as BaseToast } from "@base-ui/react/toast";
import type {
  ToastManager,
  ToastManagerAddOptions,
  ToastManagerUpdateOptions,
  ToastObject,
} from "@base-ui/react/toast";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  exitFast,
  fade,
  panelSurface,
  pressIcon,
  reducedFade,
  snappy,
  TOAST,
  useSafeReducedMotion,
} from "./motion";
import { Button, Spinner, TextSwap } from "./primitives";

export type ToastType = "default" | "success" | "error" | "loading";
export type ToastPosition = "bottom-right" | "bottom-center" | "top-center" | "top-right";
export type ToastSwipeDirection = "up" | "down" | "left" | "right";

export type ToastData = {
  icon?: ReactNode;
};

export type ToastAction = {
  label: string;
  onClick: () => void | false;
};

export type ToastOptions = Omit<ToastManagerAddOptions<ToastData>, "type"> & {
  type?: ToastType;
  action?: ToastAction;
};

export type ToastUpdate = Omit<ToastManagerUpdateOptions<ToastData>, "type"> & {
  type?: ToastType;
  action?: ToastAction;
};

export type ToastPromiseOptions<Value> = {
  loading: string | ToastUpdate;
  success: string | ToastUpdate | ((result: Value) => string | ToastUpdate);
  error: string | ToastUpdate | ((error: unknown) => string | ToastUpdate);
};

export type ToastApi = {
  add: (options: ToastOptions) => string;
  success: (title: ReactNode, options?: Omit<ToastOptions, "title" | "type">) => string;
  error: (title: ReactNode, options?: Omit<ToastOptions, "title" | "type">) => string;
  promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value>) => Promise<Value>;
  update: (id: string, options: ToastUpdate) => void;
  close: (id?: string) => void;
};

type Methods = Pick<ToastManager<ToastData>, "add" | "update" | "close">;

let seq = 0;

const asOptions = (o: string | ToastUpdate): ToastUpdate => (typeof o === "string" ? { title: o } : o);

function bind(manager: Methods): ToastApi {
  const resolve = <T extends ToastOptions | ToastUpdate>(id: string, { action, ...options }: T) =>
    action
      ? {
          ...options,
          actionProps: {
            children: action.label,
            onClick: () => {
              if (action.onClick() !== false) manager.close(id);
            },
          },
        }
      : options;
  const add = (options: ToastOptions) => {
    const id = options.id ?? `eased-toast-${++seq}`;
    return manager.add({ ...resolve(id, options), id });
  };
  return {
    add,
    success: (title, options) => add({ ...options, title, type: "success" }),
    error: (title, options) => add({ priority: "high", ...options, title, type: "error" }),
    update: (id, options) => manager.update(id, resolve(id, options)),
    close: (id) => manager.close(id),
    promise: (promise, { loading, success, error }) => {
      const id = add({ ...asOptions(loading), type: "loading" });
      promise.then(
        (result) =>
          manager.update(
            id,
            resolve(id, {
              ...asOptions(typeof success === "function" ? success(result) : success),
              type: "success",
            }),
          ),
        (reason: unknown) =>
          manager.update(
            id,
            resolve(id, {
              priority: "high",
              ...asOptions(typeof error === "function" ? error(reason) : error),
              type: "error",
            }),
          ),
      );
      return promise;
    },
  };
}

export function useToast(): ToastApi {
  const { add, update, close } = BaseToast.useToastManager<ToastData>();
  return useMemo(() => bind({ add, update, close }), [add, update, close]);
}

const MOBILE = "(max-width: 639.98px)";
const subscribeMobile = (onChange: () => void) => {
  const mq = window.matchMedia(MOBILE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const PLACEMENT: Record<ToastPosition, string> = {
  "bottom-right": "bottom-4 right-4",
  "bottom-center": "bottom-4 inset-x-0 mx-auto",
  "top-center": "top-4 inset-x-0 mx-auto",
  "top-right": "top-4 right-4",
};

const SIDE = {
  bottom: "[--dir:-1] [--toast-top:auto] [--toast-bottom:0px] [--toast-origin:bottom] [--toast-far-top:0] [--toast-near:12px]",
  top: "[--dir:1] [--toast-top:0px] [--toast-bottom:auto] [--toast-origin:top] [--toast-far-top:1] [--toast-near:36px]",
} as const;

const TOAST_VARS = {
  "--toast-rise": `${TOAST.y}px`,
  "--toast-from": TOAST.scale,
  "--toast-fade": `${TOAST.fade}ms`,
  "--toast-exit": `${TOAST.exit}ms`,
  "--toast-peek": `${TOAST.peek}px`,
  "--toast-shrink": TOAST.shrink,
  "--toast-gap": `${TOAST.gap}px`,
} as CSSProperties;

const TOAST_ROOT = [
  "group absolute inset-x-0 top-(--toast-top) bottom-(--toast-bottom) origin-(--toast-origin) z-[calc(1000_-_var(--toast-index))] select-none outline-none",
  "[--i:var(--toast-index)] [--s:max(0,_1_-_var(--i)_*_var(--toast-shrink))]",
  "[--h:var(--toast-height,0px)] [--front:var(--toast-frontmost-height,var(--h))] [--v:min(var(--h),var(--front))] [--c:calc(var(--h)_-_var(--v))]",
  "[--y:calc(var(--dir)_*_(var(--front)_-_var(--v)_*_var(--s)_+_var(--i)_*_var(--toast-peek)))]",
  "data-expanded:[--s:1] data-expanded:[--c:0px] data-expanded:[--y:calc(var(--dir)_*_(var(--toast-offset-y)_+_var(--i)_*_var(--toast-gap)))]",
  "[--rise:var(--toast-rise)] [--from:var(--toast-from)] [--fling:100%] [--ex:0px] [--ey:0px] [--es:1]",
  "motion-reduce:[--rise:0px] motion-reduce:[--from:1] motion-reduce:[--fling:0%]",
  "[transform:translateX(calc(var(--toast-swipe-movement-x)_+_var(--ex)))_translateY(calc(var(--y)_+_var(--toast-swipe-movement-y)_+_var(--ey)))_scale(calc(var(--s)_*_var(--es)))]",
  "[--far:min(0px,calc(var(--c)_*_100_-_48px))] [--near:calc(var(--c)_-_var(--toast-near))]",
  "[clip-path:inset(calc(var(--toast-far-top)_*_var(--far)_+_(1_-_var(--toast-far-top))_*_var(--near))_-48px_calc((1_-_var(--toast-far-top))_*_var(--far)_+_var(--toast-far-top)_*_var(--near))_-48px)]",
  "[transition-property:transform,opacity] [transition-duration:var(--eased-duration-spring-smooth),var(--toast-fade)] [transition-timing-function:var(--eased-spring-smooth),var(--eased-ease-enter)]",
  "data-starting-style:opacity-0 data-starting-style:[--ey:calc(var(--dir)_*_-1_*_var(--rise))] data-starting-style:[--es:var(--from)]",
  "data-ending-style:opacity-0 data-ending-style:[--ey:calc(var(--dir)_*_-0.5_*_var(--rise))] data-ending-style:[--es:calc(0.5_+_var(--from)_*_0.5)] data-ending-style:[transition-duration:var(--toast-exit)] data-ending-style:[transition-timing-function:var(--eased-ease-standard)]",
  "data-ending-style:data-swipe-direction:[--es:1] data-ending-style:data-swipe-direction:[transition-duration:var(--eased-duration-standard)]",
  "data-ending-style:data-[swipe-direction=down]:[--ey:var(--fling)] data-ending-style:data-[swipe-direction=up]:[--ey:calc(var(--fling)_*_-1)]",
  "data-ending-style:data-[swipe-direction=right]:[--ey:0px] data-ending-style:data-[swipe-direction=right]:[--ex:var(--fling)] data-ending-style:data-[swipe-direction=left]:[--ey:0px] data-ending-style:data-[swipe-direction=left]:[--ex:calc(var(--fling)_*_-1)]",
  "data-limited:opacity-0",
  "motion-reduce:[transition-duration:0ms,var(--eased-duration-instant)] motion-reduce:data-ending-style:[transition-duration:0ms,var(--eased-duration-instant)]",
  "after:pointer-events-auto after:absolute after:inset-x-0 after:-inset-y-(--toast-gap) after:-z-1 after:hidden after:content-[''] data-expanded:after:block",
].join(" ");

const TOAST_CARD = `${panelSurface} absolute inset-0 outline-(--eased-ring) group-focus-visible:outline-2 group-focus-visible:outline-solid group-focus-visible:outline-offset-2 [transform:translateY(calc(var(--dir)_*_-1_*_var(--c)))] [transition:transform_var(--eased-duration-spring-smooth)_var(--eased-spring-smooth)] motion-reduce:[transition:none]`;

const TOAST_CONTENT =
  "relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-start px-4 py-3 etp-text-ui-sm [transition:opacity_var(--eased-duration-standard)_var(--eased-ease-standard)] data-behind:not-data-expanded:opacity-0 data-behind:not-data-expanded:pointer-events-none";

const CLOSE = `inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-(--eased-radius-control-xs) text-(--eased-text-muted) opacity-0 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-(--eased-surface-hover) [@media(hover:hover)_and_(pointer:fine)]:hover:text-(--eased-text) [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 [&_svg]:size-4 ${pressIcon}`;

export type ToasterProps = {
  position?: ToastPosition;
  limit?: number;
  timeout?: number;
  toastManager?: ToastManager<ToastData>;
  container?: HTMLElement | null;
  swipeDirection?: ToastSwipeDirection | ToastSwipeDirection[];
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
};

const SWIPE: Record<ToastPosition, ToastSwipeDirection[]> = {
  "bottom-right": ["down", "right"],
  "bottom-center": ["down", "right"],
  "top-center": ["up"],
  "top-right": ["up", "right"],
};

export function Toaster({
  position = "bottom-right",
  limit = 3,
  timeout = 5000,
  toastManager,
  container,
  swipeDirection,
  closeLabel = "Dismiss",
  className = "",
  children,
}: ToasterProps) {
  const mobile = useSyncExternalStore(
    subscribeMobile,
    () => (typeof window !== "undefined" ? window.matchMedia(MOBILE).matches : false),
    () => false,
  );
  const top = position.startsWith("top") && !mobile;
  const swipe = swipeDirection ?? (mobile ? SWIPE["bottom-right"] : SWIPE[position]);
  return (
    <BaseToast.Provider limit={limit} timeout={timeout} toastManager={toastManager}>
      {children}
      {container ? (
        <BaseToast.Portal container={container}>
          <BaseToast.Viewport
            data-side={top ? "top" : "bottom"}
            style={TOAST_VARS}
            className={`absolute z-10 w-[21rem] max-w-[calc(100%_-_32px)] outline-none ${PLACEMENT[position]} ${top ? SIDE.top : SIDE.bottom} ${className}`}
          >
            <ToastList swipe={swipe} closeLabel={closeLabel} />
          </BaseToast.Viewport>
        </BaseToast.Portal>
      ) : null}
    </BaseToast.Provider>
  );
}

function ToastList({
  swipe,
  closeLabel,
}: {
  swipe: ToastSwipeDirection | ToastSwipeDirection[];
  closeLabel: string;
}) {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((t) => <ToastItem key={t.id} toast={t} swipe={swipe} closeLabel={closeLabel} />);
}

function ToastItem({
  toast,
  swipe,
  closeLabel,
}: {
  toast: ToastObject<ToastData>;
  swipe: ToastSwipeDirection | ToastSwipeDirection[];
  closeLabel: string;
}) {
  const [morphs] = useState(toast.type === "loading");
  const type = (toast.type ?? "default") as ToastType;
  const icon = toast.data?.icon ?? (type === "default" ? null : <StatusIcon type={type} />);
  return (
    <BaseToast.Root toast={toast} swipeDirection={swipe} className={TOAST_ROOT}>
      <span aria-hidden className={TOAST_CARD} />
      <BaseToast.Content className={TOAST_CONTENT}>
        {icon && (
          <span aria-hidden className="col-start-1 me-3 flex h-[1lh] items-center [&_svg]:size-4 [&_svg]:shrink-0">
            {icon}
          </span>
        )}
        <span className="col-start-2 flex min-w-0 flex-col gap-0.5">
          <BaseToast.Title
            className={`font-medium text-(--eased-text) ${morphs ? "overflow-hidden" : "text-pretty break-words"}`}
          >
            {morphs && typeof toast.title === "string" ? (
              <TextSwap animateWidth={false}>{toast.title}</TextSwap>
            ) : (
              toast.title
            )}
          </BaseToast.Title>
          {toast.description !== undefined && (
            <BaseToast.Description className="text-pretty text-(--eased-text-secondary)">
              {morphs ? (
                <Fade swapKey={typeof toast.description === "string" ? toast.description : toast.updateKey}>
                  {toast.description}
                </Fade>
              ) : (
                toast.description
              )}
            </BaseToast.Description>
          )}
        </span>
        <span className="col-start-3 ms-3 flex h-[1lh] items-center gap-1">
          <BaseToast.Action render={<Button size="sm" variant="secondary" />} />
          <BaseToast.Close aria-label={closeLabel} className={`${CLOSE} -me-1`}>
            <CloseIcon />
          </BaseToast.Close>
        </span>
      </BaseToast.Content>
    </BaseToast.Root>
  );
}

function Fade({ swapKey, children }: { swapKey: string | number | undefined; children: ReactNode }) {
  const reduced = useSafeReducedMotion();
  return (
    <motion.span
      key={swapKey}
      className="block"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? reducedFade : fade}
    >
      {children}
    </motion.span>
  );
}

function StatusIcon({ type }: { type: Exclude<ToastType, "default"> }) {
  const reduced = useSafeReducedMotion();
  return (
    <span className="relative size-4">
      <AnimatePresence initial={false}>
        <motion.span
          key={type}
          className="absolute inset-0 flex items-center justify-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          exit={
            reduced
              ? { opacity: 0, transition: reducedFade }
              : { opacity: 0, scale: 0.6, transition: exitFast }
          }
          transition={reduced ? reducedFade : { ...snappy, opacity: fade }}
        >
          {type === "loading" ? (
            <Spinner size="md" label={false} />
          ) : type === "success" ? (
            <CheckIcon draw={!reduced} />
          ) : (
            <AlertIcon />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CheckIcon({ draw }: { draw: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-(--eased-success-text)"
    >
      <circle cx="8" cy="8" r="6.25" />
      <motion.path
        d="M5.5 8.25 7.25 10l3.25-3.75"
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ ...snappy, delay: 0.06 }}
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className="text-(--eased-danger-text)"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 4.75v3.75" />
      <circle cx="8" cy="11" r="0.25" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  );
}
