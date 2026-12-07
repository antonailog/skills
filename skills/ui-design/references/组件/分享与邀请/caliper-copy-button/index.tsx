// 来源：https://caliperui.site/docs/components/copy-button | 许可证：MIT（caliperui.site/license）
// 移植说明：完整保留 Caliper Button / CopyButton 样式与诚实复制逻辑（含 shortenValue 缩略悬浮回执与剪贴板受限手动全选降级）；所有 CSS token、选择器与 keyframes 隔离至 .caliper-copy-button-scope，@radix-ui/react-slot 改用统一包 radix-ui 的 Slot；Demo 新增「正常复制」与「剪贴板被拒降级」模式切换方便直接试用全部状态。

import { useState } from "react";
import { KeyRound, Link2 } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CopyButton } from "./copy-button";
import "./tokens.css";
import "./copy-button.css";

const MODES = [
  { key: "normal", label: "正常复制" },
  { key: "blocked", label: "剪贴板被拒（降级手动选中）" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const SHARE_URL = "https://caliperui.site/share/doc_9xK4mN2pQ7vR8wL1";
const SECRET_KEY = "rv_live_8Kq2mZt7XcP1vW9yL3nB4f2a";

export default function CaliperCopyButtonDemo() {
  const [mode, setMode] = useState<ModeKey>("normal");
  const [lastEvent, setLastEvent] = useState<string>("点击任意按钮触发复制回执");

  const blocked = mode === "blocked";

  return (
    <div className="caliper-copy-button-scope flex w-full max-w-xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="剪贴板模拟模式"
          items={MODES}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setLastEvent(
              next === "blocked"
                ? "已切换模拟受限环境：点击复制将展开错误回执并全选文本"
                : "正常环境：点击复制后图标切换并浮出缩略回执",
            );
          }}
        />
      </div>

      {/* 留足顶部空间给悬浮回执 ticket（尤其是错误降级态）；切模式时重置残留回执 */}
      <div key={mode} className="flex flex-col gap-3 pt-12">
        {/* 分享链接行 */}
        <div className="flex items-center justify-between gap-3 rounded-[20px] border border-(--border) bg-(--surface) px-4 py-3 shadow-(--shadow-resting)">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--muted) text-(--muted-foreground)">
              <Link2 className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-(--muted-foreground)">
                Public share link
              </div>
              <div className="truncate font-mono text-xs text-(--foreground)">
                {SHARE_URL}
              </div>
            </div>
          </div>
          <CopyButton
            value={SHARE_URL}
            label="Copy public share link"
            variant="default"
            size="sm"
            simulateBlocked={blocked}
            onCopy={(ok) =>
              setLastEvent(
                ok
                  ? "已复制分享链接（回执 1.8s 后自动收起）"
                  : "剪贴板被拒：已保持回执并全选文本，按 Esc 或失焦可关闭",
              )
            }
          >
            Copy link
          </CopyButton>
        </div>

        {/* 密钥行（原作 JSDoc 同款示例值） */}
        <div className="flex items-center justify-between gap-3 rounded-[20px] border border-(--border) bg-(--surface) px-4 py-3 shadow-(--shadow-resting)">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--muted) text-(--muted-foreground)">
              <KeyRound className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-(--muted-foreground)">
                Live secret key
              </div>
              <div className="truncate font-mono text-xs text-(--foreground)">
                {SECRET_KEY}
              </div>
            </div>
          </div>
          <CopyButton
            value={SECRET_KEY}
            label="Copy live secret key"
            variant="secondary"
            size="sm"
            simulateBlocked={blocked}
            onCopy={(ok) =>
              setLastEvent(
                ok
                  ? "已复制密钥（中间缩略为 rv_live_8K…4f2a）"
                  : "剪贴板被拒：已全选密钥文本等待手动复制",
              )
            }
          />
        </div>

        {/* 按钮样式与纯图标变体 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-(--border) bg-(--surface) px-4 py-3">
          <span className="text-xs text-(--muted-foreground)">
            样式与纯图标变体
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              value="https://caliperui.site/invite/team-alpha"
              display="caliperui.site/invite/…"
              label="Copy invite link"
              variant="secondary"
              size="sm"
              simulateBlocked={blocked}
            >
              Invite URL
            </CopyButton>
            <CopyButton
              value="npm i caliper-ui"
              label="Copy install command"
              variant="ghost"
              size="sm"
              simulateBlocked={blocked}
            />
            <CopyButton
              value={SHARE_URL}
              label="Copy share link icon only"
              iconOnly
              variant="secondary"
              size="sm"
              simulateBlocked={blocked}
            />
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">{lastEvent}</p>
    </div>
  );
}
