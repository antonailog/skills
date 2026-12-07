// 来源：https://eased.dev/components/tooltip（easedui/ui）| 许可证：MIT
// 移植说明：完整保留 Base UI TooltipProvider 400ms 延迟分组接力（首显 400ms、同组横向扫过零延迟零动画 data-instant 切换）、方向贴合入场（3px 弹簧位移动效）及 Eased Kbd 快捷键键帽（禁用全局键盘监听）；通过 container 与 collisionBoundary 限制气泡在预览卡片内；增加「四方向入场」变体便于直观对比方向动效。

import { useState, type ReactNode } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { Toolbar } from "@base-ui/react/toolbar";
import { VariantTabs } from "@/lib/variant-tabs";
import { Tooltip, TooltipProvider } from "./tooltip";

const VARIANTS = [
  { key: "toolbar", label: "编辑器工具栏（延迟分组）" },
  { key: "sides", label: "四方向入场与延迟对比" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

type Tool = {
  id: string;
  label: string;
  keys: string[];
  icon: ReactNode;
  toggle?: boolean;
  pressed?: boolean;
};

const MARKS: Tool[] = [
  { id: "bold", label: "Bold", keys: ["⌘", "B"], icon: <BoldIcon />, toggle: true, pressed: true },
  { id: "italic", label: "Italic", keys: ["⌘", "I"], icon: <ItalicIcon />, toggle: true },
  { id: "strike", label: "Strikethrough", keys: ["⇧", "⌘", "X"], icon: <StrikeIcon />, toggle: true },
  { id: "code", label: "Inline code", keys: ["⌘", "E"], icon: <CodeIcon />, toggle: true },
];

const BLOCKS: Tool[] = [
  { id: "link", label: "Add link", keys: ["⌘", "K"], icon: <LinkIcon /> },
  { id: "list", label: "Bulleted list", keys: ["⇧", "⌘", "8"], icon: <ListIcon />, toggle: true },
];

function ToolbarDemo({ container }: { container: HTMLDivElement | null }) {
  const [pressedMap, setPressedMap] = useState<Record<string, boolean>>({
    bold: true,
  });
  const [lastAction, setLastAction] = useState<string>("Hover a button, then sweep across the bar");

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-(--etg-line) bg-(--etg-bg) text-(--etg-text) shadow-xs">
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-(--etg-line-subtle) px-4">
        <span className="text-[14px] font-medium text-(--etg-text)">
          Release notes
        </span>
        <span className="text-[12px] text-(--etg-text-muted)">Draft</span>
      </header>

      <TooltipProvider container={container} delay={400} closeDelay={0} timeout={400}>
        <Toolbar.Root
          aria-label="Formatting"
          className="flex h-12 shrink-0 items-center gap-0.5 border-b border-(--etg-line-subtle) px-2"
        >
          {MARKS.map((t) => (
            <ToolItem
              key={t.id}
              tool={t}
              pressed={!!pressedMap[t.id]}
              onToggle={(next) => {
                setPressedMap((m) => ({ ...m, [t.id]: next }));
                setLastAction(`${t.label}: ${next ? "On" : "Off"}`);
              }}
              onClick={() => setLastAction(`Triggered: ${t.label}`)}
            />
          ))}
          <Toolbar.Separator className="mx-1.5 h-4 w-px shrink-0 bg-(--etg-line)" />
          {BLOCKS.map((t) => (
            <ToolItem
              key={t.id}
              tool={t}
              pressed={!!pressedMap[t.id]}
              onToggle={(next) => {
                setPressedMap((m) => ({ ...m, [t.id]: next }));
                setLastAction(`${t.label}: ${next ? "On" : "Off"}`);
              }}
              onClick={() => setLastAction(`Triggered: ${t.label}`)}
            />
          ))}
          <div className="flex-1" />
          <ToolItem
            tool={{ id: "undo", label: "Undo", keys: ["⌘", "Z"], icon: <UndoIcon /> }}
            pressed={false}
            onToggle={() => {}}
            onClick={() => {
              setPressedMap({ bold: true });
              setLastAction("Reverted formatting");
            }}
          />
        </Toolbar.Root>
      </TooltipProvider>

      <article className="flex flex-col gap-3 px-4 py-5">
        <h3 className="text-[15px] font-medium text-balance text-(--etg-text)">
          Eased 2.4: background sync
        </h3>
        <p className="text-[14px] leading-relaxed text-pretty text-(--etg-text-secondary)">
          Offline edits now sync in the background. When two people change the
          same block, the{" "}
          <span
            className={[
              pressedMap.bold ? "font-semibold text-(--etg-text)" : "",
              pressedMap.italic ? "italic" : "",
              pressedMap.strike ? "line-through" : "",
              pressedMap.code
                ? "rounded bg-(--etg-surface-hover) px-1 py-0.5 font-mono text-[12px]"
                : "",
            ].join(" ")}
          >
            newest edit wins
          </span>{" "}
          and the other is kept in history instead of asking you to choose.
        </p>
        <ul className="flex flex-col gap-1.5 text-[13px] text-(--etg-text-secondary)">
          {[
            "Sync status lives in the title bar",
            "Conflicts open in a side-by-side diff",
            "Large files upload in parallel",
          ].map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden className="flex h-[1lh] shrink-0 items-center">
                <span className="size-1 rounded-full bg-(--etg-text-muted)" />
              </span>
              <span className="min-w-0">{line}</span>
            </li>
          ))}
        </ul>
        <p className="pt-1 text-[11px] text-(--etg-text-muted)">
          {lastAction}
        </p>
      </article>
    </div>
  );
}

function ToolItem({
  tool,
  pressed,
  onToggle,
  onClick,
}: {
  tool: Tool;
  pressed: boolean;
  onToggle: (next: boolean) => void;
  onClick: () => void;
}) {
  const button = (
    <button
      type="button"
      onClick={!tool.toggle ? onClick : undefined}
      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-(--etg-radius-control-sm) text-(--etg-text-secondary) transition-colors duration-150 hover:bg-(--etg-surface-hover) hover:text-(--etg-text) data-pressed:bg-(--etg-surface-active) data-pressed:text-(--etg-text)"
    />
  );

  return (
    <Tooltip content={tool.label} shortcut={tool.keys} side="bottom">
      <Toolbar.Button
        aria-label={tool.label}
        render={
          tool.toggle ? (
            <Toggle
              pressed={pressed}
              onPressedChange={onToggle}
              render={button}
            />
          ) : (
            button
          )
        }
      >
        {tool.icon}
      </Toolbar.Button>
    </Tooltip>
  );
}

function SidesDemo({ container }: { container: HTMLDivElement | null }) {
  return (
    <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-6 rounded-2xl border border-(--etg-line) bg-(--etg-bg) p-6 text-(--etg-text) shadow-xs">
      <TooltipProvider container={container} delay={120} timeout={400}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              { side: "top", label: "Top", shortcut: ["↑"] },
              { side: "right", label: "Right", shortcut: ["→"] },
              { side: "bottom", label: "Bottom", shortcut: ["↓"] },
              { side: "left", label: "Left", shortcut: ["←"] },
            ] as const
          ).map((item) => (
            <Tooltip
              key={item.side}
              side={item.side}
              content={`Opens on ${item.side}`}
              shortcut={[...item.shortcut]}
            >
              <button
                type="button"
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-(--etg-radius-control-sm) border border-(--etg-line) bg-(--etg-surface-raised) px-3.5 text-[13px] font-medium text-(--etg-text) transition-colors duration-150 hover:bg-(--etg-surface-hover)"
              >
                {item.label}
              </button>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      <p className="max-w-sm text-center text-[12px] text-(--etg-text-muted)">
        每个提示从触发器方向偏移 3px 弹性生长；在 400ms 冷却窗口内扫过相邻按钮直接零延迟切换。
      </p>
    </div>
  );
}

export default function EasedTooltipGroupDemo() {
  const [variant, setVariant] = useState<VariantKey>("toolbar");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setContainer} className="etg-root relative flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      {variant === "toolbar" ? (
        <ToolbarDemo container={container} />
      ) : (
        <SidesDemo container={container} />
      )}
    </div>
  );
}

/* ---------- Icons: 16px, 1.5px stroke ---------- */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function BoldIcon() {
  return (
    <Icon>
      <path d="M4.75 3h4a2.5 2.5 0 0 1 0 5h-4zM4.75 8h4.75a2.5 2.5 0 0 1 0 5H4.75z" />
    </Icon>
  );
}

function ItalicIcon() {
  return (
    <Icon>
      <path d="M10 3h-3.5M9.5 13H6M9.75 3l-3.5 10" />
    </Icon>
  );
}

function StrikeIcon() {
  return (
    <Icon>
      <path d="M2.75 8h10.5M11 4.6C10.5 3.6 9.4 3 8 3 6.3 3 5 3.9 5 5.2c0 .9.5 1.5 1.3 1.9M5 11.4c.5 1 1.6 1.6 3 1.6 1.7 0 3-.9 3-2.3 0-.4-.1-.7-.3-1" />
    </Icon>
  );
}

function CodeIcon() {
  return (
    <Icon>
      <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" />
    </Icon>
  );
}

function LinkIcon() {
  return (
    <Icon>
      <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.5.5M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.5-.5" />
    </Icon>
  );
}

function ListIcon() {
  return (
    <Icon>
      <path d="M6.5 4.5h7M6.5 8h7M6.5 11.5h7" />
      <circle cx="3" cy="4.5" r=".6" fill="currentColor" />
      <circle cx="3" cy="8" r=".6" fill="currentColor" />
      <circle cx="3" cy="11.5" r=".6" fill="currentColor" />
    </Icon>
  );
}

function UndoIcon() {
  return (
    <Icon>
      <path d="M5 3.5 2.5 6 5 8.5" />
      <path d="M2.5 6h6.75a3.75 3.75 0 0 1 0 7.5H7" />
    </Icon>
  );
}
