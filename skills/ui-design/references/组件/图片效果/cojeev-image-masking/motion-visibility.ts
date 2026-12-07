// 来源：https://cojeev.com/ui/docs/image-masking/，许可证：MIT（luv-jeri/cojeev-ui）
// 移植说明：补齐原作依赖的可见性与 ref 合并工具（原包 @/lib/cojeev-motion/use-motion-visibility 与 refs）。

import * as React from "react";

export function useMotionVisibility(hostRef: React.RefObject<HTMLElement | null>) {
  const [enabled, setEnabled] = React.useState(true);
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const update = () => setEnabled(!mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [hostRef]);

  return { enabled, inView };
}

export function assignMotionRef<T>(
  ref: React.Ref<T> | undefined,
  node: T | null,
) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(node);
    return;
  }
  (ref as React.MutableRefObject<T | null>).current = node;
}
