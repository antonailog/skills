// 来源：https://sureui.com/docs/components/confirm-popover（aidankmcalister/sureui）| 许可证：MIT
// 移植说明：完整保留 confirmation 状态机、ConfirmButton（含 Web Animations API 进度填充与外围待定光环 Ring）及 ConfirmPopover；底层使用 Base UI Popover 并传入 container + collisionBoundary 将气泡关在预览卡片内，演示点击异步锁定、长按蓄力、二次点击与失败重试。

import { useState } from "react";
import { KeyRound, RotateCcw, Trash2, Webhook } from "lucide-react";
import { Button } from "@/ui/button";
import { ConfirmPopover } from "./confirm-popover";

type ItemKey = "token" | "webhook" | "cache";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function SureuiConfirmPopoverDemo() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [done, setDone] = useState<Record<ItemKey, boolean>>({
    token: false,
    webhook: false,
    cache: false,
  });
  const [failOnce, setFailOnce] = useState(true);
  const [log, setLog] = useState<string>("点击右侧按钮体验不同摩擦强度的原地确认气泡");

  const resetAll = () => {
    setDone({ token: false, webhook: false, cache: false });
    setFailOnce(true);
    setLog("已重置演示状态");
  };

  return (
    <div
      ref={setContainer}
      className="relative flex min-h-[340px] w-full flex-col justify-between gap-4 overflow-hidden rounded-xl border border-border bg-background p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            API Tokens & Endpoints
          </h3>
          <p className="text-xs text-muted-foreground">
            轻量原地二次确认：不遮罩全屏，异步提交期间自动防误关
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={resetAll}
          className="text-muted-foreground"
        >
          <RotateCcw className="size-3" />
          重置
        </Button>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border">
        {/* 1. Standard click + async lock with perimeter Ring */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <KeyRound className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                prod_sk_94f2…8c1a
              </p>
              <p className="truncate text-xs text-muted-foreground">
                点击确认 · 异步 1.2s 期间锁定防误关
              </p>
            </div>
          </div>
          {done.token ? (
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              已吊销
            </span>
          ) : (
            <ConfirmPopover
              container={container}
              align="end"
              title="Revoke API token?"
              description="Requests using this key will fail immediately."
              confirmLabel="Revoke"
              variant="destructive"
              onConfirm={async () => {
                setLog("正在吊销 API token（锁定气泡关闭）…");
                await delay(1200);
                setDone((d) => ({ ...d, token: true }));
                setLog("已吊销 prod_sk_94f2…8c1a");
              }}
              onCancel={() => setLog("已取消吊销 token")}
            >
              <Button type="button" variant="outline" size="sm">
                Revoke
              </Button>
            </ConfirmPopover>
          )}
        </div>

        {/* 2. Hold to confirm */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Webhook className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                billing.invoice.paid
              </p>
              <p className="truncate text-xs text-muted-foreground">
                长按蓄力 1.2s 确认 · 中途松手回退
              </p>
            </div>
          </div>
          {done.webhook ? (
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              已删除
            </span>
          ) : (
            <ConfirmPopover
              container={container}
              align="end"
              gesture="hold"
              duration={1200}
              description="Delete this webhook endpoint? Delivery logs will be cleared."
              confirmLabel="Hold to delete"
              variant="destructive"
              onConfirm={async () => {
                setLog("长按蓄力完成，正在删除 webhook…");
                await delay(900);
                setDone((d) => ({ ...d, webhook: true }));
                setLog("已删除 billing.invoice.paid");
              }}
              onCancel={() => setLog("松手取消了长按确认")}
            >
              <Button type="button" variant="destructive" size="sm">
                <Trash2 className="size-3.5" />
                Delete
              </Button>
            </ConfirmPopover>
          )}
        </div>

        {/* 3. Click-again + async error retry */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <RotateCcw className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                Edge cache · eu-west-1
              </p>
              <p className="truncate text-xs text-muted-foreground">
                二次点击 + 首次模拟失败重试
              </p>
            </div>
          </div>
          {done.cache ? (
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              已清空
            </span>
          ) : (
            <ConfirmPopover
              container={container}
              align="end"
              side="top"
              gesture="click-again"
              title="Purge edge cache?"
              description="Origin traffic will spike briefly while nodes warm up."
              confirmLabel="Purge now"
              errorLabel="Retry purge"
              pendingIndicator="spinner"
              pendingLabel="Purging…"
              onConfirm={async () => {
                setLog("正在清空边缘缓存…");
                await delay(800);
                if (failOnce) {
                  setFailOnce(false);
                  throw new Error("Simulated timeout");
                }
                setDone((d) => ({ ...d, cache: true }));
                setLog("已清空 eu-west-1 缓存");
              }}
              onConfirmError={() =>
                setLog("首次请求模拟失败，气泡保持打开并切换为 Retry purge")
              }
              onCancel={() => setLog("已取消清空缓存")}
            >
              <Button type="button" variant="outline" size="sm">
                Purge
              </Button>
            </ConfirmPopover>
          )}
        </div>
      </div>

      <p className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        状态：{log}
      </p>
    </div>
  );
}
