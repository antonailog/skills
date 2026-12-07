// 来源：https://sureui.com/docs/components/confirm-dialog | 许可证：MIT（aidankmcalister/sureui 仓库 LICENSE）
// 移植说明：完整保留 SureUI 的 confirmation 状态机、ConfirmButton（长按蓄力进度条、SVG Ring 异步动画）、TypeToConfirm（口令输入与勾选知情）、ConfirmDialog 与 useConfirm；底层 AlertDialog 通过 Context Portal 进预览卡片并以 absolute 定位关在框内。

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { AlertDialogContainerProvider } from "./alert-dialog";
import { ConfirmDialog, useConfirm } from "./confirm-dialog";

const VARIANTS = [
  { key: "type", label: "口令 + 替代操作" },
  { key: "hold", label: "长按蓄力" },
  { key: "click-again", label: "二次点击 + 冷静期" },
  { key: "hook", label: "异步报错重试" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function SureUIConfirmDialogDemo() {
  const [variant, setVariant] = useState<Variant>("type");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [simulateError, setSimulateError] = useState(true);
  const [log, setLog] = useState("点击下方危险操作按钮体验高危确认摩擦机制");

  const { confirm, dialog } = useConfirm();

  const triggerImperative = async () => {
    const ok = await confirm({
      title: "Revoke production webhook?",
      description:
        "Billing webhooks will stop immediately. While the request runs, Cancel and Esc are locked.",
      confirmLabel: "Revoke webhook",
      errorLabel: "Failed — retry",
      variant: "destructive",
      onConfirm: async () => {
        await sleep(1200);
        if (simulateError) {
          throw new Error("503 Service Unavailable");
        }
      },
      onConfirmError: () => {
        setLog("接口返回 503：弹层保持打开，按钮切换为「Failed — retry」可重试");
      },
    });
    if (ok) {
      setLog("useConfirm() 返回 true：Webhook 已成功吊销");
    } else {
      setLog("useConfirm() 返回 false：用户取消了操作");
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setLog(
            next === "type"
              ? "输入 prod-cluster-01 并勾选知情项后才能删除，或选更安全的归档"
              : next === "hold"
                ? "按住按钮 1.2s 蓄力进度条满触发异步提交（期间锁定防误关）"
                : next === "click-again"
                  ? "打开后有 3 秒冷静期倒计时，结束后需连续点击两次确认"
                  : "命令式 useConfirm()：可勾选模拟报错体验重试，取消勾选则成功关闭",
          );
        }}
      />

      <div
        ref={setContainer}
        className="relative flex h-[470px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-background p-6"
      >
        <AlertDialogContainerProvider container={container}>
          {variant === "type" && (
            <ConfirmDialog
              title="Delete production cluster?"
              description="This permanently destroys all replicas, volumes, and snapshots."
              phrase="prod-cluster-01"
              acknowledgements={[
                "I understand backups cannot be recovered after deletion",
              ]}
              consequences={
                <div className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs text-destructive">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    3 active replicas and 142 GB of persistent storage will be
                    wiped immediately.
                  </span>
                </div>
              }
              confirmLabel="Delete cluster"
              variant="destructive"
              alternative={{
                label: "Archive cluster instead (safer)",
                onSelect: async () => {
                  await sleep(900);
                  setLog("已选择更安全的替代方案：集群已归档（只读保留）");
                },
              }}
              onConfirm={async () => {
                await sleep(1400);
                setLog("异步删除完成：prod-cluster-01 已永久销毁");
              }}
              onCancel={() => setLog("已取消删除集群")}
            >
              <Button variant="destructive">Delete cluster</Button>
            </ConfirmDialog>
          )}

          {variant === "hold" && (
            <ConfirmDialog
              title="Purge CDN edge cache?"
              description="Press and hold the button for 1.2s to trigger a global purge across 42 PoPs."
              gesture="hold"
              duration={1200}
              confirmLabel="Hold to purge"
              variant="destructive"
              onConfirm={async () => {
                await sleep(1400);
                setLog("长按确认 + 异步完成：全球 CDN 缓存已清空");
              }}
              onCancel={() => setLog("松手过早或已取消清空缓存")}
            >
              <Button variant="destructive">Purge all cache</Button>
            </ConfirmDialog>
          )}

          {variant === "click-again" && (
            <ConfirmDialog
              title="Rotate root signing key?"
              description="Existing sessions will be invalidated after a 3-second cooldown."
              gesture="click-again"
              wait={3000}
              confirmLabel="Click again to rotate"
              variant="destructive"
              choices={[
                {
                  name: "notify",
                  label: "Email security admins after rotation",
                  defaultChecked: true,
                },
              ]}
              onConfirm={async (choices) => {
                await sleep(1200);
                setLog(
                  `已轮换根密钥（通知管理员：${choices.notify ? "是" : "否"}）`,
                );
              }}
              onCancel={() => setLog("已取消密钥轮换")}
            >
              <Button variant="outline">Rotate signing key</Button>
            </ConfirmDialog>
          )}

          {variant === "hook" && (
            <div className="flex flex-col items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={simulateError}
                  onChange={(e) => setSimulateError(e.target.checked)}
                  className="accent-foreground"
                />
                模拟异步接口失败（触发 errorLabel 重试态）
              </label>
              <Button variant="destructive" onClick={triggerImperative}>
                Revoke webhook (useConfirm)
              </Button>
              {dialog}
            </div>
          )}
        </AlertDialogContainerProvider>

        <p className="max-w-md text-center text-xs text-muted-foreground">
          {log}
        </p>
      </div>
    </div>
  );
}
