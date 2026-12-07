import * as React from "react";
import { cn } from "@/lib/utils";
import "./tree.css";

/* 0nlyType local Collapsible & Item primitives matching the original CSS contract */
function OtCollapsible({ children, className, ...props }: React.ComponentProps<"details">) {
  return (
    <details className={cn("ot-collapse", className)} {...props}>
      {children}
    </details>
  );
}

function OtCollapsibleTrigger({
  openLabel,
  children,
  className,
  ...props
}: React.ComponentProps<"summary"> & { openLabel?: React.ReactNode }) {
  return (
    <summary className={cn("ot-collapse-trigger", className)} {...props}>
      <span className="ot-collapse-closed">{children}</span>
      <span className="ot-collapse-open">{openLabel ?? children}</span>
    </summary>
  );
}

function OtCollapsibleContent({ children, ...props }: React.ComponentProps<"div">) {
  return <div {...props}>{children}</div>;
}

function OtCollapsibleList({ children, className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul className={cn("ot-collapse-list", className)} {...props}>
      {children}
    </ul>
  );
}

function OtItem({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li className={cn("ot-item", className)} {...props}>
      {children}
    </li>
  );
}

function OtItemTitle({ children, className, ...props }: React.ComponentProps<"span">) {
  return (
    <span className={cn("ot-item-title", className)} {...props}>
      {children}
    </span>
  );
}

function OtItemActions({ children, className, ...props }: React.ComponentProps<"span">) {
  return (
    <>
      <span className="ot-item-leader" aria-hidden="true" />
      <span className={cn("ot-item-end", className)} {...props}>
        {children}
      </span>
    </>
  );
}

export type TreeNode = {
  id: string;
  label: React.ReactNode;
  children?: TreeNode[];
  value?: React.ReactNode;
  href?: string;
};

export type TreeProps = Omit<React.ComponentProps<"div">, "children"> & {
  nodes: TreeNode[];
  variant?: "branch" | "outline";
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  limit?: number;
};

type Ctx = {
  selected: string | null;
  select: (id: string) => void;
  open: Set<string>;
  toggle: (id: string, open: boolean) => void;
  limit: number;
  touched: React.RefObject<boolean>;
};

const TreeCtx = React.createContext<Ctx | null>(null);

const CONTROLS = "summary, .ot-tree-name";

export function Tree({
  nodes,
  variant = "branch",
  selected,
  defaultSelected = null,
  onSelectedChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  limit = Infinity,
  className,
  onKeyDown,
  ...props
}: TreeProps) {
  const [ownSelected, setOwnSelected] = React.useState(defaultSelected);
  const [ownOpen, setOwnOpen] = React.useState(() => new Set(defaultExpanded));
  const touched = React.useRef(false);
  const open = React.useMemo(() => (expanded ? new Set(expanded) : ownOpen), [expanded, ownOpen]);

  const ctx: Ctx = {
    selected: selected === undefined ? ownSelected : selected,
    select(id) {
      if (selected === undefined) setOwnSelected(id);
      onSelectedChange?.(id);
    },
    open,
    toggle(id, now) {
      if (open.has(id) === now) return;
      const next = new Set(open);
      if (now) next.add(id);
      else next.delete(id);
      if (!expanded) setOwnOpen(next);
      onExpandedChange?.([...next]);
    },
    limit,
    touched,
  };

  function walk(e: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(e);
    const at = e.target as HTMLElement;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !at.matches(CONTROLS)) return;
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>(CONTROLS)].filter((el) =>
      typeof el.checkVisibility === "function" ? el.checkVisibility() : el.offsetParent !== null,
    );
    const i = all.indexOf(at);
    const rtl = getComputedStyle(at).direction === "rtl";
    const key = rtl ? (({ ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" } as Record<string, string>)[e.key] ?? e.key) : e.key;
    const folder = at.localName === "summary" ? (at.parentElement as HTMLDetailsElement) : null;
    let to: HTMLElement | null | undefined;
    if (key === "ArrowDown") to = all[i + 1];
    else if (key === "ArrowUp") to = all[i - 1];
    else if (key === "Home") to = all[0];
    else if (key === "End") to = all.at(-1);
    else if (key === "ArrowRight" && folder) {
      if (!folder.open) folder.open = true;
      else to = all[i + 1];
    } else if (key === "ArrowLeft") {
      if (folder?.open) folder.open = false;
      else to = (folder ?? at).parentElement?.closest("details")?.querySelector<HTMLElement>(":scope > summary");
    } else return;
    e.preventDefault();
    to?.focus();
  }

  return (
    <TreeCtx.Provider value={ctx}>
      <div
        data-slot="tree"
        data-variant={variant === "branch" ? undefined : variant}
        className={cn("ot-tree", className)}
        onKeyDown={walk}
        onPointerDownCapture={() => void (touched.current = true)}
        onKeyDownCapture={() => void (touched.current = true)}
        {...props}
      >
        <Branch nodes={nodes} />
      </div>
    </TreeCtx.Provider>
  );
}

function Branch({ nodes }: { nodes: TreeNode[] }) {
  const { limit } = React.useContext(TreeCtx)!;
  const cut = nodes.length > limit ? Math.max(1, limit) : nodes.length;
  const rest = nodes.slice(cut);
  return (
    <ul className="ot-tree-list">
      {nodes.slice(0, cut).map((n, idx) => (
        <Node key={n.id} node={n} index={idx + 1} />
      ))}
      {rest.length ? (
        <li className="ot-tree-tail" style={{ "--otct-i": cut + 1 } as React.CSSProperties}>
          <OtCollapsible>
            <OtCollapsibleTrigger openLabel={`Hide these ${rest.length}`}>and {rest.length} more</OtCollapsibleTrigger>
            <OtCollapsibleContent>
              <OtCollapsibleList>
                {rest.map((n, idx) => (
                  <Node key={n.id} node={n} index={idx + 1} />
                ))}
              </OtCollapsibleList>
            </OtCollapsibleContent>
          </OtCollapsible>
        </li>
      ) : null}
    </ul>
  );
}

function Node({ node, index }: { node: TreeNode; index: number }) {
  const { selected, select, open, toggle, touched } = React.useContext(TreeCtx)!;
  const [arriving, setArriving] = React.useState(false);
  const end = node.value === undefined ? null : <OtItemActions>{node.value}</OtItemActions>;
  const itemStyle = { "--otct-i": index } as React.CSSProperties;

  if (!node.children) {
    const current = selected === node.id;
    const name = <OtItemTitle>{node.label}</OtItemTitle>;
    return (
      <OtItem className="ot-tree-node ot-tree-row" data-kind="leaf" data-selected={current ? "" : undefined} style={itemStyle}>
        {node.href ? (
          <a
            className="ot-tree-name"
            href={node.href}
            aria-current={current ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              select(node.id);
            }}
          >
            {name}
          </a>
        ) : (
          <button type="button" className="ot-tree-name" aria-current={current ? "true" : undefined} onClick={() => select(node.id)}>
            {name}
          </button>
        )}
        {end}
      </OtItem>
    );
  }

  const n = node.children.length;
  return (
    <li className="ot-tree-node" data-kind="folder" style={itemStyle}>
      <details
        className="ot-tree-folder"
        open={open.has(node.id)}
        data-arriving={arriving ? "" : undefined}
        onToggle={(e) => {
          if (e.target !== e.currentTarget) return;
          const now = e.currentTarget.open;
          setArriving(now && touched.current);
          toggle(node.id, now);
        }}
      >
        <summary className="ot-tree-row">
          <OtItemTitle>
            {node.label}
            <sup className="ot-tree-count" aria-hidden="true">
              {n}
            </sup>
            <span className="ot-sr">, {n === 1 ? "1 item" : `${n} items`}</span>
          </OtItemTitle>
          {end}
        </summary>
        {n ? <Branch nodes={node.children} /> : <p className="ot-tree-empty">Empty</p>}
      </details>
    </li>
  );
}
