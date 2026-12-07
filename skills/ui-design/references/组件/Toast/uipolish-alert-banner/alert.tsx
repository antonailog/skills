import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type TransitionEvent,
} from "react";
import { AnimatedSize } from "./animated-size";
import { Icon, type IconName } from "./icons";
import { TextMorph } from "./text-morph";
import styles from "./alert.module.css";

export type AlertTone = "info" | "success" | "warning" | "error";

const ICON: Record<AlertTone, IconName> = {
  info: "info",
  success: "check-circle",
  warning: "warning",
  error: "alert",
};

export type AlertProps = {
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  open?: boolean;
  arrive?: "reserve" | "expand";
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
};

const reduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

function Title({ id, children }: { id?: string; children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [wraps, setWraps] = useState(true);
  const tooNarrow = useRef({ title: children, width: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    if (tooNarrow.current.title !== children)
      tooNarrow.current = { title: children, width: 0 };
    const check = () => {
      if (el.clientWidth === 0) return;
      if (wraps) {
        const oneLine =
          el.offsetHeight < parseFloat(getComputedStyle(el).lineHeight) * 1.5;
        if (oneLine && el.clientWidth > tooNarrow.current.width)
          setWraps(false);
      } else if (el.scrollWidth > el.clientWidth) {
        tooNarrow.current.width = el.clientWidth;
        setWraps(true);
      }
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [children, wraps]);

  return (
    <p ref={ref} id={id} className={styles.title}>
      {wraps ? children : <TextMorph>{children}</TextMorph>}
    </p>
  );
}

export function Alert({
  tone = "info",
  title,
  children,
  actions,
  open,
  arrive = "reserve",
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: AlertProps) {
  const titleId = useId();
  const controlled = open !== undefined;
  const [dismissed, setDismissed] = useState(false);

  const [lastOpen, setLastOpen] = useState(open);
  const [arrival, setArrival] = useState(0);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setDismissed(false);
      setArrival((n) => n + 1);
    }
  }

  const shown = (controlled ? open : true) && !dismissed;
  const [everShown, setEverShown] = useState(shown);
  if (shown && !everShown) setEverShown(true);

  const [firstTitle] = useState(title);
  const changed = title !== firstTitle;

  const urgent = tone === "error" || tone === "warning";
  const mode = !controlled ? "static" : arrive;

  const content = (live: boolean) => (
    <div className={styles.alert} aria-labelledby={live ? titleId : undefined}>
      <span className={styles.icon}>
        <Icon name={ICON[tone]} />
      </span>
      <AnimatedSize className={styles.bodySize}>
        <div className={styles.body}>
          <Title id={live ? titleId : undefined}>{title}</Title>
          {children && (
            <div key={`text:${title}`} className={styles.text}>
              {children}
            </div>
          )}
          {actions && (
            <div key={`actions:${title}`} className={styles.actions}>
              {actions}
            </div>
          )}
        </div>
      </AnimatedSize>
      {onDismiss && (
        <button
          type="button"
          className={styles.dismiss}
          aria-label={dismissLabel}
          tabIndex={live ? undefined : -1}
          onClick={
            live
              ? () => {
                  setDismissed(true);
                  if (reduced()) onDismiss();
                }
              : undefined
          }
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );

  function finish(event: TransitionEvent<HTMLDivElement>) {
    if (
      dismissed &&
      event.target === event.currentTarget &&
      event.propertyName === "grid-template-rows"
    )
      onDismiss?.();
  }

  return (
    <div
      className={className ? `${styles.root} ${className}` : styles.root}
      data-tone={tone}
      data-mode={mode}
      data-shown={shown || undefined}
      data-dismissed={dismissed || undefined}
      data-changed={changed || undefined}
      onTransitionEnd={finish}
      onTransitionCancel={finish}
    >
      <div className={styles.clip}>
        <div className={styles.cell}>
          {mode === "reserve" && (
            <div className={styles.sizer} aria-hidden="true" inert>
              {content(false)}
            </div>
          )}
          <div
            role={controlled ? (urgent ? "alert" : "status") : undefined}
            className={styles.live}
          >
            {everShown && (
              <div
                key={arrival}
                className={styles.layer}
                data-on={shown || undefined}
                inert={!shown || undefined}
              >
                {content(true)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
