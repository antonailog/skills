// 来源：https://eased.dev/components/command-palette （registry command-palette-demo.json + 依赖条目），许可证 MIT
// 移植改动：沿用原作演示（Issues 列表 + 右上角 Search… 触发按钮 + 底部「Ran:」栏），外框 420px 改为 520px 高、宽度占满卡片；
//   底栏文字改成「执行了」；面板默认打开且首次不抢焦点；⌘K 只在焦点位于框内时生效（原作挂 window，并用 IntersectionObserver 判断在不在屏幕上）；
//   Avatar 只用到无图时的首字母，用普通 span 还原（原作基于 @base-ui Avatar）；Eased 主题类改写见 command-palette.tsx 顶部说明。
import { useMemo, useRef, useState, type ReactNode } from "react";
import { CommandPalette, CommandPaletteTrigger, type CommandGroup } from "./command-palette";
import { TextSwap } from "./text-swap";
import "./eased.css";

type Theme = "Light" | "Dark" | "System";

const ISSUES = [
  { id: "NW-482", title: "Offline edits lost after sign-out", status: "In progress" },
  { id: "NW-479", title: "Billing page flashes on first load", status: "In review" },
  { id: "NW-475", title: "Export CSV ignores the date filter", status: "Todo" },
  { id: "NW-471", title: "Invite email lands in spam for Outlook", status: "Todo" },
  { id: "NW-466", title: "Keyboard focus lost after closing a sheet", status: "Done" },
  { id: "NW-463", title: "Dark mode chart labels fail contrast", status: "Done" },
  { id: "NW-458", title: "Slow search on workspaces over 10k issues", status: "Done" },
];

const TEAM = [
  { name: "Mara Lindqvist", team: "Design" },
  { name: "Devon Okafor", team: "Platform" },
  { name: "Priya Raman", team: "Billing" },
  { name: "Tomás Herrera", team: "Mobile" },
];

export default function Demo() {
  const [ran, setRan] = useState<{ label: string; n: number } | null>(null);
  const [theme, setTheme] = useState<Theme>("System");
  const [open, setOpen] = useState(true);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  // 默认打开那一次不把焦点移进面板（候选页挂着几十个 Demo，不能抢焦点）
  const focusOnOpen = useRef(false);

  const groups = useMemo<CommandGroup[]>(() => {
    const run = (label: string) => () => setRan((r) => ({ label, n: (r?.n ?? 0) + 1 }));
    const pickTheme = (t: Theme) => () => {
      setTheme(t);
      run(`${t} theme`)();
    };
    return [
      {
        label: "Suggestions",
        items: [
          { id: "create", label: "Create issue", icon: <PlusIcon />, shortcut: ["C"], keywords: ["new", "bug", "task"], onSelect: run("Create issue") },
          { id: "docs", label: "Search docs", icon: <BookIcon />, description: "Help", keywords: ["help", "guide"], onSelect: run("Search docs") },
        ],
      },
      {
        label: "Navigation",
        items: [
          { id: "inbox", label: "Go to Inbox", icon: <InboxIcon />, shortcut: ["G", "I"], onSelect: run("Go to Inbox") },
          { id: "projects", label: "Go to Projects", icon: <FolderIcon />, shortcut: ["G", "P"], onSelect: run("Go to Projects") },
          { id: "settings", label: "Settings", icon: <GearIcon />, keywords: ["preferences", "account"], onSelect: run("Settings") },
        ],
      },
      {
        label: "Theme",
        items: (["Light", "Dark", "System"] as const).map((t) => ({
          id: `theme-${t}`,
          label: `${t} theme`,
          icon: t === "Light" ? <SunIcon /> : t === "Dark" ? <MoonIcon /> : <MonitorIcon />,
          description: theme === t ? "Current" : undefined,
          keywords: ["appearance", "mode"],
          onSelect: pickTheme(t),
        })),
      },
      {
        label: "Team",
        items: TEAM.map((p) => ({
          id: p.name,
          label: p.name,
          icon: <Avatar name={p.name} />,
          description: p.team,
          keywords: ["assign", "people"],
          onSelect: run(`Open ${p.name}`),
        })),
      },
    ];
  }, [theme]);

  return (
    <div className="eased-cp">
      <DemoFrame
        frameRef={setFrame}
        title={
          <>
            <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-(--eased-radius-control-xs) bg-(--eased-brand) text-[0.6875rem]/[1.35] tracking-[0.005em] font-medium text-(--eased-text-on-brand)">
              N
            </span>
            <p className="truncate">Issues</p>
          </>
        }
        actions={
          <CommandPalette
            open={open}
            onOpenChange={(next) => {
              if (next) focusOnOpen.current = true;
              setOpen(next);
            }}
            container={frame}
            initialFocus={() => focusOnOpen.current}
            groups={groups}
            emptyText={(q) => `No commands match “${q}”`}
          >
            <CommandPaletteTrigger className="w-44 @max-sm:w-32" />
          </CommandPalette>
        }
      >
        <ul className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] content-start gap-x-3 overflow-hidden px-(--pad) py-2" aria-label="Issues">
          {ISSUES.map((issue) => (
            <li key={issue.id} className="col-span-full grid h-10 grid-cols-subgrid items-center border-b border-(--eased-line-subtle) text-[0.8125rem]/[1.4] tracking-[-0.003em] last:border-b-0">
              <span className="font-mono text-[0.75rem]/[1.35] text-(--eased-text-muted) tabular-nums slashed-zero">{issue.id}</span>
              <span className="truncate text-(--eased-text)">{issue.title}</span>
              <Status>{issue.status}</Status>
            </li>
          ))}
        </ul>
        <div className="flex h-11 shrink-0 items-center gap-1.5 border-t border-(--eased-line-subtle) px-(--pad) text-[0.8125rem]/[1.4] tracking-[-0.003em]">
          <span className="text-(--eased-text-muted)">执行了</span>
          <span aria-live="polite" className="min-w-0 truncate text-(--eased-text)">
            <TextSwap swapKey={ran?.n ?? 0}>{ran?.label ?? "还没有"}</TextSwap>
          </span>
        </div>
      </DemoFrame>
    </div>
  );
}

/** Eased 的标准演示外框（lib/demo-frame.tsx），高度改 520、宽度占满，根节点可聚焦以便框内 ⌘K 生效 */
function DemoFrame({
  title,
  actions,
  frameRef,
  children,
}: {
  title: ReactNode;
  actions: ReactNode;
  frameRef: (el: HTMLDivElement | null) => void;
  children: ReactNode;
}) {
  return (
    <div
      ref={frameRef}
      tabIndex={-1}
      className="@container relative flex h-[520px] w-full min-w-0 flex-col overflow-hidden rounded-(--eased-radius-panel) border border-(--eased-line-subtle) bg-(--eased-surface) text-[0.875rem]/[1.45] tracking-[-0.006em] text-(--eased-text) outline-none [--pad:16px] [--radius-outer:var(--eased-radius-panel)]"
    >
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-(--pad)">
        <div className="flex min-w-0 items-center gap-2 text-[0.875rem]/[1.45] font-medium text-(--eased-text)">{title}</div>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

/** Eased Avatar 在 xs、无图片时的样子：1px 内描边圆形 + 单个首字母 */
function Avatar({ name }: { name: string }) {
  const letter = [...name.trim()][0]?.toLocaleUpperCase() ?? "";
  return (
    <span
      role="img"
      aria-label={name}
      className="eased-cp-image-ring inline-flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-(--eased-radius-pill) bg-(--eased-surface-active) align-middle font-medium text-(--eased-text-secondary) select-none"
    >
      <span aria-hidden className="text-[0.6875rem]/[1.35] tracking-[0.005em] leading-none transition-opacity duration-(--eased-duration-fast) ease-(--eased-ease-standard) starting:opacity-0">
        {letter}
      </span>
    </span>
  );
}

function Status({ children }: { children: string }) {
  const dot =
    children === "Done"
      ? "bg-(--eased-success)"
      : children === "In progress"
        ? "bg-(--eased-warning)"
        : children === "In review"
          ? "bg-(--eased-info)"
          : "bg-(--eased-text-muted)";
  return (
    <span className="flex w-22 items-center gap-1.5 text-[0.75rem]/[1.35] text-(--eased-text-muted) @max-sm:w-auto">
      <span aria-hidden className={`size-1.5 shrink-0 rounded-(--eased-radius-pill) ${dot}`} />
      <span className="@max-sm:sr-only">{children}</span>
    </span>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const PlusIcon = () => <Icon><path d="M8 3.5v9M3.5 8h9" /></Icon>;
const BookIcon = () => <Icon><path d="M3.5 12.5v-9c0-.55.45-1 1-1h8v10h-8a1 1 0 0 0-1 1Zm0 0c0 .55.45 1 1 1h8" /></Icon>;
const InboxIcon = () => <Icon><path d="M2.5 9h3l1 1.5h3l1-1.5h3M4.25 3.5h7.5l1.75 5.5v3.5c0 .55-.45 1-1 1h-10c-.55 0-1-.45-1-1V9Z" /></Icon>;
const FolderIcon = () => <Icon><path d="M2.5 4.5c0-.55.45-1 1-1h3l1.5 1.5h4.5c.55 0 1 .45 1 1v6c0 .55-.45 1-1 1h-9c-.55 0-1-.45-1-1Z" /></Icon>;
const GearIcon = () => <Icon><circle cx="8" cy="8" r="2" /><path d="M8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14M3.75 3.75l1.06 1.06M11.19 11.19l1.06 1.06M3.75 12.25l1.06-1.06M11.19 4.81l1.06-1.06" /></Icon>;
const SunIcon = () => <Icon><circle cx="8" cy="8" r="2.75" /><path d="M8 1.75v1M8 13.25v1M1.75 8h1M13.25 8h1M3.6 3.6l.7.7M11.7 11.7l.7.7M3.6 12.4l.7-.7M11.7 4.3l.7-.7" /></Icon>;
const MoonIcon = () => <Icon><path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" /></Icon>;
const MonitorIcon = () => <Icon><rect x="2" y="3" width="12" height="8" rx="1" /><path d="M6 13.5h4M8 11v2.5" /></Icon>;
