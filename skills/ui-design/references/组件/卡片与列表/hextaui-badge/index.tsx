// 来源：https://hextaui.com/docs/badge （preetsuthar17/HextaUI 开源免费仓库，MIT；按约定保留 hextaui- 前缀）
// 移植：完整保留 Base UI Badge、BadgeDot（静置/呼吸）、BadgeClose（Web Animations 宽度收拢退场与 Backspace/Delete 快捷键）与 BadgeCount（NumberFlow 滚动数字）；将 HextaUI theme tokens（success/info/warning/hairline/focus-ring/ease-out-quint）限定在 .hextaui-badge-scope 内。
import * as React from "react";
import { IconInbox } from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  Badge,
  BadgeClose,
  BadgeCount,
  BadgeDot,
  type BadgeAppearance,
  type BadgeVariant,
} from "./badge";
import "./hextaui-badge.css";

const VARIANTS = [
  { key: "status", label: "语义与状态点" },
  { key: "removable", label: "可删滑闭标签" },
  { key: "counts", label: "数字滚动计数" },
] as const;

type TabKey = (typeof VARIANTS)[number]["key"];

const SEMANTIC_ITEMS: { variant: BadgeVariant; label: string; pulse?: boolean }[] = [
  { variant: "default", label: "Draft" },
  { variant: "success", label: "Operational", pulse: true },
  { variant: "info", label: "Syncing", pulse: true },
  { variant: "warning", label: "Degraded" },
  { variant: "destructive", label: "Incident", pulse: true },
];

const APPEARANCES: { key: BadgeAppearance; label: string }[] = [
  { key: "outline", label: "Outline" },
  { key: "muted", label: "Muted" },
  { key: "solid", label: "Solid" },
];

const INITIAL_TAGS = [
  "design",
  "engineering",
  "research",
  "marketing",
  "customer-success",
  "ops",
];

function StatusShowcase() {
  return (
    <div className="flex w-full flex-col gap-4">
      {APPEARANCES.map((app) => (
        <div key={app.key} className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {app.label}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {SEMANTIC_ITEMS.map((item) => (
              <Badge
                key={`${app.key}-${item.variant}`}
                appearance={app.key}
                variant={item.variant}
                shape={app.key === "muted" ? "pill" : "default"}
              >
                <BadgeDot pulse={item.pulse} />
                {item.label}
              </Badge>
            ))}
          </div>
        </div>
      ))}

      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Sizes &amp; Pill
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Badge size="sm" variant="info">
            <BadgeDot />
            Small
          </Badge>
          <Badge size="default" variant="success">
            <BadgeDot pulse />
            Default
          </Badge>
          <Badge size="lg" variant="warning" shape="pill">
            <BadgeDot />
            Large pill
          </Badge>
        </div>
      </div>
    </div>
  );
}

function RemovableShowcase() {
  const [tags, setTags] = React.useState(INITIAL_TAGS);
  const [next, setNext] = React.useState(1);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-lg border border-dashed border-border p-3">
        {tags.length === 0 ? (
          <span className="text-xs text-muted-foreground">
            All badges removed — click Add tag or Reset
          </span>
        ) : (
          tags.map((tag) => (
            <Badge
              key={tag}
              onOpenChangeComplete={(open) => {
                if (!open) {
                  setTags((current) => current.filter((item) => item !== tag));
                }
              }}
            >
              {tag}
              <BadgeClose />
            </Badge>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setTags((current) => [...current, `tag-${next}`]);
            setNext((value) => value + 1);
          }}
        >
          Add tag
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setTags(INITIAL_TAGS);
            setNext(1);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

function CountsShowcase() {
  const [count, setCount] = React.useState(9);

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Badge appearance="solid" variant="destructive">
          <BadgeCount value={count} />
        </Badge>
        <Badge>
          <BadgeCount value={count} max={999} />
          unread
        </Badge>
        <Button variant="outline">
          <IconInbox />
          Inbox
          <Badge size="sm">
            <BadgeCount value={count} />
          </Badge>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCount((value) => value + 1)}
        >
          +1
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCount((value) => Math.max(0, value - 1))}
        >
          −1
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCount((value) => value + 10)}
        >
          +10
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCount(Math.floor(Math.random() * 1200))}
        >
          Random
        </Button>
      </div>
    </div>
  );
}

export default function Demo() {
  const [tab, setTab] = React.useState<TabKey>("status");

  return (
    <div className="hextaui-badge-scope mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={tab} onChange={setTab} />
      <div className="flex w-full items-center justify-center rounded-xl border border-border bg-card p-5 shadow-xs">
        {tab === "status" && <StatusShowcase />}
        {tab === "removable" && <RemovableShowcase />}
        {tab === "counts" && <CountsShowcase />}
      </div>
    </div>
  );
}
