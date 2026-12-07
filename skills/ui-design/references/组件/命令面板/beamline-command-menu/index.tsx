// 来源：https://beamline.io/components/command-menu （dprvda/beamline，registry command-menu.json + look-prism.json + setup.json），许可证 MIT
// 移植改动：组件逻辑照 command-menu.tsx 原文（见同目录 command-menu.tsx 顶部注释）；外观由 Beamline 自家 look 包提供，这里按 look-prism 的取值手写了
//   beamline-command-menu.css（.bl-cmd 根上的 token + 等效类），Beamline 运行时（UIRoot、i18n、appearance）全删；
//   原作字体是 Geist，候选页没有带字体文件，退回系统无衬线；
//   Demo 照原作演示页的三个例子，用切换条切：「⌘K 弹窗」（CommandMenu，关在 520px 框里，默认打开、点按钮或框内 ⌘K 重新打开，点按钮打开时从按钮长出来）、
//   「内联」（CommandPalette，Grouped commands with shortcuts）、「服务端结果」（loading 细线 + 骨架行，700ms 模拟搜索）；执行后框底显示「执行了 xxx」。
import { useRef, useState, useEffect } from "react";
import {
  BuildingComplex,
  ChartColumn,
  CreditCard,
  FilePlus,
  LogOut,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
  UserPlus,
  Users,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { CommandMenu, CommandPalette, Kbd, type CommandItem } from "./command-menu";
import "./beamline-command-menu.css";

const ITEMS: CommandItem[] = [
  { id: "new", label: "New report", group: "Create", icon: <FilePlus />, shortcut: "⌘N" },
  { id: "invite", label: "Invite teammate", group: "Create", icon: <UserPlus /> },
  { id: "analytics", label: "Open analytics", group: "Go to", icon: <ChartColumn />, shortcut: "G A" },
  { id: "billing", label: "Billing", group: "Go to", icon: <CreditCard />, keywords: ["invoice", "plan"], description: "Plan, invoices and payment method" },
  { id: "settings", label: "Settings", group: "Go to", icon: <Settings />, shortcut: "⌘," },
  {
    id: "assign",
    label: "Assign deal to…",
    group: "Create",
    icon: <Users />,
    keywords: ["owner"],
    children: [
      { id: "assign-emma", label: "Emma Collins", group: "Teammates" },
      { id: "assign-priya", label: "Priya Nair", group: "Teammates" },
      { id: "assign-ben", label: "Ben Ortiz", group: "Teammates" },
    ],
  },
  {
    id: "theme",
    label: "Change theme…",
    group: "Preferences",
    icon: <Moon />,
    children: [
      { id: "theme-dark", label: "Dark", group: "Theme", icon: <Moon /> },
      { id: "theme-light", label: "Light", group: "Theme", icon: <Sun /> },
      { id: "theme-system", label: "Match system", group: "Theme", icon: <Monitor /> },
    ],
  },
  { id: "logout", label: "Sign out", group: "Account", icon: <LogOut /> },
];

const ACCOUNTS = ["Halvane Logistics", "Harbor & Vine", "Helix Robotics", "Northwind Health", "Norrland Freight"];

const VARIANTS = [
  { key: "dialog", label: "⌘K 弹窗" },
  { key: "inline", label: "内联" },
  { key: "server", label: "服务端结果" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

function Ran({ label }: { label: string | null }) {
  if (!label) return null;
  return (
    <div className="pointer-events-none absolute bottom-3 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-neutral-900/90 px-3 py-1 text-xs whitespace-nowrap text-white shadow-md dark:bg-neutral-100/90 dark:text-neutral-900">
      执行了 {label}
    </div>
  );
}

const FRAME = "bl-cmd relative h-[520px] w-full overflow-hidden rounded-xl border bg-(--pui-canvas) outline-none";

function DialogDemo() {
  const [open, setOpen] = useState(true);
  const [autoFocus, setAutoFocus] = useState(false);
  const [from, setFrom] = useState<HTMLElement | null>(null);
  const [ran, setRan] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const show = (opener: HTMLElement | null) => {
    setFrom(opener);
    setAutoFocus(true);
    setOpen(true);
  };

  return (
    <div
      tabIndex={-1}
      className={FRAME}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !e.altKey) {
          e.preventDefault();
          if (open) setOpen(false);
          else show(null); // ⌘K opens it in place
        } else if (e.key === "Escape" && open && !e.defaultPrevented) {
          // 焦点在框里但不在面板里（默认打开那次）时，Esc 也能关
          e.preventDefault();
          setOpen(false);
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-(--pui-line-soft) bg-(--pui-surface) px-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="size-5 rounded-md bg-(--pui-ink)" />
            Acme
          </div>
          <button
            ref={trigger}
            type="button"
            onClick={(e) => show(e.currentTarget)}
            className="bl-cmd-control flex h-8 cursor-pointer items-center gap-2 rounded-lg border-0 pr-1.5 pl-2.5 text-[13px] text-(--pui-ink-2) hover:text-(--pui-ink)"
          >
            <Search className="size-4 text-(--pui-ink-3)" />
            <span className="pr-6">搜索</span>
            <Kbd keys={["⌘", "K"]} />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="h-4 w-1/3 rounded bg-(--pui-hover-2)" />
          <div className="h-3 w-2/3 rounded bg-(--pui-hover)" />
          <div className="h-3 w-1/2 rounded bg-(--pui-hover)" />
          <div className="mt-2 grid grid-cols-3 gap-3">
            <div className="h-24 rounded-[14px] border border-(--pui-line-soft) bg-(--pui-surface)" />
            <div className="h-24 rounded-[14px] border border-(--pui-line-soft) bg-(--pui-surface)" />
            <div className="h-24 rounded-[14px] border border-(--pui-line-soft) bg-(--pui-surface)" />
          </div>
          <div className="h-3 w-3/5 rounded bg-(--pui-hover)" />
        </div>
      </div>
      <CommandMenu
        items={ITEMS}
        open={open}
        onOpenChange={setOpen}
        openFrom={from ?? undefined}
        autoFocus={autoFocus}
        onSelect={(item) => setRan(item.label)}
      />
      <Ran label={ran} />
    </div>
  );
}

function InlineDemo() {
  const [ran, setRan] = useState<string | null>(null);
  return (
    <div className={`${FRAME} flex items-start justify-center px-4 pt-6`}>
      <div className="w-full max-w-[560px] space-y-2">
        <CommandPalette items={ITEMS} onSelect={(item) => setRan(item.label)} />
        <p className="text-xs text-(--pui-ink-3)" aria-live="polite">
          {ran ? `Ran: ${ran}` : "Type to filter, ↑ ↓ to move, Enter to run. Items with › open a page; Backspace goes back."}
        </p>
      </div>
      <Ran label={ran} />
    </div>
  );
}

function ServerDemo() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (!q) return;
    const t = setTimeout(() => {
      setFound(ACCOUNTS.filter((a) => a.toLowerCase().includes(q)));
      setLoading(false);
    }, 700);
    return () => clearTimeout(t);
  }, [query]);
  const items: CommandItem[] = query.trim()
    ? found.map((a) => ({ id: a, label: a, group: "Accounts", icon: <BuildingComplex /> }))
    : [];
  return (
    <div className={`${FRAME} flex items-start justify-center px-4 pt-6`}>
      <div className="w-full max-w-[480px]">
        <CommandPalette
          onQueryChange={(q) => {
            setQuery(q);
            setFound([]);
            setLoading(!!q.trim());
          }}
          items={items}
          loading={loading}
          placeholder="Search accounts"
          label="Search accounts"
          onSelect={(item) => setRan(item.label)}
          emptyText={(q) => (q.trim() ? <>No account matches “{q}”.</> : "Type a name, e.g. “ha”.")}
        />
      </div>
      <Ran label={ran} />
    </div>
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("dialog");
  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "dialog" && <DialogDemo />}
      {v === "inline" && <InlineDemo />}
      {v === "server" && <ServerDemo />}
    </div>
  );
}
