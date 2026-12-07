// 自建仿制：参考 https://bencho.dev/blocks/tree-view，不是原作代码
// 核心实现：多级文件树平滑滑移折叠、旋转箭头、开/合文件夹图标切换、展开分支垂直引导线、选中项滑动胶囊与缩进/圆角/边框/引导线参数调节。
import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, File, Folder, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface TreeNode {
  id: string;
  name: string;
  type: "folder" | "file";
  children?: TreeNode[];
}

const TREE_DATA: TreeNode[] = [
  {
    id: "project",
    name: "Project",
    type: "folder",
    children: [
      {
        id: "brand",
        name: "Brand",
        type: "folder",
        children: [
          { id: "logo", name: "Logo.svg", type: "file" },
          { id: "tokens", name: "Tokens.json", type: "file" },
          { id: "guidelines", name: "Guidelines.md", type: "file" },
        ],
      },
      {
        id: "components",
        name: "Components",
        type: "folder",
        children: [
          { id: "button", name: "Button.tsx", type: "file" },
          { id: "dropdown", name: "Dropdown.tsx", type: "file" },
          { id: "tooltip", name: "Tooltip.tsx", type: "file" },
        ],
      },
      {
        id: "readme",
        name: "README.md",
        type: "file",
      },
    ],
  },
];

interface TreeBranchProps {
  nodes: TreeNode[];
  depth: number;
  expanded: Set<string>;
  selectedId: string;
  showGuides: boolean;
  indent: number;
  selectionGroupId: string;
  onToggleFolder: (id: string) => void;
  onSelectFile: (id: string) => void;
}

function TreeBranch({
  nodes,
  depth,
  expanded,
  selectedId,
  showGuides,
  indent,
  selectionGroupId,
  onToggleFolder,
  onSelectFile,
}: TreeBranchProps) {
  return (
    <ul role={depth === 0 ? "tree" : "group"} className="flex flex-col gap-0.5">
      {nodes.map((node) => {
        const isFolder = node.type === "folder";
        const isOpen = isFolder && expanded.has(node.id);
        const isSelected = !isFolder && selectedId === node.id;

        return (
          <li
            key={node.id}
            role="treeitem"
            aria-expanded={isFolder ? isOpen : undefined}
            aria-selected={isSelected}
            className="select-none"
          >
            <button
              type="button"
              onClick={() => {
                if (isFolder) {
                  onToggleFolder(node.id);
                } else {
                  onSelectFile(node.id);
                }
              }}
              className={cn(
                "group relative flex w-full cursor-pointer items-center gap-2 rounded-full py-[7px] pr-3.5 text-left text-[14px] leading-5 transition-colors",
                "focus-visible:outline-2 focus-visible:outline-neutral-900/20 dark:focus-visible:outline-white/20",
                isSelected
                  ? "font-medium text-neutral-950 dark:text-white"
                  : "font-normal text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
              )}
              style={{
                paddingLeft: isFolder ? 8 : 26,
              }}
            >
              {isSelected && (
                <motion.span
                  layoutId={`bencho-tree-pill-${selectionGroupId}`}
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-neutral-100 dark:bg-white/10"
                />
              )}

              {!isSelected && (
                <span className="pointer-events-none absolute inset-0 rounded-full bg-neutral-100/0 transition-colors group-hover:bg-neutral-100/60 dark:group-hover:bg-white/[0.05]" />
              )}

              {isFolder && (
                <motion.span
                  animate={{ rotate: isOpen ? 90 : 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 flex size-3.5 shrink-0 items-center justify-center text-neutral-400 transition-colors group-hover:text-neutral-600 dark:text-neutral-500 dark:group-hover:text-neutral-300"
                >
                  <ChevronRight className="size-3.5" strokeWidth={1.8} />
                </motion.span>
              )}

              <span
                className={cn(
                  "relative z-10 flex size-[18px] shrink-0 items-center justify-center transition-colors",
                  isSelected
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-500 group-hover:text-neutral-700 dark:text-neutral-400 dark:group-hover:text-neutral-200",
                )}
              >
                {isFolder ? (
                  isOpen ? (
                    <FolderOpen className="size-[16px]" strokeWidth={1.6} />
                  ) : (
                    <Folder className="size-[16px]" strokeWidth={1.6} />
                  )
                ) : (
                  <File className="size-[15.5px]" strokeWidth={1.65} />
                )}
              </span>

              <span className="relative z-10 truncate">{node.name}</span>
            </button>

            {isFolder && node.children && (
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={`${node.id}-children`}
                    initial={{ height: 0, opacity: 0, y: -4 }}
                    animate={{ height: "auto", opacity: 1, y: 0 }}
                    exit={{ height: 0, opacity: 0, y: -4 }}
                    transition={{
                      height: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.18, ease: "easeOut" },
                      y: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                    }}
                    className="overflow-hidden"
                  >
                    <div
                      className="relative pt-0.5"
                      style={{ paddingLeft: indent }}
                    >
                      {showGuides && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1 bottom-2 w-px bg-neutral-200 dark:bg-neutral-800"
                          style={{ left: 14.5 }}
                        />
                      )}
                      <TreeBranch
                        nodes={node.children}
                        depth={depth + 1}
                        expanded={expanded}
                        selectedId={selectedId}
                        showGuides={showGuides}
                        indent={indent}
                        selectionGroupId={selectionGroupId}
                        onToggleFolder={onToggleFolder}
                        onSelectFile={onSelectFile}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function BenchoTreeViewDemo() {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["project", "components"]),
  );
  const [selectedId, setSelectedId] = useState<string>("button");
  const [showGuides, setShowGuides] = useState(true);
  const [showStroke, setShowStroke] = useState(false);
  const [indent, setIndent] = useState(22);
  const [corner, setCorner] = useState(20);
  const selectionGroupId = useId();

  const handleToggleFolder = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col items-center gap-5">
      {/* 主目录树白卡：与原站视觉比例一致 */}
      <div
        className={cn(
          "w-full max-w-[292px] bg-white px-4 py-4 transition-[border-color,box-shadow,border-radius] duration-200",
          "dark:bg-neutral-900",
          showStroke
            ? "border border-neutral-200/95 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-neutral-700/90"
            : "border border-transparent shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_-6px_rgba(0,0,0,0.4)]",
        )}
        style={{ borderRadius: corner }}
      >
        <TreeBranch
          nodes={TREE_DATA}
          depth={0}
          expanded={expanded}
          selectedId={selectedId}
          showGuides={showGuides}
          indent={indent}
          selectionGroupId={selectionGroupId}
          onToggleFolder={handleToggleFolder}
          onSelectFile={setSelectedId}
        />
      </div>

      {/* 原站右侧参数面板的精简交互条：Guides / Stroke / Indent / Corner */}
      <div className="flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3.5 gap-y-2 rounded-xl border border-neutral-200/80 bg-white/85 px-3.5 py-2 text-xs text-neutral-600 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-300">
        <button
          type="button"
          role="switch"
          aria-checked={showGuides}
          onClick={() => setShowGuides((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 select-none"
        >
          <span>Guides</span>
          <span
            className={cn(
              "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
              showGuides
                ? "bg-neutral-900 dark:bg-white"
                : "bg-neutral-300 dark:bg-neutral-700",
            )}
          >
            <span
              className={cn(
                "size-3 rounded-full bg-white transition-transform dark:bg-neutral-900",
                showGuides ? "translate-x-3.5" : "translate-x-0.5",
              )}
            />
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={showStroke}
          onClick={() => setShowStroke((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 select-none"
        >
          <span>Stroke</span>
          <span
            className={cn(
              "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
              showStroke
                ? "bg-neutral-900 dark:bg-white"
                : "bg-neutral-300 dark:bg-neutral-700",
            )}
          >
            <span
              className={cn(
                "size-3 rounded-full bg-white transition-transform dark:bg-neutral-900",
                showStroke ? "translate-x-3.5" : "translate-x-0.5",
              )}
            />
          </span>
        </button>

        <label className="inline-flex items-center gap-1.5">
          <span>Indent</span>
          <input
            type="range"
            min={14}
            max={30}
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="h-1 w-12 cursor-pointer accent-neutral-900 dark:accent-white"
          />
          <span className="w-7 font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
            {indent}px
          </span>
        </label>

        <label className="inline-flex items-center gap-1.5">
          <span>Corner</span>
          <input
            type="range"
            min={6}
            max={24}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="h-1 w-12 cursor-pointer accent-neutral-900 dark:accent-white"
          />
          <span className="w-7 font-mono text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
            {corner}px
          </span>
        </label>
      </div>
    </div>
  );
}
