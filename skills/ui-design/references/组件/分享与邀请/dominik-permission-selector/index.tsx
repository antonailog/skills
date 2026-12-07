// 来源：https://dominikkoch.dev/ui/permission-selector | 许可证：MIT（mezotv/portfolio）
// 移植说明：完整保留原作 PermissionSelector / PermissionRow / PermissionOption 源码与弹簧共享布局动效，Demo 提供「分级权限（Stripe 风格）」与「三态开关（Discord 风格）」两套组合，覆盖 neutral / success / warning / danger 四色语义与禁用态。

import { useState } from "react";
import { Check, Minus, RotateCcw, X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  PermissionOption,
  PermissionRow,
  PermissionSelector,
} from "./permission-selector";

const VARIANTS = [
  { key: "levels", label: "分级权限 (Stripe 风格)" },
  { key: "tristate", label: "三态开关 (Discord 风格)" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const INITIAL_LEVELS = {
  documents: "write",
  sharing: "limited",
  apiKeys: "read",
  billing: "none",
};

const INITIAL_TRISTATE = {
  invite: "allow",
  visibility: "neutral",
  exportData: "deny",
  deleteSpace: "deny",
};

export default function DominikPermissionSelectorDemo() {
  const [variant, setVariant] = useState<VariantKey>("levels");
  const [levels, setLevels] = useState(INITIAL_LEVELS);
  const [tristate, setTristate] = useState(INITIAL_TRISTATE);

  const resetCurrent = () => {
    if (variant === "levels") {
      setLevels(INITIAL_LEVELS);
    } else {
      setTristate(INITIAL_TRISTATE);
    }
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="权限选择器形态"
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
        />
        <button
          type="button"
          onClick={resetCurrent}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          重置
        </button>
      </div>

      {variant === "levels" ? (
        <PermissionSelector label="Workspace access levels">
          <PermissionRow
            label="Documents"
            description="View, comment, or edit shared pages"
            value={levels.documents}
            onValueChange={(v) => setLevels((s) => ({ ...s, documents: v }))}
          >
            <PermissionOption value="none" tone="neutral">
              None
            </PermissionOption>
            <PermissionOption value="read" tone="warning">
              Read
            </PermissionOption>
            <PermissionOption value="write" tone="success">
              Write
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="Public sharing"
            description="Publish links and invite external guests"
            value={levels.sharing}
            onValueChange={(v) => setLevels((s) => ({ ...s, sharing: v }))}
          >
            <PermissionOption value="blocked" tone="danger">
              Blocked
            </PermissionOption>
            <PermissionOption value="limited" tone="warning">
              Limited
            </PermissionOption>
            <PermissionOption value="allowed" tone="success">
              Allowed
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="API Keys"
            description="Manage workspace tokens and webhooks"
            value={levels.apiKeys}
            onValueChange={(v) => setLevels((s) => ({ ...s, apiKeys: v }))}
          >
            <PermissionOption value="none" tone="neutral">
              None
            </PermissionOption>
            <PermissionOption value="read" tone="neutral">
              Read
            </PermissionOption>
            <PermissionOption value="write" tone="success">
              Write
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="Billing"
            description="Locked by organization owner"
            value={levels.billing}
            disabled
          >
            <PermissionOption value="none" tone="neutral">
              None
            </PermissionOption>
            <PermissionOption value="read" tone="warning">
              Read
            </PermissionOption>
            <PermissionOption value="write" tone="success">
              Write
            </PermissionOption>
          </PermissionRow>
        </PermissionSelector>
      ) : (
        <PermissionSelector label="Role overrides">
          <PermissionRow
            label="Invite members"
            description="Send workspace invitations by email"
            value={tristate.invite}
            onValueChange={(v) => setTristate((s) => ({ ...s, invite: v }))}
          >
            <PermissionOption
              value="deny"
              tone="danger"
              aria-label="Deny invite members"
              className="px-2"
            >
              <X />
            </PermissionOption>
            <PermissionOption
              value="neutral"
              tone="neutral"
              aria-label="Inherit invite members"
              className="px-2"
            >
              <Minus />
            </PermissionOption>
            <PermissionOption
              value="allow"
              tone="success"
              aria-label="Allow invite members"
              className="px-2"
            >
              <Check />
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="Change link visibility"
            description="Switch links between private and public"
            value={tristate.visibility}
            onValueChange={(v) => setTristate((s) => ({ ...s, visibility: v }))}
          >
            <PermissionOption
              value="deny"
              tone="danger"
              aria-label="Deny link visibility"
              className="px-2"
            >
              <X />
            </PermissionOption>
            <PermissionOption
              value="neutral"
              tone="neutral"
              aria-label="Inherit link visibility"
              className="px-2"
            >
              <Minus />
            </PermissionOption>
            <PermissionOption
              value="allow"
              tone="success"
              aria-label="Allow link visibility"
              className="px-2"
            >
              <Check />
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="Export workspace data"
            description="Download full archives and audit logs"
            value={tristate.exportData}
            onValueChange={(v) => setTristate((s) => ({ ...s, exportData: v }))}
          >
            <PermissionOption
              value="deny"
              tone="danger"
              aria-label="Deny export data"
              className="px-2"
            >
              <X />
            </PermissionOption>
            <PermissionOption
              value="neutral"
              tone="neutral"
              aria-label="Inherit export data"
              className="px-2"
            >
              <Minus />
            </PermissionOption>
            <PermissionOption
              value="allow"
              tone="success"
              aria-label="Allow export data"
              className="px-2"
            >
              <Check />
            </PermissionOption>
          </PermissionRow>

          <PermissionRow
            label="Delete shared spaces"
            description="Locked by organization policy"
            value={tristate.deleteSpace}
            disabled
          >
            <PermissionOption
              value="deny"
              tone="danger"
              aria-label="Deny delete spaces"
              className="px-2"
            >
              <X />
            </PermissionOption>
            <PermissionOption
              value="neutral"
              tone="neutral"
              aria-label="Inherit delete spaces"
              className="px-2"
            >
              <Minus />
            </PermissionOption>
            <PermissionOption
              value="allow"
              tone="success"
              aria-label="Allow delete spaces"
              className="px-2"
            >
              <Check />
            </PermissionOption>
          </PermissionRow>
        </PermissionSelector>
      )}
    </div>
  );
}
