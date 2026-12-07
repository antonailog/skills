// 来源：https://ui.wensity.com/primitives/dialog | 许可证：MIT（wensity/registry 仓库 LICENSE）
// 移植说明：提取 Wensity registry 中的 --primitive-* 与 data-surface 样式到局部作用域（加 wensity 前缀），保留 default / confirmation / form / fullscreen / scrollable 五种布局并将 Overlay/Viewport 的 fixed 改为 absolute 关在卡片内。

import { useState } from "react";
import { IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogConfirmation,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollBody,
  DialogTitle,
  DialogTrigger,
  type DialogVariant,
} from "./dialog";
import "./wensity-dialog.css";

const VARIANTS: { key: DialogVariant; label: string }[] = [
  { key: "default", label: "默认" },
  { key: "confirmation", label: "确认" },
  { key: "form", label: "表单" },
  { key: "fullscreen", label: "全屏" },
  { key: "scrollable", label: "长滚动" },
];

const LONG_SECTIONS = [
  {
    title: "1. Service Availability & Scope",
    body: "Wensity primitives operate with deterministic CSS timing tokens and Base UI accessibility primitives. Every interactive overlay manages focus return, keyboard dismissal, and scroll containment cleanly.",
  },
  {
    title: "2. Data Residency & Retention",
    body: "Workspace artifacts remain isolated per tenant region. Automated snapshots are retained for 30 days before rolling rotation, and manual exports are signed with short-lived checksums.",
  },
  {
    title: "3. Rate Limits & Fair Usage",
    body: "API burst budgets refill continuously using a token bucket. Background webhook deliveries retry with exponential backoff up to six attempts before moving into the dead-letter queue.",
  },
  {
    title: "4. Audit Logging & Compliance",
    body: "All destructive mutations emit immutable audit entries recording actor identity, workspace context, request timestamp, and before/after resource digests.",
  },
  {
    title: "5. Incident Communication",
    body: "Maintenance windows are announced at least 72 hours ahead. Emergency security patches ship immediately with a post-mortem summary published within two business days.",
  },
];

export default function WensityDialogLayoutsDemo() {
  const [variant, setVariant] = useState<DialogVariant>("default");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [destructive, setDestructive] = useState(true);
  const [projectName, setProjectName] = useState("Design System v2");
  const [projectSlug, setProjectSlug] = useState("design-system-v2");
  const [log, setLog] = useState("选择上方变体并点击按钮体验五种 Wensity 弹窗布局");

  return (
    <div className="wensity-dialog-layouts-scope flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          setFormOpen(false);
        }}
      />

      <div
        ref={setContainer}
        className="relative flex h-[450px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background p-6"
      >
        {variant === "default" && (
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                data-wensity-surface="control"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-4 text-sm font-medium text-foreground"
              >
                Open Default Dialog
              </button>
            </DialogTrigger>
            <DialogContent variant="default" container={container}>
              <DialogHeader>
                <DialogTitle>Workspace Snapshot Ready</DialogTitle>
                <DialogDescription>
                  Your weekly backup completed in 1.4s with 128 tokens indexed.
                </DialogDescription>
              </DialogHeader>
              <DialogBody className="text-sm text-muted-foreground">
                You can share this snapshot link with teammates or download the
                signed JSON manifest for offline archival.
              </DialogBody>
              <DialogFooter>
                <DialogClose asChild>
                  <button
                    type="button"
                    data-wensity-surface="control"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-foreground"
                  >
                    Dismiss
                  </button>
                </DialogClose>
                <DialogClose asChild>
                  <button
                    type="button"
                    onClick={() => setLog("已确认默认弹窗：下载快照清单")}
                    data-wensity-surface="fill"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-(--wensity-control-solid-foreground)"
                  >
                    Download JSON
                  </button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {variant === "confirmation" && (
          <div className="flex flex-col items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={destructive}
                onChange={(e) => setDestructive(e.target.checked)}
                className="accent-foreground"
              />
              危险操作样式（destructive）
            </label>
            <DialogConfirmation
              container={container}
              destructive={destructive}
              icon={
                destructive ? (
                  <IconAlertTriangle stroke={1.75} className="size-5" />
                ) : (
                  <IconCheck stroke={1.75} className="size-5" />
                )
              }
              title={destructive ? "Revoke API Token?" : "Publish Release?"}
              description={
                destructive
                  ? "Existing integrations using this key will immediately stop receiving events."
                  : "This will promote build #418 to all connected edge regions."
              }
              confirmLabel={destructive ? "Revoke Token" : "Publish Now"}
              cancelLabel="Cancel"
              onConfirm={() =>
                setLog(
                  destructive
                    ? "已执行破坏性确认：API Token 已吊销"
                    : "已执行普通确认：Build #418 已发布",
                )
              }
              trigger={
                <button
                  type="button"
                  data-wensity-surface="control"
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-4 text-sm font-medium text-foreground"
                >
                  Open Confirmation
                </button>
              }
            />
          </div>
        )}

        {variant === "form" && (
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                data-wensity-surface="control"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-4 text-sm font-medium text-foreground"
              >
                Open Form Dialog
              </button>
            </DialogTrigger>
            <DialogContent variant="form" container={container}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormOpen(false);
                  setLog(`已创建项目：${projectName} (/${projectSlug})`);
                }}
              >
                <DialogHeader>
                  <DialogTitle>Create project</DialogTitle>
                  <DialogDescription>
                    Configure a new workspace repository and routing slug.
                  </DialogDescription>
                </DialogHeader>
                <DialogBody className="grid gap-3.5">
                  <div className="grid gap-1.5">
                    <label
                      htmlFor="wensity-project-name"
                      className="text-xs font-medium text-foreground"
                    >
                      Project Name
                    </label>
                    <input
                      id="wensity-project-name"
                      data-wensity-surface="field"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="h-9 w-full rounded-(--wensity-radius-control-sm) px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-(--wensity-ring)"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <label
                      htmlFor="wensity-project-slug"
                      className="text-xs font-medium text-foreground"
                    >
                      URL Slug
                    </label>
                    <input
                      id="wensity-project-slug"
                      data-wensity-surface="field"
                      value={projectSlug}
                      onChange={(e) => setProjectSlug(e.target.value)}
                      className="h-9 w-full rounded-(--wensity-radius-control-sm) px-3 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-(--wensity-ring)"
                    />
                  </div>
                </DialogBody>
                <DialogFooter>
                  <DialogClose asChild>
                    <button
                      type="button"
                      data-wensity-surface="control"
                      className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-foreground"
                    >
                      Cancel
                    </button>
                  </DialogClose>
                  <button
                    type="submit"
                    data-wensity-surface="fill"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-(--wensity-control-solid-foreground)"
                  >
                    Create Project
                  </button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        {variant === "fullscreen" && (
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                data-wensity-surface="control"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-4 text-sm font-medium text-foreground"
              >
                Open Fullscreen Dialog
              </button>
            </DialogTrigger>
            <DialogContent variant="fullscreen" container={container}>
              <DialogHeader>
                <DialogTitle>Release Notes Editor</DialogTitle>
                <DialogDescription>
                  Fullscreen layout fills the preview stage with pinned header
                  and footer.
                </DialogDescription>
              </DialogHeader>
              <DialogScrollBody className="grid gap-3">
                <div className="rounded-lg border bg-muted/40 p-4 text-sm">
                  <div className="font-medium text-foreground">
                    v2.4.0 — Token & Motion Polish
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Unified carved headers, grooved footer surfaces, and
                    scale-only exit timing (160ms) across all five Base UI
                    dialog variants.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border p-3">
                    <div className="font-medium text-foreground">Enter</div>
                    <div className="mt-1 font-mono text-muted-foreground">
                      240ms · scale 0.985 → 1
                    </div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <div className="font-medium text-foreground">Exit</div>
                    <div className="mt-1 font-mono text-muted-foreground">
                      160ms · cubic-bezier(0.23,1,0.32,1)
                    </div>
                  </div>
                </div>
              </DialogScrollBody>
              <DialogFooter>
                <DialogClose asChild>
                  <button
                    type="button"
                    data-wensity-surface="control"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-foreground"
                  >
                    Close Editor
                  </button>
                </DialogClose>
                <DialogClose asChild>
                  <button
                    type="button"
                    onClick={() => setLog("已保存全屏发布说明草稿")}
                    data-wensity-surface="fill"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-(--wensity-control-solid-foreground)"
                  >
                    Save Draft
                  </button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {variant === "scrollable" && (
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                data-wensity-surface="control"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-4 text-sm font-medium text-foreground"
              >
                Open Scrollable Dialog
              </button>
            </DialogTrigger>
            <DialogContent variant="scrollable" container={container}>
              <DialogHeader>
                <DialogTitle>Service Agreement</DialogTitle>
                <DialogDescription>
                  Header and footer stay pinned while DialogScrollBody scrolls
                  independently.
                </DialogDescription>
              </DialogHeader>
              <DialogScrollBody className="space-y-4">
                {LONG_SECTIONS.map((s) => (
                  <section key={s.title} className="space-y-1">
                    <h4 className="text-sm font-medium text-foreground">
                      {s.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {s.body}
                    </p>
                  </section>
                ))}
              </DialogScrollBody>
              <DialogFooter>
                <DialogClose asChild>
                  <button
                    type="button"
                    data-wensity-surface="control"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-foreground"
                  >
                    Decline
                  </button>
                </DialogClose>
                <DialogClose asChild>
                  <button
                    type="button"
                    onClick={() => setLog("已同意长滚动协议条款")}
                    data-wensity-surface="fill"
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--wensity-radius-control) px-3.5 text-sm font-medium text-(--wensity-control-solid-foreground)"
                  >
                    Accept Terms
                  </button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        <p className="text-center text-xs text-muted-foreground">{log}</p>
      </div>
    </div>
  );
}
