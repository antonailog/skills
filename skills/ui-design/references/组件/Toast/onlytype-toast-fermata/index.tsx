// 来源：https://thedirectors.agency/ui/docs/toast/ （0nlyType，luv-jeri/0nlyType） · 许可证：MIT（字体 Archivo / Bodoni Moda 为 SIL OFL 1.1）
// 移植：toast.tsx、button.tsx 和样式照 registry 原样搬运，所有 ot- 类名/变量/keyframes 加 onlytype-toast-fermata- 前缀，.ot-toaster 从 position: fixed 改为卡片框内 position: absolute；
// 顶部 VariantTabs 切换 Fermata（延长记号）/ Footnote（脚注编号）/ Dateline（时间戳发丝线）三种变体，支持触发单条、带 Undo 操作与连续推送，悬停暂停计时。
import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "./button";
import { clearImmediate, dismiss, toast, Toaster, type ToastVariant } from "./toast";
import "./fonts.css";
import "./onlytype.css";

const VARIANTS: { key: ToastVariant; label: string }[] = [
  { key: "fermata", label: "Fermata" },
  { key: "footnote", label: "Footnote" },
  { key: "dateline", label: "Dateline" },
];

const SAMPLES = [
  "Changes saved to the draft.",
  "Colophon updated for edition IV.",
  "Proof sheet exported as PDF.",
  "Two footnotes renumbered.",
];

export default function Demo() {
  const [variant, setVariant] = useState<ToastVariant>("fermata");
  const idxRef = useRef(0);

  const pushSample = (withUndo = false) => {
    const msg = SAMPLES[idxRef.current % SAMPLES.length];
    idxRef.current += 1;
    toast(msg, {
      duration: 8000,
      ...(withUndo
        ? {
            action: {
              label: "Undo",
              onClick: () => {
                toast("Restored.", { duration: 4000 });
              },
            },
          }
        : {}),
    });
  };

  useEffect(() => {
    clearImmediate();
    if (variant === "footnote") {
      toast("Changes saved to the draft.", { duration: 9000 });
      const t = window.setTimeout(() => {
        toast("Proof sheet exported as PDF.", {
          duration: 9000,
          action: {
            label: "Undo",
            onClick: () => toast("Export cancelled.", { duration: 4000 }),
          },
        });
      }, 280);
      return () => window.clearTimeout(t);
    }
    if (variant === "dateline") {
      toast("Edition IV published.", { duration: 9000 });
      return;
    }
    toast("Changes saved to the draft.", {
      duration: 9000,
      action: {
        label: "Undo",
        onClick: () => toast("Restored.", { duration: 4000 }),
      },
    });
  }, [variant]);

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="onlytype-toast-fermata relative h-[400px] w-full overflow-hidden rounded-xl border border-border">
        <div className="flex flex-col gap-4 px-6 pt-5">
          <div>
            <p
              style={{
                fontSize: "var(--onlytype-toast-fermata-pp)",
                color: "var(--onlytype-toast-fermata-pencil)",
                letterSpacing: "var(--onlytype-toast-fermata-pp-tr)",
              }}
            >
              0nlyType · Movement VII
            </p>
            <p
              className="mt-1"
              style={{
                fontSize: "var(--onlytype-toast-fermata-mp)",
                lineHeight: "var(--onlytype-toast-fermata-mp-lh)",
                color: "var(--onlytype-toast-fermata-ink)",
              }}
            >
              One line rises from the foot; point at it to hold the pause.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="statement" onClick={() => pushSample(false)}>
              Say one thing
            </Button>
            <Button variant="bracket" onClick={() => pushSample(true)}>
              With Undo
            </Button>
            <Button variant="quiet" onClick={() => dismiss()}>
              Dismiss all
            </Button>
          </div>
        </div>

        <Toaster variant={variant} />
      </div>
    </div>
  );
}
