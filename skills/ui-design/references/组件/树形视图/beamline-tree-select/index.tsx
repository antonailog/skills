// 自建仿制：参考 https://beamline.io/components/tree-select，不是原作代码
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronRight,
  ChevronsUpDown,
  Minus,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

export interface OrgNode {
  id: string;
  label: string;
  keywords?: string[];
  disabled?: boolean;
  children?: OrgNode[];
}

const ORG_TREE: OrgNode[] = [
  {
    id: "engineering",
    label: "Engineering",
    children: [
      {
        id: "platform",
        label: "Platform",
        children: [
          {
            id: "infrastructure",
            label: "Infrastructure",
            keywords: ["infra", "cloud"],
          },
          {
            id: "data-platform",
            label: "Data platform",
            keywords: ["warehouse", "analytics"],
          },
          {
            id: "site-reliability",
            label: "Site reliability",
            keywords: ["sre", "oncall", "reliability"],
          },
        ],
      },
      {
        id: "product-engineering",
        label: "Product engineering",
        children: [
          { id: "core-web", label: "Core web", keywords: ["frontend", "app"] },
          { id: "mobile", label: "Mobile", keywords: ["ios", "android"] },
          {
            id: "design-systems",
            label: "Design systems",
            keywords: ["ui", "components"],
          },
        ],
      },
      {
        id: "security",
        label: "Security",
        keywords: ["infosec", "trust"],
      },
    ],
  },
  {
    id: "go-to-market",
    label: "Go to market",
    keywords: ["gtm"],
    children: [
      {
        id: "sales",
        label: "Sales",
        children: [
          { id: "emea", label: "EMEA", keywords: ["europe"] },
          { id: "americas", label: "Americas", keywords: ["us", "na"] },
          { id: "apac", label: "APAC", keywords: ["asia"] },
        ],
      },
      {
        id: "marketing",
        label: "Marketing",
        children: [
          { id: "brand-comms", label: "Brand & comms" },
          { id: "demand-gen", label: "Demand gen", keywords: ["growth"] },
        ],
      },
      {
        id: "customer-success",
        label: "Customer success",
        keywords: ["cs", "support"],
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    children: [
      {
        id: "people-talent",
        label: "People & talent",
        keywords: ["hiring", "recruiting", "hr"],
      },
      {
        id: "legal",
        label: "Legal",
        keywords: ["compliance", "contracts"],
        disabled: true,
      },
    ],
  },
];

// --- Tree helpers ---

function countLeaves(node: OrgNode): number {
  if (!node.children || node.children.length === 0) return 1;
  return node.children.reduce((acc, child) => acc + countLeaves(child), 0);
}

function getSelectableLeaves(node: OrgNode): string[] {
  if (node.disabled) return [];
  if (!node.children || node.children.length === 0) return [node.id];
  return node.children.flatMap(getSelectableLeaves);
}

function findPath(
  nodes: OrgNode[],
  targetId: string,
  trail: OrgNode[] = [],
): OrgNode[] | null {
  for (const node of nodes) {
    const next = [...trail, node];
    if (node.id === targetId) return next;
    if (node.children) {
      const found = findPath(node.children, targetId, next);
      if (found) return found;
    }
  }
  return null;
}

function matchesQuery(node: OrgNode, q: string): boolean {
  if (!q) return true;
  const lower = q.toLowerCase();
  if (node.label.toLowerCase().includes(lower)) return true;
  if (node.keywords?.some((kw) => kw.toLowerCase().includes(lower))) return true;
  return false;
}

interface FilterResult {
  nodes: OrgNode[];
  expandedForSearch: Set<string>;
  matchedIds: Set<string>;
}

function filterTree(nodes: OrgNode[], query: string): FilterResult {
  const expandedForSearch = new Set<string>();
  const matchedIds = new Set<string>();

  function walk(list: OrgNode[]): OrgNode[] {
    const out: OrgNode[] = [];
    for (const node of list) {
      const selfHit = matchesQuery(node, query);
      if (selfHit) matchedIds.add(node.id);
      const filteredChildren = node.children ? walk(node.children) : undefined;
      if (selfHit || (filteredChildren && filteredChildren.length > 0)) {
        if (filteredChildren && filteredChildren.length > 0) {
          expandedForSearch.add(node.id);
        }
        out.push({
          ...node,
          children:
            filteredChildren && filteredChildren.length > 0
              ? filteredChildren
              : selfHit
                ? node.children
                : undefined,
        });
      }
    }
    return out;
  }

  return {
    nodes: query.trim() ? walk(nodes) : nodes,
    expandedForSearch,
    matchedIds,
  };
}

type CheckState = "checked" | "indeterminate" | "unchecked";

function getBranchCheckState(
  node: OrgNode,
  selectedLeaves: Set<string>,
): CheckState {
  const leaves = getSelectableLeaves(node);
  if (leaves.length === 0) return "unchecked";
  let count = 0;
  for (const id of leaves) {
    if (selectedLeaves.has(id)) count++;
  }
  if (count === 0) return "unchecked";
  if (count === leaves.length) return "checked";
  return "indeterminate";
}

interface RolledChip {
  id: string;
  label: string;
  count?: number;
  leafIds: string[];
}

/**
 * Beamline's signature roll-up:
 * If all selectable leaves of a branch are chosen, collapse them into one `Branch · N` chip.
 */
function buildRolledChips(
  nodes: OrgNode[],
  selectedLeaves: Set<string>,
): RolledChip[] {
  const chips: RolledChip[] = [];
  for (const node of nodes) {
    if (node.disabled) continue;
    const leaves = getSelectableLeaves(node);
    if (leaves.length === 0) continue;
    const allChosen = leaves.every((id) => selectedLeaves.has(id));
    if (allChosen) {
      chips.push({
        id: node.id,
        label: node.label,
        count: node.children && node.children.length > 0 ? leaves.length : undefined,
        leafIds: leaves,
      });
    } else if (node.children) {
      chips.push(...buildRolledChips(node.children, selectedLeaves));
    }
  }
  return chips;
}

// --- Core TreeSelect component ---

interface TreeSelectBaseProps {
  label: string;
  description?: string;
  errorText?: string;
  placeholder?: string;
  nodes: OrgNode[];
  size?: "md" | "sm";
  disabled?: boolean;
  leavesOnly?: boolean;
  defaultOpen?: boolean;
  allowDisabledNodes?: boolean;
}

interface SingleTreeSelectProps extends TreeSelectBaseProps {
  mode: "single";
  value: string | null;
  onChange: (next: string | null) => void;
}

interface MultiTreeSelectProps extends TreeSelectBaseProps {
  mode: "multi";
  values: Set<string>;
  onChange: (next: Set<string>) => void;
}

type TreeSelectProps = SingleTreeSelectProps | MultiTreeSelectProps;

function TreeSelectField(props: TreeSelectProps) {
  const {
    label,
    description,
    errorText,
    placeholder = "Choose",
    nodes,
    size = "md",
    disabled = false,
    leavesOnly = false,
    defaultOpen = false,
    allowDisabledNodes = false,
  } = props;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState<boolean>(defaultOpen && !disabled);
  const [query, setQuery] = React.useState<string>("");
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const computeInitialExpanded = React.useCallback(() => {
    const set = new Set<string>();
    if (props.mode === "single" && props.value) {
      const path = findPath(nodes, props.value);
      if (path) {
        for (let i = 0; i < path.length - 1; i++) {
          set.add(path[i].id);
        }
      }
    } else if (props.mode === "multi") {
      // Open ancestors of selected leaves (at least Engineering -> Platform for visual fidelity)
      for (const leafId of props.values) {
        const path = findPath(nodes, leafId);
        if (path && path.length > 1) {
          // Only auto-open the first chosen branch's ancestors so others stay neat like Beamline
          if (leafId === "infrastructure" || leafId === "data-platform") {
            for (let i = 0; i < path.length - 1; i++) set.add(path[i].id);
          }
        }
      }
      if (set.size === 0 && nodes[0]) {
        set.add(nodes[0].id);
      }
    }
    return set;
  }, [nodes, props.mode, props.mode === "single" ? props.value : props.values]);

  const [expanded, setExpanded] = React.useState<Set<string>>(() =>
    computeInitialExpanded(),
  );

  // Close on click outside (scoped, non-modal)
  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const handleOpenToggle = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next && props.mode === "single" && props.value) {
        // Ensure path to chosen team is open every time it opens
        const path = findPath(nodes, props.value);
        if (path) {
          setExpanded((exp) => {
            const copy = new Set(exp);
            for (let i = 0; i < path.length - 1; i++) copy.add(path[i].id);
            return copy;
          });
        }
      }
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const { nodes: visibleNodes, expandedForSearch, matchedIds } = React.useMemo(
    () => filterTree(nodes, query),
    [nodes, query],
  );

  const effectiveExpanded = query.trim() ? expandedForSearch : expanded;

  const singlePath =
    props.mode === "single" && props.value
      ? findPath(nodes, props.value)
      : null;

  const rolledChips = React.useMemo(() => {
    if (props.mode !== "multi") return [];
    return buildRolledChips(nodes, props.values);
  }, [nodes, props.mode, props.mode === "multi" ? props.values : null]);

  const handleMultiToggleNode = (node: OrgNode) => {
    if (props.mode !== "multi") return;
    if (node.disabled && !allowDisabledNodes) return;
    const leaves = getSelectableLeaves(node);
    if (leaves.length === 0) return;
    const state = getBranchCheckState(node, props.values);
    const next = new Set(props.values);
    if (state === "checked") {
      for (const id of leaves) next.delete(id);
    } else {
      for (const id of leaves) next.add(id);
    }
    props.onChange(next);
  };

  const handleRemoveChip = (chip: RolledChip, e: React.MouseEvent) => {
    e.stopPropagation();
    if (props.mode !== "multi" || disabled) return;
    const next = new Set(props.values);
    for (const id of chip.leafIds) next.delete(id);
    props.onChange(next);
  };

  const renderNodes = (list: OrgNode[], depth: number) =>
    list.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isOpen = hasChildren && effectiveExpanded.has(node.id);
      const isNodeDisabled = Boolean(node.disabled && !allowDisabledNodes);
      const isSelectedSingle =
        props.mode === "single" && props.value === node.id;
      const checkState: CheckState =
        props.mode === "multi"
          ? getBranchCheckState(node, props.values)
          : "unchecked";
      const branchLeafCount = hasChildren ? countLeaves(node) : null;
      const isHighlighted =
        hoveredId === node.id ||
        (query.trim().length > 0 && matchedIds.has(node.id));

      return (
        <div key={node.id}>
          <div
            role="treeitem"
            aria-expanded={hasChildren ? isOpen : undefined}
            aria-selected={
              props.mode === "single"
                ? isSelectedSingle
                : checkState === "checked"
            }
            aria-disabled={isNodeDisabled || undefined}
            onMouseEnter={() => setHoveredId(node.id)}
            onMouseLeave={() =>
              setHoveredId((cur) => (cur === node.id ? null : cur))
            }
            onClick={() => {
              if (isNodeDisabled) return;
              if (props.mode === "single") {
                if (leavesOnly && hasChildren) {
                  toggleExpand(node.id);
                } else {
                  props.onChange(node.id);
                  setOpen(false);
                }
              } else {
                handleMultiToggleNode(node);
              }
            }}
            style={{ paddingLeft: 10 + depth * 20 }}
            className={cn(
              "group flex h-[34px] items-center gap-2 rounded-[7px] pr-2.5 text-[13.5px] transition-colors select-none",
              isNodeDisabled
                ? "cursor-not-allowed opacity-45"
                : "cursor-pointer",
              isHighlighted && !isNodeDisabled
                ? "bg-neutral-100 dark:bg-white/[0.06]"
                : "bg-transparent",
            )}
          >
            {/* Chevron column */}
            <div className="flex size-4 shrink-0 items-center justify-center">
              {hasChildren ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={isOpen ? `Collapse ${node.label}` : `Expand ${node.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(node.id);
                  }}
                  className="flex size-5 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200"
                >
                  <motion.span
                    animate={{ rotate: isOpen ? 90 : 0 }}
                    transition={{ duration: 0.14 }}
                    className="flex items-center justify-center"
                  >
                    <ChevronRight className="size-3.5 stroke-[1.9]" />
                  </motion.span>
                </button>
              ) : null}
            </div>

            {/* Multi-select tri-state checkbox */}
            {props.mode === "multi" && (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[16px] shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                  checkState === "checked" || checkState === "indeterminate"
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-300 bg-transparent dark:border-neutral-600",
                )}
              >
                {checkState === "checked" && (
                  <Check className="size-3 stroke-[2.6]" />
                )}
                {checkState === "indeterminate" && (
                  <Minus className="size-3 stroke-[2.6]" />
                )}
              </span>
            )}

            {/* Node label */}
            <span
              className={cn(
                "flex-1 truncate",
                query.trim() && matchedIds.has(node.id)
                  ? "font-medium text-neutral-950 dark:text-white"
                  : isSelectedSingle
                    ? "font-medium text-neutral-950 dark:text-white"
                    : "text-neutral-800 dark:text-neutral-200",
              )}
            >
              {node.label}
              {isNodeDisabled && (
                <span className="ml-1.5 text-[11px] font-normal text-neutral-400 dark:text-neutral-500">
                  Unavailable
                </span>
              )}
            </span>

            {/* Right slot: branch leaf count or single checkmark */}
            {branchLeafCount !== null && (
              <span className="text-[12px] text-neutral-400 tabular-nums dark:text-neutral-500">
                {branchLeafCount}
              </span>
            )}
            {props.mode === "single" && isSelectedSingle && (
              <Check className="size-3.5 shrink-0 stroke-[2] text-neutral-900 dark:text-neutral-100" />
            )}
          </div>

          {hasChildren && node.children && (
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  {renderNodes(node.children, depth + 1)}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      );
    });

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span
          className={cn(
            "font-medium text-neutral-900 dark:text-neutral-100",
            size === "sm" ? "text-[12.5px]" : "text-[13px]",
            disabled && "text-neutral-400 dark:text-neutral-500",
          )}
        >
          {label}
        </span>
      </div>

      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="tree"
        aria-expanded={open}
        onClick={handleOpenToggle}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-[10px] border text-left transition-colors outline-none",
          size === "sm" ? "min-h-8 px-2.5 py-1 text-[13px]" : "min-h-10 px-3 py-1.5 text-[13.5px]",
          disabled
            ? "cursor-not-allowed border-neutral-200 bg-neutral-100/80 text-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-500"
            : errorText
              ? "cursor-pointer border-red-500/80 bg-white text-neutral-900 dark:border-red-500/70 dark:bg-[#111113] dark:text-neutral-100"
              : open
                ? "cursor-pointer border-neutral-400 bg-white text-neutral-900 dark:border-neutral-600 dark:bg-[#111113] dark:text-neutral-100"
                : "cursor-pointer border-neutral-200/90 bg-white text-neutral-900 hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#111113] dark:text-neutral-100 dark:hover:border-neutral-700",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {props.mode === "single" ? (
            singlePath ? (
              <span className="flex min-w-0 flex-wrap items-center gap-1 truncate">
                {singlePath.slice(0, -1).map((seg) => (
                  <React.Fragment key={seg.id}>
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {seg.label}
                    </span>
                    <span className="text-neutral-400 dark:text-neutral-600">
                      ›
                    </span>
                  </React.Fragment>
                ))}
                <span
                  className={cn(
                    "font-normal",
                    disabled
                      ? "text-neutral-400 dark:text-neutral-500"
                      : "text-neutral-950 dark:text-neutral-100",
                  )}
                >
                  {singlePath[singlePath.length - 1].label}
                </span>
              </span>
            ) : (
              <span className="text-neutral-400 dark:text-neutral-500">
                {placeholder}
              </span>
            )
          ) : rolledChips.length > 0 ? (
            rolledChips.map((chip) => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-neutral-200/90 bg-neutral-100 px-2 py-0.5 text-[12.5px] font-medium text-neutral-800 dark:border-white/[0.08] dark:bg-[#1e1e21] dark:text-neutral-100"
              >
                <span>
                  {chip.label}
                  {typeof chip.count === "number" && (
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {" "}
                      · {chip.count}
                    </span>
                  )}
                </span>
                {!disabled && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${chip.label}`}
                    onClick={(e) => handleRemoveChip(chip, e)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleRemoveChip(
                          chip,
                          e as unknown as React.MouseEvent,
                        );
                      }
                    }}
                    className="flex size-3.5 cursor-pointer items-center justify-center rounded-sm text-neutral-400 transition-colors hover:text-neutral-800 dark:text-neutral-500 dark:hover:text-neutral-100"
                  >
                    <X className="size-3" />
                  </span>
                )}
              </span>
            ))
          ) : (
            <span className="text-neutral-400 dark:text-neutral-500">
              {placeholder}
            </span>
          )}
        </div>

        <ChevronsUpDown className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
      </button>

      {/* Helper / Error text */}
      {errorText ? (
        <p className="mt-1.5 text-[12px] text-red-600 dark:text-red-400">
          {errorText}
        </p>
      ) : description ? (
        <p className="mt-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
          {description}
        </p>
      ) : null}

      {/* Non-modal dropdown panel inside demo container */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1.5 overflow-hidden rounded-[12px] border border-neutral-200/95 bg-white shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] dark:border-white/[0.1] dark:bg-[#141416] dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.75)]"
          >
            {/* Search row */}
            <div className="flex items-center gap-2 border-b border-neutral-200/80 px-3 py-2.5 dark:border-white/[0.08]">
              <Search className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search (try “SRE” or “hiring”)"
                aria-label="Search tree options"
                className="w-full bg-transparent text-[13.5px] text-neutral-900 placeholder:text-neutral-400 outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="flex size-5 cursor-pointer items-center justify-center rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Tree list */}
            <div
              role="tree"
              aria-label={label}
              className="max-h-[320px] overflow-y-auto p-1.5"
            >
              {visibleNodes.length > 0 ? (
                renderNodes(visibleNodes, 0)
              ) : (
                <div className="py-6 text-center text-[13px] text-neutral-400 dark:text-neutral-500">
                  No matching teams
                </div>
              )}
            </div>

            {/* Footer bar for multi-select */}
            {props.mode === "multi" && (
              <div className="flex items-center justify-between border-t border-neutral-200/80 px-3 py-2 text-[12.5px] dark:border-white/[0.08]">
                <span className="text-neutral-500 tabular-nums dark:text-neutral-400">
                  {props.values.size} chosen
                </span>
                <button
                  type="button"
                  disabled={props.values.size === 0}
                  onClick={() => props.onChange(new Set())}
                  className="cursor-pointer font-medium text-neutral-600 transition-colors hover:text-neutral-950 disabled:cursor-default disabled:opacity-40 dark:text-neutral-400 dark:hover:text-neutral-100"
                >
                  Clear
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const VARIANTS = [
  { key: "single", label: "单选路径" },
  { key: "multi", label: "多选汇总胶囊" },
  { key: "states", label: "仅叶节点与表单态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function BeamlineTreeSelectDemo() {
  const [variant, setVariant] = React.useState<VariantKey>("single");

  // Single mode state (matches screenshot 1)
  const [costCentre, setCostCentre] = React.useState<string | null>(
    "data-platform",
  );

  // Multi mode state (matches screenshot 2: Platform all 3 + EMEA = 4 chosen)
  const [announcementTargets, setAnnouncementTargets] = React.useState<
    Set<string>
  >(
    () =>
      new Set([
        "infrastructure",
        "data-platform",
        "site-reliability",
        "emea",
      ]),
  );

  // Variant 3 states
  const [leafTeam, setLeafTeam] = React.useState<string | null>(null);
  const [approver, setApprover] = React.useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={setVariant}
          ariaLabel="Beamline Tree Select 示例"
        />
      </div>

      {/* Stage container styled to echo Beamline's crisp dark/light surface */}
      <div className="rounded-2xl border border-neutral-200/90 bg-neutral-50/90 p-5 dark:border-neutral-800 dark:bg-[#0a0a0c]">
        {variant === "single" && (
          <div className="mx-auto max-w-[380px]">
            <TreeSelectField
              key="single-demo"
              mode="single"
              label="Cost centre"
              description="Where this purchase is charged."
              nodes={ORG_TREE}
              value={costCentre}
              onChange={setCostCentre}
              defaultOpen
            />
          </div>
        )}

        {variant === "multi" && (
          <div className="mx-auto max-w-[380px]">
            <TreeSelectField
              key="multi-demo"
              mode="multi"
              label="Announcement goes to"
              nodes={ORG_TREE}
              values={announcementTargets}
              onChange={setAnnouncementTargets}
              defaultOpen
            />
          </div>
        )}

        {variant === "states" && (
          <div className="mx-auto flex max-w-[380px] flex-col gap-5">
            <TreeSelectField
              key="leaves-only-demo"
              mode="single"
              label="Team"
              placeholder="A team, not a department"
              nodes={ORG_TREE}
              value={leafTeam}
              onChange={setLeafTeam}
              leavesOnly
            />
            <TreeSelectField
              key="error-sm-demo"
              mode="single"
              size="sm"
              label="Reports to"
              placeholder="Choose"
              errorText={
                approver ? undefined : "Choose who approves this budget."
              }
              nodes={ORG_TREE}
              value={approver}
              onChange={setApprover}
            />
            <TreeSelectField
              key="disabled-demo"
              mode="single"
              label="Department"
              nodes={ORG_TREE}
              value="go-to-market"
              onChange={() => {}}
              disabled
            />
          </div>
        )}
      </div>
    </div>
  );
}
