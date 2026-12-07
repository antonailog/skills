// 移植：原作 dialog.tsx 的 Modal 建在 Base UI Dialog 上（portal 到 body、锁页面滚动、焦点陷阱）。
// 命令面板要关在 Demo 框里，这里手写一个外观、动效等价的 Modal：同一套 dialog.module.css 类名，
// 照 Base UI 的 data-starting-style / data-ending-style 时序跑进出场过渡；Esc、点遮罩关闭；打开时聚焦 initialFocus，关闭后焦点回到打开它的元素。
// 原作 placement="top" 用 JS 把顶边钉在窗口 12% 处，这里由 .palette 自己的 margin-top（框高 14% 减 24px）定位，效果相同、不跟随窗口。
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import styles from "./dialog.module.css";

export type ModalProps = {
  open: boolean;
  onDismiss: () => void;
  initialFocus?: RefObject<HTMLElement | null>;
  /** 移植：false 时打开不移动焦点（Demo 默认打开的那一次） */
  autoFocus?: boolean;
  triggerRef?: RefObject<HTMLElement | null>;
  placement?: "center" | "top";
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

type Phase = "starting" | "open" | "ending";

export function Modal({ open, onDismiss, initialFocus, autoFocus = true, triggerRef, className, children, ...aria }: ModalProps) {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<Phase>("open");
  if (open && (!mounted || phase === "ending")) {
    setMounted(true);
    setPhase("starting");
  } else if (!open && mounted && phase !== "ending") {
    setPhase("ending");
  }

  const popupRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // starting → open on the next frame, so the transition runs from the starting style
  useLayoutEffect(() => {
    if (phase !== "starting") return;
    const active = document.activeElement;
    opener.current = triggerRef?.current ?? (active instanceof HTMLElement && active !== document.body ? active : null);
    if (autoFocus) initialFocus?.current?.focus({ preventScroll: true });
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ending: unmount once the exit transition (--ui-dur-instant) is over; focus goes back to the opener
  useLayoutEffect(() => {
    if (phase !== "ending") return;
    const popup = popupRef.current;
    if (popup?.contains(document.activeElement) || document.activeElement === document.body) {
      (opener.current?.isConnected ? opener.current : triggerRef?.current)?.focus({ preventScroll: true });
    }
    const t = window.setTimeout(() => setMounted(false), 160);
    return () => clearTimeout(t);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;
  const state = {
    "data-starting-style": phase === "starting" ? "" : undefined,
    "data-ending-style": phase === "ending" ? "" : undefined,
  };

  return (
    <>
      <div className={styles.backdrop} {...state} />
      <div
        className={styles.viewport}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) onDismiss();
        }}
      >
        <div
          ref={popupRef}
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          className={className ? `${styles.modal} ${className}` : styles.modal}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              onDismiss();
            }
          }}
          {...state}
          {...aria}
        >
          {children}
        </div>
      </div>
    </>
  );
}
