// 自建仿制：参考 https://beamline.io/components/workspace-switcher，不是原作代码
// 依据原站交互与实拍截图独立实现：侧栏顶置工作区触发器、内嵌实时搜索过滤、套餐/角色/成员数/未读数元数据、局部键盘方向键/回车/Esc 导航、+ Create workspace 内联创建与右侧主视图联动切换

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  BarChart3,
  ChevronsUpDown,
  GitBranch,
  PanelLeft,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DealRow {
  company: string;
  deal: string;
  stage: "Negotiation" | "Proposal" | "Won" | "Lead";
  value: string;
  owner: string;
}

interface WorkspaceItem {
  id: string;
  name: string;
  initials: string;
  badgeBg: string;
  badgeText: string;
  plan: "Team" | "Starter" | "Business" | "Free";
  role: "Owner" | "Admin" | "Member" | "Viewer";
  members: number;
  unread?: number;
  metrics: {
    openDeals: number;
    openValue: string;
    wonMonth: number;
  };
  deals: DealRow[];
}

const INITIAL_WORKSPACES: WorkspaceItem[] = [
  {
    id: "northline",
    name: "Northline",
    initials: "N",
    badgeBg: "#213651",
    badgeText: "#8cc5ff",
    plan: "Team",
    role: "Owner",
    members: 14,
    metrics: { openDeals: 24, openValue: "$412,000", wonMonth: 6 },
    deals: [
      {
        company: "Brightwell Foods",
        deal: "Renewal, 3 sites",
        stage: "Negotiation",
        value: "$48,000",
        owner: "Ana Lima",
      },
      {
        company: "Oakmere Capital",
        deal: "Data room rollout",
        stage: "Proposal",
        value: "$96,000",
        owner: "Joe Park",
      },
      {
        company: "Halvane Logistics",
        deal: "Fleet dashboards",
        stage: "Won",
        value: "$31,500",
        owner: "Mia Chen",
      },
      {
        company: "Kestrel Lab",
        deal: "Pilot to team plan",
        stage: "Lead",
        value: "$12,000",
        owner: "Sam Ortiz",
      },
      {
        company: "Juniper Clinics",
        deal: "Scheduling module",
        stage: "Proposal",
        value: "$54,000",
        owner: "Ana Lima",
      },
    ],
  },
  {
    id: "northline-labs",
    name: "Northline Labs",
    initials: "NL",
    badgeBg: "#423022",
    badgeText: "#eab882",
    plan: "Starter",
    role: "Admin",
    members: 4,
    unread: 3,
    metrics: { openDeals: 9, openValue: "$84,500", wonMonth: 2 },
    deals: [
      {
        company: "Vesper AI",
        deal: "SDK sandbox seats",
        stage: "Proposal",
        value: "$24,000",
        owner: "Priya Nair",
      },
      {
        company: "Cinder Audio",
        deal: "Beta design partner",
        stage: "Negotiation",
        value: "$18,500",
        owner: "Sam Ortiz",
      },
      {
        company: "Looma Bio",
        deal: "Evaluation pack",
        stage: "Won",
        value: "$14,000",
        owner: "Mia Chen",
      },
    ],
  },
  {
    id: "halvane-freight",
    name: "Halvane Freight",
    initials: "HF",
    badgeBg: "#1f3d3c",
    badgeText: "#80d9cc",
    plan: "Business",
    role: "Member",
    members: 63,
    metrics: { openDeals: 41, openValue: "$1,280,000", wonMonth: 11 },
    deals: [
      {
        company: "Pacific Port Ops",
        deal: "Global routing tier",
        stage: "Negotiation",
        value: "$320,000",
        owner: "Joe Park",
      },
      {
        company: "Tidewater Cargo",
        deal: "Customs sync API",
        stage: "Won",
        value: "$145,000",
        owner: "Ana Lima",
      },
      {
        company: "Northstar Rail",
        deal: "Dispatch console",
        stage: "Proposal",
        value: "$210,000",
        owner: "Joe Park",
      },
    ],
  },
  {
    id: "quartz-studio",
    name: "Quartz Studio",
    initials: "QS",
    badgeBg: "#3d2d2c",
    badgeText: "#e5a39e",
    plan: "Free",
    role: "Viewer",
    members: 7,
    metrics: { openDeals: 5, openValue: "$36,200", wonMonth: 1 },
    deals: [
      {
        company: "Quill & Co",
        deal: "Design system audit",
        stage: "Lead",
        value: "$9,600",
        owner: "Mia Chen",
      },
      {
        company: "Solstice Press",
        deal: "Editorial web rebuild",
        stage: "Proposal",
        value: "$18,000",
        owner: "Ana Lima",
      },
    ],
  },
];

const BADGE_PALETTES = [
  { bg: "#213651", text: "#8cc5ff" },
  { bg: "#423022", text: "#eab882" },
  { bg: "#1f3d3c", text: "#80d9cc" },
  { bg: "#37274a", text: "#cfb0ff" },
];

function stagePillClass(stage: DealRow["stage"]) {
  switch (stage) {
    case "Negotiation":
      return "border-amber-500/30 bg-amber-500/12 text-amber-300";
    case "Proposal":
      return "border-sky-500/30 bg-sky-500/12 text-sky-300";
    case "Won":
      return "border-emerald-500/30 bg-emerald-500/12 text-emerald-300";
    default:
      return "border-zinc-600/40 bg-zinc-700/30 text-zinc-300";
  }
}

export default function BeamlineWorkspaceSwitcherDemo() {
  const reducedMotion = useReducedMotion();
  const switcherRef = useRef<HTMLDivElement>(null);

  const [workspaces, setWorkspaces] =
    useState<WorkspaceItem[]>(INITIAL_WORKSPACES);
  const [currentId, setCurrentId] = useState<string>("northline");
  const [open, setOpen] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const [highlightedIdx, setHighlightedIdx] = useState<number>(0);
  const [navSection, setNavSection] = useState<
    "Pipeline" | "People" | "Reports"
  >("Pipeline");
  const [creating, setCreating] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>("");
  const [newPlan, setNewPlan] = useState<WorkspaceItem["plan"]>("Team");
  const [paletteIdx, setPaletteIdx] = useState<number>(3);

  const currentWorkspace =
    workspaces.find((w) => w.id === currentId) ?? workspaces[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return workspaces;
    return workspaces.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.plan.toLowerCase().includes(q) ||
        w.role.toLowerCase().includes(q),
    );
  }, [workspaces, query]);

  // 列表总项数 = filtered.length + 1（底部 Create workspace 行）
  const totalNavigable = filtered.length + 1;

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, open]);

  // 点击浮层外关闭
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setCreating(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const selectWorkspace = (id: string) => {
    setCurrentId(id);
    // 切换进入有未读数的工作区后清零未读标记
    setWorkspaces((prev) =>
      prev.map((w) => (w.id === id ? { ...w, unread: undefined } : w)),
    );
    setOpen(false);
    setCreating(false);
    setQuery("");
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : trimmed.slice(0, 2).toUpperCase();
    const palette = BADGE_PALETTES[paletteIdx % BADGE_PALETTES.length];
    const id = `ws-${Date.now()}`;
    const created: WorkspaceItem = {
      id,
      name: trimmed,
      initials,
      badgeBg: palette.bg,
      badgeText: palette.text,
      plan: newPlan,
      role: "Owner",
      members: 1,
      metrics: { openDeals: 3, openValue: "$28,000", wonMonth: 1 },
      deals: [
        {
          company: "First Pilot Co",
          deal: "Initial onboarding",
          stage: "Lead",
          value: "$12,000",
          owner: "You",
        },
        {
          company: "Starter Design",
          deal: "Annual workspace",
          stage: "Proposal",
          value: "$16,000",
          owner: "You",
        },
      ],
    };
    setWorkspaces((prev) => [...prev, created]);
    setCurrentId(id);
    setNewName("");
    setCreating(false);
    setOpen(false);
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (creating) {
        setCreating(false);
      } else {
        setOpen(false);
      }
      return;
    }
    if (creating) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((i) => (i + 1) % totalNavigable);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((i) => (i - 1 + totalNavigable) % totalNavigable);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIdx < filtered.length) {
        selectWorkspace(filtered[highlightedIdx].id);
      } else {
        setCreating(true);
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-[620px]">
      {/* 迷你 SaaS 应用框（深邃炭黑 Prism 质感，侧栏 + 主内容区实时联动） */}
      <div
        onKeyDown={handlePanelKeyDown}
        className="relative flex h-[430px] w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#08080a] text-zinc-100 shadow-2xl"
      >
        {/* 左侧边栏 */}
        <aside className="relative flex w-[184px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0b0b0e]">
          {/* 顶部工作区切换触发器 */}
          <div ref={switcherRef} className="relative p-2.5">
            <button
              type="button"
              aria-expanded={open}
              aria-haspopup="listbox"
              onClick={() => {
                setOpen((v) => !v);
                setCreating(false);
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2 py-1.5 text-left transition-colors outline-none",
                open
                  ? "border-white/25 bg-[#16161a]"
                  : "border-transparent bg-transparent hover:bg-white/[0.05]",
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold tracking-tight"
                  style={{
                    backgroundColor: currentWorkspace.badgeBg,
                    color: currentWorkspace.badgeText,
                  }}
                >
                  {currentWorkspace.initials}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[13px] font-medium text-zinc-100">
                    {currentWorkspace.name}
                  </div>
                  <div className="truncate text-[11px] text-zinc-400">
                    {currentWorkspace.plan}
                  </div>
                </div>
              </div>
              <ChevronsUpDown className="size-3.5 shrink-0 text-zinc-400" />
            </button>

            {/* 展开的工作区切换浮层（框内 absolute） */}
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.08 }
                      : { duration: 0.14, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="absolute top-full left-2.5 z-30 mt-1.5 w-[296px] overflow-hidden rounded-2xl border border-white/[0.12] bg-[#131316] shadow-[0_22px_50px_-12px_rgba(0,0,0,0.85)]"
                >
                  {creating ? (
                    <form onSubmit={handleCreateSubmit} className="p-3">
                      <div className="mb-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCreating(false)}
                          className="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100"
                        >
                          <ArrowLeft className="size-3.5" />
                        </button>
                        <span className="text-[13px] font-medium text-zinc-100">
                          Create workspace
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        <div>
                          <label className="mb-1 block text-[11px] text-zinc-400">
                            Workspace name
                          </label>
                          <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="e.g. Meridian Cloud"
                            className="h-8 w-full rounded-lg border border-white/[0.12] bg-[#0c0c0f] px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <label className="mb-1 block text-[11px] text-zinc-400">
                              Plan
                            </label>
                            <div className="flex gap-1">
                              {(["Starter", "Team", "Business"] as const).map(
                                (p) => (
                                  <button
                                    key={p}
                                    type="button"
                                    onClick={() => setNewPlan(p)}
                                    className={cn(
                                      "flex-1 cursor-pointer rounded-md border py-1 text-[11px] transition-colors",
                                      newPlan === p
                                        ? "border-white/25 bg-white/12 text-white"
                                        : "border-white/[0.08] bg-transparent text-zinc-400 hover:text-zinc-200",
                                    )}
                                  >
                                    {p}
                                  </button>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] text-zinc-400">
                            Badge color
                          </label>
                          <div className="flex items-center gap-2">
                            {BADGE_PALETTES.map((pal, idx) => (
                              <button
                                key={pal.bg}
                                type="button"
                                onClick={() => setPaletteIdx(idx)}
                                className={cn(
                                  "flex size-6 cursor-pointer items-center justify-center rounded-md text-[10px] font-semibold transition-transform",
                                  paletteIdx === idx &&
                                    "scale-110 ring-2 ring-white/60",
                                )}
                                style={{
                                  backgroundColor: pal.bg,
                                  color: pal.text,
                                }}
                              >
                                {(newName.trim().slice(0, 2) || "WS").toUpperCase()}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setCreating(false)}
                            className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!newName.trim()}
                            className="cursor-pointer rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Create
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* 顶部内嵌搜索栏（Switch to...） */}
                      <div className="flex items-center gap-2 border-b border-white/[0.08] px-3 py-2.5">
                        <Search className="size-3.5 shrink-0 text-zinc-500" />
                        <input
                          type="text"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Switch to..."
                          aria-label="Filter workspaces"
                          className="w-full bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                        />
                        {query && (
                          <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear search"
                            className="cursor-pointer text-zinc-500 hover:text-zinc-200"
                          >
                            <X className="size-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Workspaces 列表 */}
                      <div className="max-h-[224px] overflow-y-auto px-1.5 py-2">
                        <div className="px-2 pb-1 text-[11px] font-medium text-zinc-500">
                          Workspaces
                        </div>
                        {filtered.length === 0 ? (
                          <div className="px-2 py-4 text-center text-xs text-zinc-500">
                            No matching workspaces
                          </div>
                        ) : (
                          <div role="listbox" aria-label="Workspaces">
                            {filtered.map((ws, idx) => {
                              const isCurrent = ws.id === currentId;
                              const isHighlighted = highlightedIdx === idx;
                              const metaParts: string[] = [];
                              if (isCurrent) metaParts.push("Current");
                              if (ws.unread) metaParts.push(`${ws.unread} new`);
                              metaParts.push(
                                ws.plan,
                                ws.role,
                                `${ws.members} ${ws.members === 1 ? "member" : "members"}`,
                              );

                              return (
                                <button
                                  key={ws.id}
                                  type="button"
                                  role="option"
                                  aria-selected={isCurrent}
                                  onMouseEnter={() => setHighlightedIdx(idx)}
                                  onClick={() => selectWorkspace(ws.id)}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors",
                                    isHighlighted
                                      ? "bg-white/[0.08]"
                                      : "hover:bg-white/[0.05]",
                                  )}
                                >
                                  <span
                                    className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: ws.badgeBg,
                                      color: ws.badgeText,
                                    }}
                                  >
                                    {ws.initials}
                                  </span>
                                  <div className="min-w-0 flex-1 leading-snug">
                                    <div className="truncate text-[13px] font-medium text-zinc-100">
                                      {ws.name}
                                    </div>
                                    <div className="truncate text-[11px] text-zinc-400">
                                      {metaParts.map((part, pIdx) => (
                                        <span key={pIdx}>
                                          {pIdx > 0 && " · "}
                                          <span
                                            className={cn(
                                              part.endsWith("new") &&
                                                "font-medium text-amber-300",
                                              part === "Current" &&
                                                "text-zinc-300",
                                            )}
                                          >
                                            {part}
                                          </span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* More 分组 + Create workspace */}
                        <div className="mt-2 px-2 pb-1 text-[11px] font-medium text-zinc-500">
                          More
                        </div>
                        <button
                          type="button"
                          onMouseEnter={() =>
                            setHighlightedIdx(filtered.length)
                          }
                          onClick={() => setCreating(true)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] text-zinc-200 transition-colors",
                            highlightedIdx === filtered.length
                              ? "bg-white/[0.08]"
                              : "hover:bg-white/[0.05]",
                          )}
                        >
                          <Plus className="size-3.5 text-zinc-400" />
                          <span>Create workspace</span>
                        </button>
                      </div>

                      {/* 底部键盘导航提示栏 */}
                      <div className="flex items-center gap-3 border-t border-white/[0.08] bg-[#101013] px-3 py-2 text-[11px] text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          <kbd className="inline-flex size-4 items-center justify-center rounded border border-white/15 bg-white/[0.04] font-sans text-[10px] text-zinc-300">
                            ↑
                          </kbd>
                          <kbd className="inline-flex size-4 items-center justify-center rounded border border-white/15 bg-white/[0.04] font-sans text-[10px] text-zinc-300">
                            ↓
                          </kbd>
                          <span>Move</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-white/15 bg-white/[0.04] px-1 font-sans text-[10px] text-zinc-300">
                            ↵
                          </kbd>
                          <span>Run</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <kbd className="inline-flex h-4 items-center justify-center rounded border border-white/15 bg-white/[0.04] px-1 font-sans text-[10px] text-zinc-300">
                            Esc
                          </kbd>
                          <span>Close</span>
                        </span>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 侧栏导航项 */}
          <nav className="space-y-0.5 px-2.5 pt-1">
            {(
              [
                { name: "Pipeline", Icon: GitBranch },
                { name: "People", Icon: Users },
                { name: "Reports", Icon: BarChart3 },
              ] as const
            ).map(({ name, Icon }) => {
              const active = navSection === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setNavSection(name)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors",
                    active
                      ? "bg-white/[0.08] font-medium text-zinc-100"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{name}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-white/[0.06] px-3.5 py-2.5 text-[11px] text-zinc-500">
            {currentWorkspace.role} · {currentWorkspace.members} members
          </div>
        </aside>

        {/* 右侧主内容区：随切换的工作区实时联动 */}
        <main className="relative flex min-w-0 flex-1 flex-col bg-[radial-gradient(ellipse_at_top_right,rgba(120,76,42,0.16),transparent_55%),#08080a]">
          <header className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3 text-xs text-zinc-300">
            <PanelLeft className="size-3.5 text-zinc-500" />
            <span className="text-white/15">|</span>
            <span className="font-medium">{navSection}</span>
            <span className="ml-auto rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10.5px] text-zinc-400">
              {currentWorkspace.name}
            </span>
          </header>

          <div className="flex-1 overflow-y-auto p-4">
            {/* KPI 卡片行 */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                <div className="text-[11px] text-zinc-400">Open deals</div>
                <div className="mt-1.5 text-lg font-semibold tabular-nums">
                  {currentWorkspace.metrics.openDeals}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                <div className="text-[11px] text-zinc-400">Open value</div>
                <div className="mt-1.5 text-lg font-semibold tabular-nums">
                  {currentWorkspace.metrics.openValue}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                <div className="text-[11px] text-zinc-400">Won this month</div>
                <div className="mt-1.5 text-lg font-semibold tabular-nums">
                  {currentWorkspace.metrics.wonMonth}
                </div>
              </div>
            </div>

            {/* 交易列表 */}
            <div className="mt-4">
              <div className="grid grid-cols-[1.2fr_1fr_auto] gap-2 border-b border-white/[0.08] pb-2 text-[11px] text-zinc-500">
                <span>Company</span>
                <span>Stage</span>
                <span className="text-right">Value</span>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {currentWorkspace.deals.map((row) => (
                  <div
                    key={`${currentWorkspace.id}-${row.company}`}
                    className="grid grid-cols-[1.2fr_1fr_auto] items-center gap-2 py-2.5 text-[12px]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-zinc-200">
                        {row.company}
                      </div>
                      <div className="truncate text-[11px] text-zinc-500">
                        {row.deal}
                      </div>
                    </div>
                    <div>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                          stagePillClass(row.stage),
                        )}
                      >
                        {row.stage}
                      </span>
                    </div>
                    <div className="text-right font-mono text-[11.5px] text-zinc-300 tabular-nums">
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
