// 来源：https://beui.dev/components/motion/morphing-modal | 许可证：MIT（starc007/ui-components 仓库 LICENSE）
// 移植说明：完整移植 beUI MorphingModal 及依赖（ease、use-focus-trap、presence-gate、i18n）；新增 contained 模式将两处 fixed 改为 absolute 并跳过全局 body overflow-hidden，保留 Family 风格单壳体高度弹簧形变与 blur 交叉淡入淡出。

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  KeyRound,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { MorphingModal } from "./morphing-modal";

const PLACEMENTS = [
  { key: "bottom", label: "底部贴边 (Family)" },
  { key: "center", label: "居中弹出" },
] as const;

type Placement = (typeof PLACEMENTS)[number]["key"];
type ViewId = "options" | "private-key" | "recovery" | "remove";

const SEED_WORDS = [
  "amber",
  "cedar",
  "orbit",
  "linen",
  "frost",
  "harbor",
  "velvet",
  "quartz",
  "meadow",
  "prism",
  "cinder",
  "solace",
];

export default function BeuiMorphingModalDemo() {
  const [placement, setPlacement] = useState<Placement>("bottom");
  const [view, setView] = useState<ViewId | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(
    "打开弹层后在不同子视图间切换，观察单壳体高度弹簧形变",
  );

  const handleCopy = () => {
    setCopied(true);
    setStatus("已复制模拟私钥片段到剪贴板");
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={PLACEMENTS}
        value={placement}
        onChange={(next) => {
          setPlacement(next);
        }}
      />

      <div className="relative flex h-[470px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background p-6">
        <div className="flex flex-col items-center gap-2 rounded-2xl border bg-muted/35 px-6 py-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
            <Sparkles className="size-5" />
          </div>
          <div className="text-sm font-semibold">Vault · Main Wallet</div>
          <div className="font-mono text-xs text-muted-foreground">
            0x71C...9A4F · $12,480.20
          </div>
          <Button
            className="mt-2 rounded-full px-5"
            onClick={() => setView("options")}
          >
            Wallet Options
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground">{status}</p>

        <MorphingModal
          contained
          placement={placement}
          viewId={view}
          onClose={() => setView(null)}
        >
          {view === "options" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">Options</h3>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  aria-label="Close"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => setView("private-key")}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-muted/60 px-3.5 py-3 text-left text-sm font-medium transition-colors hover:bg-muted"
                >
                  <KeyRound className="size-4 text-muted-foreground" />
                  <span className="flex-1">View Private Key</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("recovery")}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-muted/60 px-3.5 py-3 text-left text-sm font-medium transition-colors hover:bg-muted"
                >
                  <ShieldAlert className="size-4 text-muted-foreground" />
                  <span className="flex-1">Secret Recovery Phrase</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("remove")}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-destructive/10 px-3.5 py-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/15"
                >
                  <Trash2 className="size-4" />
                  <span className="flex-1">Remove Wallet</span>
                  <ChevronRight className="size-4 opacity-70" />
                </button>
              </div>
            </div>
          )}

          {view === "private-key" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setView("options")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  aria-label="Close"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div>
                <h3 className="text-base font-semibold">Private Key</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Your private key grants full control of this account. Never
                  share it with anyone.
                </p>
              </div>
              <div className="rounded-xl border bg-muted/50 px-3 py-2.5 font-mono text-xs break-all text-foreground">
                0x9f4a8c2d71e5b60a3c19f8e4d2a7b0e15c44...e92d
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setView("options")}
                >
                  Cancel
                </Button>
                <Button className="rounded-full" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check className="size-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      Copy Key
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {view === "recovery" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setView("options")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  aria-label="Close"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div>
                <h3 className="text-base font-semibold">
                  Secret Recovery Phrase
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Store these 12 words offline in order. Notice the modal shell
                  smoothly expands to fit the grid.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {SEED_WORDS.map((word, idx) => (
                  <div
                    key={word}
                    className="flex items-center gap-1.5 rounded-xl border bg-muted/40 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {idx + 1}.
                    </span>
                    <span className="font-medium">{word}</span>
                  </div>
                ))}
              </div>
              <Button
                className="w-full rounded-full"
                onClick={() => {
                  setStatus("已确认备份 12 词助记词");
                  setView("options");
                }}
              >
                I&apos;ve Written It Down
              </Button>
            </div>
          )}

          {view === "remove" && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="inline-flex size-9 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <AlertTriangle className="size-5" />
                </div>
                <button
                  type="button"
                  onClick={() => setView(null)}
                  aria-label="Close"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div>
                <h3 className="text-base font-semibold">Remove Wallet?</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Make sure you backed up your recovery phrase. You can always
                  re-import this wallet later.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setView("options")}
                >
                  Keep Wallet
                </Button>
                <Button
                  variant="destructive"
                  className="rounded-full"
                  onClick={() => {
                    setView(null);
                    setStatus("已确认移除钱包（演示态）");
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
          )}
        </MorphingModal>
      </div>
    </div>
  );
}
