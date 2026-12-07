// 自建仿制：参考 https://reui.io/blocks/solutions/files，不是原作代码
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Download,
  FileImage,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  History,
  LayoutGrid,
  Link2,
  List,
  MoreVertical,
  PanelLeft,
  Pencil,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_ITEMS,
  OWNERS,
  formatBytes,
  makeAvatarSvg,
  type ReuiDriveItem,
  type ReuiFileType,
  type ReuiOwner,
} from "./data";

type NavSection = "drive" | "shared" | "recent" | "starred" | "bin";
type ViewMode = "list" | "grid";
type SortField = "name" | "owner" | "type" | "size" | "modified";
type SortDir = "asc" | "desc";

type ModalState =
  | null
  | { kind: "new-folder" }
  | { kind: "upload" }
  | { kind: "rename"; item: ReuiDriveItem }
  | { kind: "share"; item: ReuiDriveItem }
  | { kind: "history"; item: ReuiDriveItem }
  | { kind: "move"; item: ReuiDriveItem }
  | { kind: "storage" };

const FILE_TYPES: ReuiFileType[] = [
  "Folder",
  "PDF",
  "JSON",
  "ZIP",
  "MP4",
  "ProRes",
  "Keynote",
  "SVG",
];

function ItemIcon({ type, className = "size-4" }: { type: ReuiFileType; className?: string }) {
  switch (type) {
    case "Folder":
      return <Folder className={cn(className, "text-neutral-700 dark:text-neutral-300")} />;
    case "JSON":
      return <Code2 className={cn(className, "text-neutral-600 dark:text-neutral-400")} />;
    case "ZIP":
      return <Archive className={cn(className, "text-neutral-600 dark:text-neutral-400")} />;
    case "MP4":
    case "ProRes":
      return <Video className={cn(className, "text-neutral-600 dark:text-neutral-400")} />;
    case "SVG":
    case "PNG":
      return <FileImage className={cn(className, "text-neutral-600 dark:text-neutral-400")} />;
    default:
      return <FileText className={cn(className, "text-neutral-600 dark:text-neutral-400")} />;
  }
}

function OwnerAvatar({ owner, size = "md" }: { owner: ReuiOwner; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "size-4 text-[8px]" : "size-5 text-[9px]";
  if (owner.initialsOnly) {
    return (
      <span
        className={cn(
          dim,
          "inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-100 font-semibold text-neutral-600 ring-1 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700",
        )}
      >
        {owner.initials}
      </span>
    );
  }
  return (
    <img
      src={makeAvatarSvg(owner)}
      alt={owner.name}
      className={cn(dim, "shrink-0 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/15")}
    />
  );
}

function CheckboxBox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-label={label}
      aria-checked={indeterminate ? "mixed" : checked}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors",
        checked || indeterminate
          ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-300 bg-white hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-neutral-500",
      )}
    >
      {checked ? (
        <Check className="size-3 stroke-[2.8]" />
      ) : indeterminate ? (
        <span className="h-0.5 w-2 rounded-full bg-current" />
      ) : null}
    </button>
  );
}

export default function ReuiDriveExplorerDemo() {
  const [items, setItems] = useState<ReuiDriveItem[]>(INITIAL_ITEMS);
  const [navSection, setNavSection] = useState<NavSection>("drive");
  const [currentFolderId, setCurrentFolderId] = useState<string>("root");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(["root", "folder-client-deliverables"]),
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ReuiFileType>("all");
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    owner: true,
    type: true,
    size: true,
    modified: true,
  });
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [modalInput, setModalInput] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [addedStorageGB, setAddedStorageGB] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimer = useRef<number | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Folder lookup map for tree & breadcrumbs
  const foldersById = useMemo(() => {
    const map = new Map<string, ReuiDriveItem>();
    for (const item of items) {
      if (item.type === "Folder" && !item.trashed) map.set(item.id, item);
    }
    return map;
  }, [items]);

  const childFoldersMap = useMemo(() => {
    const map = new Map<string, ReuiDriveItem[]>();
    const orderRank: Record<string, number> = {
      "folder-client-deliverables": 0,
      "folder-brand-library": 1,
      "folder-spring-campaign": 2,
      "folder-studio-operations": 3,
      "folder-northwind": 0,
      "folder-harbor-coffee": 1,
    };
    for (const item of items) {
      if (item.type === "Folder" && !item.trashed) {
        const list = map.get(item.parentId) ?? [];
        list.push(item);
        map.set(item.parentId, list);
      }
    }
    for (const [, list] of map) {
      list.sort((a, b) => {
        const ra = orderRank[a.id] ?? 99;
        const rb = orderRank[b.id] ?? 99;
        return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
      });
    }
    return map;
  }, [items]);

  const breadcrumbs = useMemo(() => {
    if (navSection === "shared") return [{ id: "root", name: "My Drive" }, { id: "shared", name: "Shared" }];
    if (navSection === "recent") return [{ id: "root", name: "My Drive" }, { id: "recent", name: "Recent" }];
    if (navSection === "starred") return [{ id: "root", name: "My Drive" }, { id: "starred", name: "Starred" }];
    if (navSection === "bin") return [{ id: "root", name: "My Drive" }, { id: "bin", name: "Bin" }];

    const chain: { id: string; name: string }[] = [];
    let cursor: string | null = currentFolderId;
    const guard = new Set<string>();
    while (cursor && cursor !== "root" && !guard.has(cursor)) {
      guard.add(cursor);
      const f = foldersById.get(cursor);
      if (!f) break;
      chain.unshift({ id: f.id, name: f.name });
      cursor = f.parentId;
    }
    chain.unshift({ id: "root", name: "My Drive" });
    return chain;
  }, [navSection, currentFolderId, foldersById]);

  const currentFolderName = breadcrumbs[breadcrumbs.length - 1]?.name ?? "My Drive";

  const suggestedFolders = useMemo(() => {
    const order = [
      "folder-spring-campaign",
      "folder-client-deliverables",
      "folder-studio-operations",
      "folder-brand-library",
    ];
    return items
      .filter((i) => !i.trashed && i.type === "Folder" && i.parentId === "root" && i.suggestedFolder)
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((item) => {
      if (navSection === "bin") return !!item.trashed;
      if (item.trashed) return false;
      if (navSection === "shared") return !!item.shared;
      if (navSection === "recent") return !!item.recent;
      if (navSection === "starred") return !!item.starred;
      if (q) return true; // Search across all active items when typing
      return item.parentId === currentFolderId;
    });

    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.owner.name.toLowerCase().includes(q) ||
          i.type.toLowerCase().includes(q),
      );
    }
    if (typeFilter !== "all") {
      list = list.filter((i) => i.type === typeFilter);
    }

    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortField) {
        case "name":
          return a.name.localeCompare(b.name) * dir;
        case "owner":
          return a.owner.name.localeCompare(b.owner.name) * dir;
        case "type":
          return a.type.localeCompare(b.type) * dir;
        case "size":
          return (a.sizeBytes - b.sizeBytes) * dir;
        case "modified":
          return (a.modifiedRank - b.modifiedRank) * dir;
      }
    });
  }, [items, navSection, currentFolderId, search, typeFilter, sortField, sortDir]);

  const trashedCount = useMemo(() => items.filter((i) => i.trashed).length, [items]);
  const showSuggestedFolders =
    navSection === "drive" && currentFolderId === "root" && !search.trim() && typeFilter === "all";

  const selectedItems = useMemo(
    () => filteredItems.filter((i) => selectedIds.has(i.id)),
    [filteredItems, selectedIds],
  );
  const selectedTotalBytes = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.sizeBytes, 0),
    [selectedItems],
  );

  const allVisibleSelected =
    filteredItems.length > 0 && filteredItems.every((i) => selectedIds.has(i.id));
  const someVisibleSelected =
    selectedItems.length > 0 && !allVisibleSelected;

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const navigateToFolder = (folderId: string) => {
    setNavSection("drive");
    setCurrentFolderId(folderId);
    setSelectedIds(new Set());
    setOpenRowMenuId(null);
    if (folderId !== "root") {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.add("root");
        let cur: string | undefined = folderId;
        while (cur && cur !== "root") {
          next.add(cur);
          cur = foldersById.get(cur)?.parentId;
        }
        return next;
      });
    }
  };

  const navigateToSection = (section: NavSection) => {
    setNavSection(section);
    setSelectedIds(new Set());
    setOpenRowMenuId(null);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const toggleStar = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, starred: !item.starred } : item)),
    );
  };

  const moveToTrash = (ids: string[]) => {
    const idSet = new Set(ids);
    setItems((prev) =>
      prev.map((item) => (idSet.has(item.id) ? { ...item, trashed: true } : item)),
    );
    setSelectedIds(new Set());
    setOpenRowMenuId(null);
    showToast(ids.length === 1 ? "Moved 1 item to Bin" : `Moved ${ids.length} items to Bin`);
  };

  const restoreFromTrash = (ids: string[]) => {
    const idSet = new Set(ids);
    setItems((prev) =>
      prev.map((item) => (idSet.has(item.id) ? { ...item, trashed: false } : item)),
    );
    setSelectedIds(new Set());
    setOpenRowMenuId(null);
    showToast(ids.length === 1 ? "Restored 1 item" : `Restored ${ids.length} items`);
  };

  const deleteForever = (ids: string[]) => {
    const idSet = new Set(ids);
    setItems((prev) => prev.filter((item) => !idSet.has(item.id)));
    setSelectedIds(new Set());
    setOpenRowMenuId(null);
    showToast("Deleted permanently");
  };

  const handleCreateFolder = () => {
    const name = modalInput.trim() || "Untitled folder";
    const targetParent = navSection === "drive" ? currentFolderId : "root";
    const newFolder: ReuiDriveItem = {
      id: `folder-${Date.now()}`,
      name,
      parentId: targetParent,
      type: "Folder",
      sizeBytes: 0,
      sizeLabel: "0 KB",
      itemCount: 0,
      owner: OWNERS.nora,
      modified: "Just now",
      modifiedRank: 0,
      recent: true,
    };
    setItems((prev) => [newFolder, ...prev]);
    setExpandedIds((prev) => new Set(prev).add(targetParent));
    setModal(null);
    setModalInput("");
    showToast(`Created "${name}"`);
  };

  const handleRenameSubmit = () => {
    if (!modal || modal.kind !== "rename") return;
    const nextName = modalInput.trim();
    if (!nextName) return;
    setItems((prev) =>
      prev.map((item) => (item.id === modal.item.id ? { ...item, name: nextName } : item)),
    );
    setModal(null);
    setModalInput("");
    showToast(`Renamed to "${nextName}"`);
  };

  const handleMoveItem = (targetParentId: string) => {
    if (!modal || modal.kind !== "move") return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === modal.item.id ? { ...item, parentId: targetParentId } : item,
      ),
    );
    const destName =
      targetParentId === "root" ? "My Drive" : foldersById.get(targetParentId)?.name ?? "Folder";
    setModal(null);
    showToast(`Moved "${modal.item.name}" to ${destName}`);
  };

  const simulateUpload = (sampleName: string, type: ReuiFileType, sizeBytes: number) => {
    if (uploadProgress !== null) return;
    setUploadProgress(15);
    let pct = 15;
    const timer = window.setInterval(() => {
      pct += 28;
      if (pct >= 100) {
        window.clearInterval(timer);
        setUploadProgress(null);
        const targetParent = navSection === "drive" ? currentFolderId : "root";
        const newFile: ReuiDriveItem = {
          id: `file-${Date.now()}`,
          name: sampleName,
          parentId: targetParent,
          type,
          sizeBytes,
          sizeLabel: formatBytes(sizeBytes),
          owner: OWNERS.nora,
          modified: "Just now",
          modifiedRank: 0,
          recent: true,
        };
        setItems((prev) => [newFile, ...prev]);
        setAddedStorageGB((g) => g + Math.max(0.01, sizeBytes / 1024 ** 3));
        setModal(null);
        showToast(`Uploaded "${sampleName}"`);
      } else {
        setUploadProgress(pct);
      }
    }, 120);
  };

  const usedTB = 1.77 + addedStorageGB / 1024;
  const usedPct = Math.min(99, Math.floor((usedTB / 2.0) * 100));

  const renderTreeNodes = (parentId: string, depth: number) => {
    const children = childFoldersMap.get(parentId) ?? [];
    return children.map((folder) => {
      const subChildren = childFoldersMap.get(folder.id) ?? [];
      const hasChildren = subChildren.length > 0;
      const isExpanded = expandedIds.has(folder.id);
      const isActive = navSection === "drive" && currentFolderId === folder.id;
      return (
        <div key={folder.id}>
          <div
            className={cn(
              "group flex h-8 cursor-pointer items-center gap-1 rounded-md pr-2 text-[13px] transition-colors",
              isActive
                ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800/90 dark:text-neutral-50"
                : "text-neutral-700 hover:bg-neutral-100/70 dark:text-neutral-300 dark:hover:bg-neutral-800/50",
            )}
            style={{ paddingLeft: `${depth * 14 + 6}px` }}
            onClick={() => navigateToFolder(folder.id)}
          >
            {hasChildren ? (
              <button
                type="button"
                aria-label={isExpanded ? `Collapse ${folder.name}` : `Expand ${folder.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(folder.id);
                }}
                className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                {isExpanded ? (
                  <ChevronDown className="size-3.5" />
                ) : (
                  <ChevronRight className="size-3.5" />
                )}
              </button>
            ) : (
              <span className="inline-block size-4 shrink-0" />
            )}
            <Folder className="size-3.5 shrink-0 text-neutral-600 dark:text-neutral-400" />
            <span className="truncate">{folder.name}</span>
          </div>
          <AnimatePresence initial={false}>
            {hasChildren && isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="overflow-hidden"
              >
                {renderTreeNodes(folder.id, depth + 1)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="size-3 text-neutral-400" />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-3 text-neutral-700 dark:text-neutral-200" />
    ) : (
      <ArrowDown className="size-3 text-neutral-700 dark:text-neutral-200" />
    );
  };

  const renderRowMenu = (item: ReuiDriveItem) => {
    if (openRowMenuId !== item.id) return null;
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-full right-0 z-30 mt-1 w-44 rounded-lg border border-neutral-200 bg-white py-1 text-[13px] shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
      >
        {navSection === "bin" ? (
          <>
            <button
              type="button"
              onClick={() => restoreFromTrash([item.id])}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="size-3.5" />
              Restore
            </button>
            <button
              type="button"
              onClick={() => deleteForever([item.id])}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="size-3.5" />
              Delete Permanently
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                setShareEmail("");
                setModal({ kind: "share", item });
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Share2 className="size-3.5 text-neutral-500" />
              Share
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                showToast(`Link copied for "${item.name}"`);
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Link2 className="size-3.5 text-neutral-500" />
              Copy Link
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                setModalInput(item.name);
                setModal({ kind: "rename", item });
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Pencil className="size-3.5 text-neutral-500" />
              Rename
            </button>
            <button
              type="button"
              onClick={() => {
                toggleStar(item.id);
                setOpenRowMenuId(null);
                showToast(item.starred ? `Removed star from "${item.name}"` : `Starred "${item.name}"`);
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Star className={cn("size-3.5", item.starred ? "fill-amber-400 text-amber-400" : "text-neutral-500")} />
              {item.starred ? "Unstar" : "Star"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                setModal({ kind: "move", item });
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <FolderInput className="size-3.5 text-neutral-500" />
              Move
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                setModal({ kind: "history", item });
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <History className="size-3.5 text-neutral-500" />
              Version History
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenRowMenuId(null);
                showToast(`Downloading "${item.name}" (${item.sizeLabel})`);
              }}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Download className="size-3.5 text-neutral-500" />
              Download
            </button>
            <div className="my-1 h-px bg-neutral-200 dark:bg-neutral-800" />
            <button
              type="button"
              onClick={() => moveToTrash([item.id])}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="size-3.5" />
              Move To Trash
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <div
      onClick={() => {
        if (openRowMenuId) setOpenRowMenuId(null);
        if (typeMenuOpen) setTypeMenuOpen(false);
        if (viewMenuOpen) setViewMenuOpen(false);
      }}
      className="@container relative flex h-[600px] w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xs select-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
    >
      {/* Top Application Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-neutral-200 px-3.5 py-2.5 dark:border-neutral-800">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarOpen((v) => !v)}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-100 @[700px]:hidden dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <PanelLeft className="size-3.5" />
          </button>
          <div className="min-w-0">
            <div className="truncate text-[14px] leading-tight font-semibold text-neutral-950 dark:text-neutral-50">
              ReUI Drive
            </div>
            <div className="truncate text-[11px] leading-tight text-neutral-500 dark:text-neutral-400">
              Shared studio files and folders
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setModalInput("");
              setModal({ kind: "new-folder" });
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <FolderPlus className="size-3.5" />
            <span className="hidden @[420px]:inline">New Folder</span>
          </button>
          <button
            type="button"
            onClick={() => setModal({ kind: "upload" })}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <Upload className="size-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </header>

      {/* Main Split Area */}
      <div className="flex min-h-0 flex-1">
        {/* Left Sidebar */}
        <aside
          className={cn(
            "flex shrink-0 flex-col border-r border-neutral-200 bg-white transition-all dark:border-neutral-800 dark:bg-neutral-950",
            sidebarOpen
              ? "w-[176px] @[700px]:w-[204px] @[900px]:w-[228px]"
              : "hidden @[700px]:flex @[700px]:w-[204px] @[900px]:w-[228px]",
          )}
        >
          {/* Folder Tree */}
          <div className="flex-1 overflow-y-auto p-2">
            <div
              onClick={() => navigateToFolder("root")}
              className={cn(
                "flex h-8 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[13px] transition-colors",
                navSection === "drive" && currentFolderId === "root"
                  ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800/90 dark:text-neutral-50"
                  : "text-neutral-700 hover:bg-neutral-100/70 dark:text-neutral-300 dark:hover:bg-neutral-800/50",
              )}
            >
              <button
                type="button"
                aria-label={expandedIds.has("root") ? "Collapse My Drive" : "Expand My Drive"}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand("root");
                }}
                className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-neutral-400 hover:text-neutral-700"
              >
                {expandedIds.has("root") ? (
                  <ChevronDown className="size-3.5" />
                ) : (
                  <ChevronRight className="size-3.5" />
                )}
              </button>
              <Folder className="size-3.5 shrink-0 text-neutral-700 dark:text-neutral-300" />
              <span className="truncate">My Drive</span>
            </div>
            {expandedIds.has("root") && <div className="mt-0.5 space-y-0.5">{renderTreeNodes("root", 1)}</div>}
          </div>

          {/* Quick Views */}
          <div className="space-y-0.5 border-t border-neutral-200 p-2 dark:border-neutral-800">
            {(
              [
                { id: "shared", label: "Shared With Me", icon: Users },
                { id: "recent", label: "Recent", icon: Clock },
                { id: "starred", label: "Starred", icon: Star },
                { id: "bin", label: "Bin", icon: Trash2, badge: trashedCount },
              ] as const
            ).map((nav) => {
              const Icon = nav.icon;
              const active = navSection === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => navigateToSection(nav.id)}
                  className={cn(
                    "flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
                    active
                      ? "bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-700 hover:bg-neutral-100/70 dark:text-neutral-300 dark:hover:bg-neutral-800/50",
                  )}
                >
                  <Icon className="size-3.5 shrink-0 text-neutral-600 dark:text-neutral-400" />
                  <span className="truncate">{nav.label}</span>
                  {"badge" in nav && nav.badge > 0 && (
                    <span className="ml-auto rounded-full bg-neutral-200 px-1.5 py-0.2 text-[10px] font-medium text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Storage Card */}
          <div className="space-y-2 border-t border-neutral-200 p-3 dark:border-neutral-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-900 dark:text-neutral-100">Storage</span>
              <span className="font-medium text-amber-500">{usedPct}% full</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
              <div
                className="h-full rounded-full bg-neutral-900 transition-all duration-300 dark:bg-neutral-100"
                style={{ width: `${usedPct}%` }}
              />
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {usedTB.toFixed(2)} TB of 2.00 TB used
            </div>
            <button
              type="button"
              onClick={() => setModal({ kind: "storage" })}
              className="w-full cursor-pointer rounded-lg border border-neutral-200 bg-white py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Get More Storage
            </button>
          </div>
        </aside>

        {/* Right Main Content */}
        <main className="flex min-w-0 flex-1 flex-col bg-white dark:bg-neutral-950">
          {/* Content Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-3.5 py-2 dark:border-neutral-800">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-[13px]">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <div key={crumb.id} className="flex min-w-0 items-center gap-1">
                    {idx > 0 && <ChevronRight className="size-3.5 shrink-0 text-neutral-400" />}
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => {
                        if (crumb.id === "root") navigateToFolder("root");
                        else navigateToFolder(crumb.id);
                      }}
                      className={cn(
                        "truncate rounded px-1 py-0.5 transition-colors",
                        isLast
                          ? "font-medium text-neutral-900 dark:text-neutral-100"
                          : "cursor-pointer text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
                      )}
                    >
                      {crumb.name}
                    </button>
                  </div>
                );
              })}
            </nav>

            {/* Controls: Search, Type Filter, View Toggle, View Columns */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search files"
                  className="h-7.5 w-32 rounded-lg border border-neutral-200 bg-white pr-6 pl-7.5 text-xs text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 @[760px]:w-44 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-neutral-500"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-neutral-600"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>

              {/* Type Filter */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setTypeMenuOpen((v) => !v);
                    setViewMenuOpen(false);
                  }}
                  className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <span>{typeFilter === "all" ? "All types" : typeFilter}</span>
                  <ChevronDown className="size-3 text-neutral-400" />
                </button>
                {typeMenuOpen && (
                  <div className="absolute top-full right-0 z-30 mt-1 w-32 rounded-lg border border-neutral-200 bg-white py-1 text-xs shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                    <button
                      type="button"
                      onClick={() => {
                        setTypeFilter("all");
                        setTypeMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span>All types</span>
                      {typeFilter === "all" && <Check className="size-3" />}
                    </button>
                    {FILE_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setTypeFilter(t);
                          setTypeMenuOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span>{t}</span>
                        {typeFilter === t && <Check className="size-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* List / Grid Segmented Toggle */}
              <div className="inline-flex h-7.5 items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-700 dark:bg-neutral-900">
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors",
                    viewMode === "list"
                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200",
                  )}
                >
                  <List className="size-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors",
                    viewMode === "grid"
                      ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-neutral-50"
                      : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200",
                  )}
                >
                  <LayoutGrid className="size-3.5" />
                </button>
              </div>

              {/* View Columns Popover */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setViewMenuOpen((v) => !v);
                    setTypeMenuOpen(false);
                  }}
                  className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <SlidersHorizontal className="size-3" />
                  <span>View</span>
                </button>
                {viewMenuOpen && (
                  <div className="absolute top-full right-0 z-30 mt-1 w-40 rounded-lg border border-neutral-200 bg-white py-1 text-xs shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
                    <div className="border-b border-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500 dark:border-neutral-800">
                      Toggle columns
                    </div>
                    {(["owner", "type", "size", "modified"] as const).map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() =>
                          setVisibleCols((prev) => ({ ...prev, [col]: !prev[col] }))
                        }
                        className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left capitalize hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span>{col}</span>
                        {visibleCols[col] && <Check className="size-3 text-neutral-900 dark:text-neutral-100" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Multi-Select Batch Action Bar */}
          <AnimatePresence initial={false}>
            {selectedItems.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="overflow-hidden border-b border-neutral-200 bg-neutral-50/80 dark:border-neutral-800 dark:bg-neutral-900/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {selectedItems.length} selected
                    </span>
                    <span className="text-neutral-500">{formatBytes(selectedTotalBytes)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {navSection === "bin" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => restoreFromTrash(selectedItems.map((i) => i.id))}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <RotateCcw className="size-3" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteForever(selectedItems.map((i) => i.id))}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-red-50 px-2.5 font-medium text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
                        >
                          <Trash2 className="size-3" />
                          Delete Forever
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            showToast(`Downloading ${selectedItems.length} items`);
                            setSelectedIds(new Set());
                          }}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <Download className="size-3" />
                          Download
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShareEmail("");
                            setModal({ kind: "share", item: selectedItems[0] });
                          }}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <Share2 className="size-3" />
                          Share
                        </button>
                        <button
                          type="button"
                          onClick={() => moveToTrash(selectedItems.map((i) => i.id))}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-red-50 px-2.5 font-medium text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
                        >
                          <Trash2 className="size-3" />
                          Remove
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="h-7 cursor-pointer rounded-md px-2 font-medium text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3">
            {/* Suggested Folders Band */}
            {showSuggestedFolders && suggestedFolders.length > 0 && (
              <section className="mb-4">
                <h4 className="mb-2 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Suggested Folders
                </h4>
                <div className="grid grid-cols-1 gap-2 @[460px]:grid-cols-2 @[780px]:grid-cols-3">
                  {suggestedFolders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => navigateToFolder(folder.id)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-neutral-200 bg-white p-2.5 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-700 dark:hover:bg-neutral-900"
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200/80 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800">
                        <Folder className="size-4 text-neutral-700 dark:text-neutral-300" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                          {folder.name}
                        </div>
                        <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {folder.sizeLabel} · {folder.itemCount ?? 0} items
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {filteredItems.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center py-10 text-center">
                <div className="relative mb-3 flex size-14 items-center justify-center">
                  <div className="absolute -translate-x-1.5 -translate-y-1.5 -rotate-6 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900">
                    <Folder className="size-6 text-neutral-300 dark:text-neutral-700" />
                  </div>
                  <div className="relative rounded-xl border border-neutral-200 bg-white p-3 shadow-xs dark:border-neutral-700 dark:bg-neutral-900">
                    <Folder className="size-6 text-neutral-500 dark:text-neutral-400" />
                  </div>
                </div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {search ? "No Matching Files" : "Folder Is Empty"}
                </div>
                <p className="mt-1 max-w-[240px] text-xs text-neutral-500 dark:text-neutral-400">
                  {search
                    ? "Try a different keyword or clear the file type filter."
                    : "Upload files or move them here from another folder."}
                </p>
                {!search && navSection !== "bin" && (
                  <button
                    type="button"
                    onClick={() => setModal({ kind: "upload" })}
                    className="mt-4 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950"
                  >
                    <Upload className="size-3.5" />
                    Upload Files
                  </button>
                )}
              </div>
            ) : (
              <section>
                {showSuggestedFolders && (
                  <h4 className="mb-1.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    Suggested Files
                  </h4>
                )}

                {viewMode === "list" ? (
                  /* DataGrid List View */
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                          <th className="w-8 py-2 pr-2 pl-1 font-normal">
                            <CheckboxBox
                              checked={allVisibleSelected}
                              indeterminate={someVisibleSelected}
                              onChange={toggleSelectAll}
                              label="Select all"
                            />
                          </th>
                          <th className="py-2 pr-3 font-medium">
                            <button
                              type="button"
                              onClick={() => toggleSort("name")}
                              className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                            >
                              <span>Name</span>
                              {renderSortIcon("name")}
                            </button>
                          </th>
                          {visibleCols.owner && (
                            <th className="py-2 pr-3 font-medium">
                              <button
                                type="button"
                                onClick={() => toggleSort("owner")}
                                className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                              >
                                <span>Owner</span>
                                {renderSortIcon("owner")}
                              </button>
                            </th>
                          )}
                          {visibleCols.type && (
                            <th className="py-2 pr-3 font-medium">
                              <button
                                type="button"
                                onClick={() => toggleSort("type")}
                                className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                              >
                                <span>Type</span>
                                {renderSortIcon("type")}
                              </button>
                            </th>
                          )}
                          {visibleCols.size && (
                            <th className="py-2 pr-3 font-medium">
                              <button
                                type="button"
                                onClick={() => toggleSort("size")}
                                className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                              >
                                <span>Size</span>
                                {renderSortIcon("size")}
                              </button>
                            </th>
                          )}
                          {visibleCols.modified && (
                            <th className="py-2 pr-2 font-medium">
                              <button
                                type="button"
                                onClick={() => toggleSort("modified")}
                                className="inline-flex cursor-pointer items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100"
                              >
                                <span>Modified</span>
                                {renderSortIcon("modified")}
                              </button>
                            </th>
                          )}
                          <th className="w-8 py-2" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                        {filteredItems.map((item) => {
                          const selected = selectedIds.has(item.id);
                          return (
                            <tr
                              key={item.id}
                              onClick={() => {
                                if (item.type === "Folder" && !item.trashed) {
                                  navigateToFolder(item.id);
                                } else {
                                  setModal({ kind: "history", item });
                                }
                              }}
                              className={cn(
                                "group cursor-pointer transition-colors",
                                selected
                                  ? "bg-neutral-100/80 dark:bg-neutral-800/50"
                                  : "hover:bg-neutral-50/90 dark:hover:bg-neutral-900/70",
                              )}
                            >
                              <td className="py-2.5 pr-2 pl-1">
                                <CheckboxBox
                                  checked={selected}
                                  onChange={() => toggleSelect(item.id)}
                                  label={`Select ${item.name}`}
                                />
                              </td>
                              <td className="py-2.5 pr-3">
                                <div className="flex items-center gap-2">
                                  <ItemIcon type={item.type} className="size-4 shrink-0" />
                                  <span className="truncate font-medium text-neutral-900 dark:text-neutral-100">
                                    {item.name}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={item.starred ? `Unstar ${item.name}` : `Star ${item.name}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleStar(item.id);
                                    }}
                                    className={cn(
                                      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded p-0.5 transition-opacity",
                                      item.starred
                                        ? "opacity-100"
                                        : "opacity-0 group-hover:opacity-100",
                                    )}
                                  >
                                    <Star
                                      className={cn(
                                        "size-3.5",
                                        item.starred
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-neutral-400 hover:text-amber-400",
                                      )}
                                    />
                                  </button>
                                </div>
                              </td>
                              {visibleCols.owner && (
                                <td className="py-2.5 pr-3 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <OwnerAvatar owner={item.owner} />
                                    <span className="text-xs text-neutral-700 dark:text-neutral-300">
                                      {item.owner.name}
                                    </span>
                                  </div>
                                </td>
                              )}
                              {visibleCols.type && (
                                <td className="py-2.5 pr-3 whitespace-nowrap">
                                  <span className="inline-flex rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                                    {item.type}
                                  </span>
                                </td>
                              )}
                              {visibleCols.size && (
                                <td className="py-2.5 pr-3 whitespace-nowrap">
                                  <div className="text-xs text-neutral-900 dark:text-neutral-100">
                                    {item.sizeLabel}
                                  </div>
                                  {item.itemCount !== undefined && (
                                    <div className="text-[11px] text-neutral-400">
                                      {item.itemCount} items
                                    </div>
                                  )}
                                </td>
                              )}
                              {visibleCols.modified && (
                                <td className="py-2.5 pr-2 whitespace-nowrap">
                                  <div className="text-xs text-neutral-900 dark:text-neutral-100">
                                    {item.modified}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-neutral-500">
                                    <OwnerAvatar owner={item.owner} size="sm" />
                                    <span>{item.owner.name}</span>
                                  </div>
                                </td>
                              )}
                              <td className="relative py-2.5 text-right">
                                <button
                                  type="button"
                                  aria-label={`Actions for ${item.name}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenRowMenuId((cur) => (cur === item.id ? null : item.id));
                                  }}
                                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                                >
                                  <MoreVertical className="size-3.5" />
                                </button>
                                {renderRowMenu(item)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* 4-Column Card Grid View */
                  <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-2 @[700px]:grid-cols-3 @[920px]:grid-cols-4">
                    {filteredItems.map((item) => {
                      const selected = selectedIds.has(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (item.type === "Folder" && !item.trashed) {
                              navigateToFolder(item.id);
                            } else {
                              setModal({ kind: "history", item });
                            }
                          }}
                          className={cn(
                            "group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white transition-all dark:bg-neutral-900/60",
                            selected
                              ? "border-neutral-900 ring-1 ring-neutral-900/15 dark:border-neutral-200"
                              : "border-neutral-200 hover:border-neutral-300 hover:shadow-xs dark:border-neutral-800 dark:hover:border-neutral-700",
                          )}
                        >
                          {/* Top Preview Box */}
                          <div className="relative flex h-24 items-center justify-center bg-neutral-50/90 dark:bg-neutral-900">
                            <div className="absolute top-2.5 left-2.5">
                              <CheckboxBox
                                checked={selected}
                                onChange={() => toggleSelect(item.id)}
                                label={`Select ${item.name}`}
                              />
                            </div>
                            <div className="absolute top-2 right-2">
                              <button
                                type="button"
                                aria-label={`Actions for ${item.name}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenRowMenuId((cur) => (cur === item.id ? null : item.id));
                                }}
                                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-neutral-200/70 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                              >
                                <MoreVertical className="size-3.5" />
                              </button>
                              {renderRowMenu(item)}
                            </div>
                            <span className="inline-flex size-10 items-center justify-center rounded-xl border border-neutral-200/90 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-800">
                              <ItemIcon type={item.type} className="size-4.5" />
                            </span>
                          </div>

                          {/* Card Middle Meta */}
                          <div className="flex flex-1 flex-col gap-2 px-3 py-2.5">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                                {item.name}
                              </span>
                              {item.starred && (
                                <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                              <span className="rounded border border-neutral-200 px-1.5 py-0.2 text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
                                {item.type}
                              </span>
                              <span className="truncate">
                                {item.sizeLabel}
                                {item.itemCount !== undefined ? ` · ${item.itemCount} items` : ""}
                              </span>
                            </div>
                          </div>

                          {/* Card Footer */}
                          <div className="flex items-center justify-between gap-2 border-t border-neutral-100 px-3 py-2 text-[11px] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <OwnerAvatar owner={item.owner} size="sm" />
                              <span className="truncate">{item.owner.name}</span>
                            </div>
                            <span className="shrink-0">{item.modified}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </div>

      {/* In-Frame Modal Overlay (never global Radix Dialog) */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setModal(null)}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[3px] dark:bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-xl border border-neutral-200 bg-white p-4 shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
            >
              {modal.kind === "new-folder" && (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
                        New Folder
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Creates a folder inside {currentFolderName}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="cursor-pointer rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3.5 space-y-1.5">
                    <label className="block text-xs font-medium text-neutral-800 dark:text-neutral-200">
                      Name
                    </label>
                    <input
                      type="text"
                      value={modalInput}
                      onChange={(e) => setModalInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCreateFolder();
                      }}
                      placeholder="Untitled folder"
                      className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                    />
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="h-8 cursor-pointer rounded-lg border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateFolder}
                      className="h-8 cursor-pointer rounded-lg bg-neutral-900 px-3.5 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950"
                    >
                      Create
                    </button>
                  </div>
                </div>
              )}

              {modal.kind === "upload" && (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">
                        Upload to {currentFolderName}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Choose a studio sample file or pick from disk.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="cursor-pointer rounded p-1 text-neutral-400 hover:bg-neutral-100"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  {uploadProgress !== null ? (
                    <div className="my-5 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium">Uploading asset…</span>
                        <span className="text-neutral-500">{uploadProgress}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                        <div
                          className="h-full rounded-full bg-neutral-900 transition-all dark:bg-neutral-100"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3.5 space-y-2">
                      {(
                        [
                          { name: "Q4 Design Roadmap.pdf", type: "PDF" as ReuiFileType, size: 14.2 * 1024 * 1024 },
                          { name: "color-scale.json", type: "JSON" as ReuiFileType, size: 48 * 1024 },
                          { name: "Showreel Teaser.mp4", type: "MP4" as ReuiFileType, size: 1.8 * 1024 ** 3 },
                        ]
                      ).map((sample) => (
                        <button
                          key={sample.name}
                          type="button"
                          onClick={() => simulateUpload(sample.name, sample.type, sample.size)}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-neutral-200 px-3 py-2 text-left text-xs hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/70"
                        >
                          <div className="flex items-center gap-2">
                            <ItemIcon type={sample.type} className="size-4" />
                            <span className="font-medium">{sample.name}</span>
                          </div>
                          <span className="text-neutral-400">{formatBytes(sample.size)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modal.kind === "rename" && (
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="text-sm font-semibold">Rename Item</h3>
                    <button type="button" onClick={() => setModal(null)} className="cursor-pointer text-neutral-400">
                      <X className="size-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={modalInput}
                    onChange={(e) => setModalInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleRenameSubmit();
                    }}
                    className="mt-3 h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-950"
                  />
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setModal(null)}
                      className="h-8 cursor-pointer rounded-lg border border-neutral-200 px-3 text-xs font-medium dark:border-neutral-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleRenameSubmit}
                      className="h-8 cursor-pointer rounded-lg bg-neutral-900 px-3.5 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}

              {modal.kind === "share" && (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">Share “{modal.item.name}”</h3>
                      <p className="mt-0.5 text-xs text-neutral-500">Invite teammates to collaborate.</p>
                    </div>
                    <button type="button" onClick={() => setModal(null)} className="cursor-pointer text-neutral-400">
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    <input
                      type="email"
                      value={shareEmail}
                      onChange={(e) => setShareEmail(e.target.value)}
                      placeholder="name@studio.co"
                      className="h-8 flex-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs outline-none dark:border-neutral-700 dark:bg-neutral-950"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const target = shareEmail.trim() || "team@studio.co";
                        setItems((prev) =>
                          prev.map((i) => (i.id === modal.item.id ? { ...i, shared: true } : i)),
                        );
                        setModal(null);
                        showToast(`Invited ${target}`);
                      }}
                      className="h-8 cursor-pointer rounded-lg bg-neutral-900 px-3 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
                    >
                      Invite
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3 dark:border-neutral-800">
                    <div className="flex items-center gap-2 text-xs">
                      <OwnerAvatar owner={modal.item.owner} />
                      <span>{modal.item.owner.name} (Owner)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setModal(null);
                        showToast("Share link copied");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300"
                    >
                      <Link2 className="size-3" />
                      Copy Link
                    </button>
                  </div>
                </div>
              )}

              {modal.kind === "history" && (
                <div>
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">{modal.item.name}</h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {modal.item.type} · {modal.item.sizeLabel} · Owned by {modal.item.owner.name}
                      </p>
                    </div>
                    <button type="button" onClick={() => setModal(null)} className="cursor-pointer text-neutral-400">
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
                    <div className="text-[11px] font-medium text-neutral-500">Version History</div>
                    {(
                      modal.item.versions ?? [
                        { version: "v1", date: modal.item.modified, by: modal.item.owner.name, note: "Latest uploaded revision" },
                      ]
                    ).map((v) => (
                      <div
                        key={v.version}
                        className="flex items-start justify-between rounded-lg border border-neutral-100 bg-neutral-50/70 px-2.5 py-2 text-xs dark:border-neutral-800 dark:bg-neutral-800/40"
                      >
                        <div>
                          <div className="font-medium">
                            {v.version} · {v.by}
                          </div>
                          <div className="text-[11px] text-neutral-500">{v.note}</div>
                        </div>
                        <span className="shrink-0 text-[11px] text-neutral-400">{v.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {modal.kind === "move" && (
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="text-sm font-semibold">Move “{modal.item.name}”</h3>
                    <button type="button" onClick={() => setModal(null)} className="cursor-pointer text-neutral-400">
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3 max-h-48 space-y-1 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => handleMoveItem("root")}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <Folder className="size-3.5" />
                      <span>My Drive</span>
                    </button>
                    {Array.from(foldersById.values())
                      .filter((f) => f.id !== modal.item.id)
                      .map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleMoveItem(f.id)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Folder className="size-3.5" />
                          <span className="truncate">{f.name}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {modal.kind === "storage" && (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">Studio Storage</h3>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Currently using {usedTB.toFixed(2)} TB of 2.00 TB ({usedPct}%).
                      </p>
                    </div>
                    <button type="button" onClick={() => setModal(null)} className="cursor-pointer text-neutral-400">
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-neutral-200 p-2.5 dark:border-neutral-800">
                      <div className="font-semibold">Studio 5 TB</div>
                      <div className="mt-0.5 text-[11px] text-neutral-500">$29 / month</div>
                    </div>
                    <div className="rounded-lg border border-neutral-900 bg-neutral-50 p-2.5 dark:border-neutral-200 dark:bg-neutral-800/60">
                      <div className="font-semibold">Enterprise 20 TB</div>
                      <div className="mt-0.5 text-[11px] text-neutral-500">$89 / month</div>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setModal(null);
                        showToast("Storage upgrade inquiry sent");
                      }}
                      className="h-8 cursor-pointer rounded-lg bg-neutral-900 px-3.5 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
                    >
                      Request Upgrade
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle In-Frame Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute right-4 bottom-4 z-50 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white shadow-lg dark:bg-neutral-100 dark:text-neutral-950"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
