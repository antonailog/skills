// 自建仿制：参考 https://beamline.io/components/file-manager，不是原作代码
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  List,
  Maximize2,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  RotateCcw,
  Search,
  Share2,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PHOTO_ARTWORK } from "./artwork";
import {
  INITIAL_BEAMLINE_ITEMS,
  type BeamlineItem,
  type BeamlineItemKind,
} from "./data";

type SidebarView = "my-files" | "shared" | "recent" | "starred" | "trash";
type DisplayMode = "grid" | "list";

interface ContextMenuState {
  item: BeamlineItem;
  x: number;
  y: number;
}

function formatSize(bytes: number): string {
  if (bytes <= 0) return "—";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${bytes} B`;
}

function FileTypeIcon({ kind, className = "size-4" }: { kind: BeamlineItemKind; className?: string }) {
  switch (kind) {
    case "folder":
      return <Folder className={cn(className, "text-zinc-400")} />;
    case "image":
      return <ImageIcon className={cn(className, "text-teal-400")} />;
    case "spreadsheet":
      return <FileSpreadsheet className={cn(className, "text-rose-400")} />;
    case "document":
      return <FileText className={cn(className, "text-amber-400")} />;
    case "video":
      return <Film className={cn(className, "text-sky-400")} />;
  }
}

export default function BeamlineFileManagerDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<BeamlineItem[]>(INITIAL_BEAMLINE_ITEMS);
  const [sidebarView, setSidebarView] = useState<SidebarView>("my-files");
  const [currentFolderId, setCurrentFolderId] = useState<string>("folder-photography");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("grid");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Overlays (all rendered absolute inside container)
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [detailsItemId, setDetailsItemId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Details drawer state (rename + share with every-second-invite-refused simulation)
  const [renameValue, setRenameValue] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Can view" | "Can edit">("Can view");
  const [inviteCount, setInviteCount] = useState(0);
  const [inviteError, setInviteError] = useState<string | null>(null);

  // Storage dynamic delta (in GB)
  const [extraImagesGB, setExtraImagesGB] = useState(0);
  const [extraDocsGB, setExtraDocsGB] = useState(0);

  // Toast feedback
  const [toast, setToast] = useState<{ text: string; tone?: "default" | "error" } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const showToast = (text: string, tone: "default" | "error" = "default") => {
    setToast({ text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const foldersById = useMemo(() => {
    const map = new Map<string, BeamlineItem>();
    for (const item of items) {
      if (item.kind === "folder" && !item.trashed) map.set(item.id, item);
    }
    return map;
  }, [items]);

  const topFolders = useMemo(
    () => items.filter((i) => !i.trashed && i.kind === "folder" && i.parentId === "root"),
    [items],
  );

  const trashCount = useMemo(() => items.filter((i) => i.trashed).length, [items]);

  // Build breadcrumb path for any folder id
  const getFolderPath = (folderId: string): { id: string; name: string }[] => {
    const chain: { id: string; name: string }[] = [];
    let cur: string | null = folderId;
    const guard = new Set<string>();
    while (cur && cur !== "root" && !guard.has(cur)) {
      guard.add(cur);
      const f = foldersById.get(cur);
      if (!f) break;
      chain.unshift({ id: f.id, name: f.name });
      cur = f.parentId;
    }
    chain.unshift({ id: "root", name: "My files" });
    return chain;
  };

  const breadcrumbs = useMemo(() => {
    if (sidebarView === "shared") return [{ id: "root", name: "My files" }, { id: "shared", name: "Shared" }];
    if (sidebarView === "recent") return [{ id: "root", name: "My files" }, { id: "recent", name: "Recent" }];
    if (sidebarView === "starred") return [{ id: "root", name: "My files" }, { id: "starred", name: "Starred" }];
    if (sidebarView === "trash") return [{ id: "root", name: "My files" }, { id: "trash", name: "Trash" }];
    return getFolderPath(currentFolderId);
  }, [sidebarView, currentFolderId, foldersById]);

  const activeTopFolderId = useMemo(() => {
    if (sidebarView !== "my-files") return null;
    const chain = getFolderPath(currentFolderId);
    return chain[1]?.id ?? null;
  }, [sidebarView, currentFolderId, foldersById]);

  const headerTitle = breadcrumbs[breadcrumbs.length - 1]?.name ?? "My files";

  // Items visible in current view
  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return items.filter(
        (i) =>
          !i.trashed &&
          (i.name.toLowerCase().includes(q) ||
            i.owner.toLowerCase().includes(q) ||
            i.typeLabel.toLowerCase().includes(q)),
      );
    }
    if (sidebarView === "trash") return items.filter((i) => i.trashed);
    if (sidebarView === "shared") return items.filter((i) => !i.trashed && i.shared);
    if (sidebarView === "recent") return items.filter((i) => !i.trashed && i.recent);
    if (sidebarView === "starred") return items.filter((i) => !i.trashed && i.starred);
    return items.filter((i) => !i.trashed && i.parentId === currentFolderId);
  }, [items, sidebarView, currentFolderId, search]);

  const visibleFolders = useMemo(
    () => visibleItems.filter((i) => i.kind === "folder"),
    [visibleItems],
  );
  const visibleFiles = useMemo(
    () => visibleItems.filter((i) => i.kind !== "folder"),
    [visibleItems],
  );

  // Images available for Lightbox prev/next navigation
  const galleryImages = useMemo(
    () => visibleFiles.filter((i) => i.kind === "image" && i.thumbnail),
    [visibleFiles],
  );

  const lightboxItem = useMemo(
    () => (lightboxItemId ? items.find((i) => i.id === lightboxItemId) ?? null : null),
    [items, lightboxItemId],
  );

  const detailsItem = useMemo(
    () => (detailsItemId ? items.find((i) => i.id === detailsItemId) ?? null : null),
    [items, detailsItemId],
  );

  useEffect(() => {
    if (detailsItem) {
      setRenameValue(detailsItem.name);
      setInviteEmail("");
      setInviteError(null);
    }
  }, [detailsItem?.id]);

  // Storage metrics matching screenshot (62.0GB video, 18.4GB images, 7.1GB docs = 87.5GB of 100.0GB)
  const videoGB = 62.0;
  const imagesGB = 18.4 + extraImagesGB;
  const docsGB = 7.1 + extraDocsGB;
  const totalGB = Math.min(99.5, videoGB + imagesGB + docsGB);
  const leftGB = Math.max(0.5, 100 - totalGB);

  const openFolder = (folderId: string) => {
    setSidebarView("my-files");
    setCurrentFolderId(folderId);
    setSearch("");
    setSelectedId(null);
    setContextMenu(null);
  };

  const handleItemActivate = (item: BeamlineItem) => {
    setSelectedId(item.id);
    if (item.trashed) {
      setDetailsItemId(item.id);
      return;
    }
    if (item.kind === "folder") {
      openFolder(item.id);
      return;
    }
    if (item.kind === "image" && item.thumbnail) {
      setLightboxZoomed(false);
      setLightboxItemId(item.id);
    } else {
      setDetailsItemId(item.id);
    }
  };

  const handleOpenContextMenu = (e: React.MouseEvent, item: BeamlineItem) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const menuW = 176;
    const menuH = 210;
    const x = Math.max(8, Math.min(relX, rect.width - menuW - 8));
    const y = Math.max(8, Math.min(relY, rect.height - menuH - 8));
    setSelectedId(item.id);
    setContextMenu({ item, x, y });
  };

  const toggleStar = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, starred: !i.starred } : i)));
    if (target) {
      showToast(target.starred ? `Removed star from ${target.name}` : `Starred ${target.name}`);
    }
  };

  const moveToTrash = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, trashed: true } : i)));
    if (detailsItemId === id) setDetailsItemId(null);
    if (lightboxItemId === id) setLightboxItemId(null);
    setContextMenu(null);
    if (target) showToast(`Moved ${target.name} to Trash`);
  };

  const restoreItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, trashed: false } : i)));
    setContextMenu(null);
    if (target) showToast(`Restored ${target.name}`);
  };

  const deleteForever = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (detailsItemId === id) setDetailsItemId(null);
    setContextMenu(null);
    if (target) showToast(`Deleted ${target.name} permanently`);
  };

  const emptyTrash = () => {
    setItems((prev) => prev.filter((i) => !i.trashed));
    setDetailsItemId(null);
    showToast("Trash emptied");
  };

  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim() || "Untitled folder";
    const parentId = sidebarView === "my-files" ? currentFolderId : "folder-photography";
    const created: BeamlineItem = {
      id: `folder-${Date.now()}`,
      name: trimmed,
      parentId,
      kind: "folder",
      typeLabel: "Folder",
      sizeBytes: 0,
      sizeLabel: "—",
      itemCount: 0,
      owner: "Priya Nair",
      modified: "Just now",
    };
    setItems((prev) => [created, ...prev]);
    setNewFolderOpen(false);
    setNewFolderName("");
    showToast(`Created folder "${trimmed}"`);
  };

  const handleRenameSave = () => {
    if (!detailsItem) return;
    const next = renameValue.trim();
    if (!next || next === detailsItem.name) return;
    setItems((prev) => prev.map((i) => (i.id === detailsItem.id ? { ...i, name: next } : i)));
    showToast(`Renamed to ${next}`);
  };

  const handleInviteSubmit = () => {
    if (!detailsItem) return;
    const email = inviteEmail.trim();
    if (!email) return;
    const nextAttempt = inviteCount + 1;
    setInviteCount(nextAttempt);
    setInviteError(null);

    // Beamline demo behavior: every second invite is refused with optimistic rollback
    if (nextAttempt % 2 === 0) {
      setInviteError(`Invite to ${email} was refused — external domain restricted.`);
      showToast(`Invite refused for ${email}`, "error");
      return;
    }

    setItems((prev) =>
      prev.map((i) =>
        i.id === detailsItem.id
          ? {
              ...i,
              shared: true,
              collaborators: [...(i.collaborators ?? []), { email, role: inviteRole }],
            }
          : i,
      ),
    );
    setInviteEmail("");
    showToast(`Invited ${email} (${inviteRole})`);
  };

  const simulateUpload = (
    name: string,
    kind: BeamlineItemKind,
    sizeBytes: number,
    thumbnail?: string,
  ) => {
    if (uploadProgress !== null) return;
    setUploadProgress(18);
    let pct = 18;
    const timer = window.setInterval(() => {
      pct += 28;
      if (pct >= 100) {
        window.clearInterval(timer);
        setUploadProgress(null);
        const parentId = sidebarView === "my-files" ? currentFolderId : "folder-photography";
        const uploaded: BeamlineItem = {
          id: `up-${Date.now()}`,
          name,
          parentId,
          kind,
          typeLabel:
            kind === "image"
              ? "Image"
              : kind === "spreadsheet"
                ? "Spreadsheet"
                : kind === "video"
                  ? "Video"
                  : "Document",
          sizeBytes,
          sizeLabel: formatSize(sizeBytes),
          owner: "Priya Nair",
          modified: "Just now",
          thumbnail,
          recent: true,
        };
        setItems((prev) => [uploaded, ...prev]);
        if (kind === "image") setExtraImagesGB((v) => +(v + 0.3).toFixed(1));
        else setExtraDocsGB((v) => +(v + 0.2).toFixed(1));
        setUploadOpen(false);
        showToast(`Uploaded ${name}`);
      } else {
        setUploadProgress(pct);
      }
    }, 110);
  };

  const stepLightbox = (delta: number) => {
    if (!lightboxItem || galleryImages.length === 0) return;
    const idx = galleryImages.findIndex((i) => i.id === lightboxItem.id);
    if (idx < 0) return;
    const nextIdx = (idx + delta + galleryImages.length) % galleryImages.length;
    setLightboxZoomed(false);
    setLightboxItemId(galleryImages[nextIdx].id);
  };

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (contextMenu) setContextMenu(null);
      }}
      className="@container relative flex h-[600px] w-full overflow-hidden rounded-xl border border-white/10 bg-[#09090b] text-zinc-100 shadow-sm select-none"
    >
      {/* Left Sidebar */}
      <aside
        className={cn(
          "flex shrink-0 flex-col border-r border-white/[0.08] bg-[#09090b] transition-all",
          sidebarOpen ? "w-[178px] @[740px]:w-[216px]" : "hidden",
        )}
      >
        {/* Brand Header */}
        <div className="flex h-12 shrink-0 items-center gap-2.5 px-4">
          <span className="inline-flex size-5 items-center justify-center font-semibold tracking-tight text-white">
            N
          </span>
          <span className="truncate text-[13.5px] font-medium text-zinc-100">
            Northline Files
          </span>
        </div>

        {/* Primary Nav */}
        <nav className="space-y-0.5 px-2.5 py-1.5">
          {(
            [
              { id: "my-files", label: "My files", icon: HardDrive },
              { id: "shared", label: "Shared", icon: Users },
              { id: "recent", label: "Recent", icon: Clock },
              { id: "starred", label: "Starred", icon: Star },
              { id: "trash", label: "Trash", icon: Trash2, badge: trashCount },
            ] as const
          ).map((nav) => {
            const Icon = nav.icon;
            const active = sidebarView === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setSidebarView(nav.id);
                  setSearch("");
                  setContextMenu(null);
                }}
                className={cn(
                  "relative flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors",
                  active
                    ? "bg-white/[0.09] font-medium text-white"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-white"
                  />
                )}
                <Icon className="size-3.5 shrink-0" />
                <span className="truncate">{nav.label}</span>
                {"badge" in nav && nav.badge > 0 && (
                  <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-white/[0.1] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Folders Section */}
        <div className="mt-3 flex-1 overflow-y-auto px-2.5">
          <div className="mb-1.5 px-2 text-[11px] font-medium text-zinc-500">Folders</div>
          <div className="space-y-0.5">
            {topFolders.map((folder) => {
              const active = activeTopFolderId === folder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => openFolder(folder.id)}
                  className={cn(
                    "flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors",
                    active
                      ? "font-medium text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
                  )}
                >
                  <Folder className={cn("size-3.5 shrink-0", active ? "text-zinc-100" : "text-zinc-500")} />
                  <span className="truncate">{folder.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Segmented Storage Breakdown */}
        <div className="space-y-2.5 border-t border-white/[0.08] p-3.5">
          <div className="flex items-center justify-between gap-1 text-[11.5px]">
            <span className="font-medium text-zinc-200">Storage</span>
            <span className="flex items-center gap-1 truncate text-zinc-500">
              <AlertTriangle className="size-3 shrink-0 text-amber-400" />
              <span className="font-medium text-amber-400">{totalGB.toFixed(1)}GB</span>
              <span className="hidden @[740px]:inline">of 100.0GB</span>
            </span>
          </div>
          {/* Multi-color bar */}
          <div className="flex h-2 w-full gap-[1.5px] overflow-hidden rounded-full bg-zinc-800/90">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${videoGB}%` }}
              title={`Video: ${videoGB.toFixed(1)}GB`}
            />
            <div
              className="h-full bg-teal-300 transition-all duration-300"
              style={{ width: `${imagesGB}%` }}
              title={`Images: ${imagesGB.toFixed(1)}GB`}
            />
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${docsGB}%` }}
              title={`Documents: ${docsGB.toFixed(1)}GB`}
            />
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-zinc-400">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 shrink-0 rounded-[2px] bg-sky-400" />
              <span>Video</span>
              <span className="text-zinc-500">{videoGB.toFixed(1)}GB</span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 shrink-0 rounded-[2px] bg-teal-300" />
              <span>Images</span>
              <span className="text-zinc-500">{imagesGB.toFixed(1)}GB</span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 shrink-0 rounded-[2px] bg-rose-500" />
              <span>Documents</span>
              <span className="text-zinc-500">{docsGB.toFixed(1)}GB</span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-1.5 shrink-0 rounded-[2px] bg-zinc-700" />
              <span className="text-zinc-500">{leftGB.toFixed(1)}GB left</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#0b0b0e]">
        {/* Top Bar */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] px-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen((v) => !v)}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
            >
              <PanelLeft className="size-4" />
            </button>
            <span className="h-3.5 w-px bg-white/[0.1]" />
            <h3 className="truncate text-[13.5px] font-medium text-zinc-100">{headerTitle}</h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {sidebarView === "trash" && trashCount > 0 && (
              <button
                type="button"
                onClick={emptyTrash}
                className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
              >
                <Trash2 className="size-3.5" />
                Empty trash
              </button>
            )}
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-zinc-950 shadow-xs transition-colors hover:bg-zinc-200"
            >
              <Upload className="size-3.5 stroke-[2.2]" />
              <span>Upload</span>
            </button>
          </div>
        </header>

        {/* Breadcrumb + Search + Grid/List Controls */}
        <div className="shrink-0 space-y-2.5 border-b border-white/[0.06] px-4 py-3">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <div key={crumb.id} className="flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="size-3 text-zinc-600" />}
                  <button
                    type="button"
                    disabled={isLast}
                    onClick={() => {
                      if (crumb.id === "root") openFolder("root");
                      else openFolder(crumb.id);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-1 py-0.5 transition-colors",
                      isLast
                        ? "font-medium text-zinc-100"
                        : "cursor-pointer text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200",
                    )}
                  >
                    {idx === 0 && <HardDrive className="size-3 text-zinc-500" />}
                    <span>{crumb.name}</span>
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Search + New Folder + View Switch */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="relative min-w-[96px] max-w-[300px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search every folder"
                  className="h-8 w-full rounded-lg border border-white/[0.1] bg-[#0e0e11] pr-7 pl-8 text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-white/25"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-200"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>

              {sidebarView !== "trash" && (
                <button
                  type="button"
                  title="New folder"
                  aria-label="New folder"
                  onClick={() => {
                    setNewFolderName("");
                    setNewFolderOpen(true);
                  }}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141418] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] hover:bg-[#1c1c22]"
                >
                  <FolderPlus className="size-3.5 text-zinc-400" />
                  <span className="hidden @[700px]:inline">New folder</span>
                </button>
              )}
            </div>

            {/* Grid / List Segmented Toggle */}
            <div className="inline-flex h-8 shrink-0 items-center rounded-lg border border-white/[0.08] bg-[#111115] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDisplayMode("grid")}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 font-medium transition-colors",
                  displayMode === "grid"
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                <LayoutGrid className="size-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode("list")}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 font-medium transition-colors",
                  displayMode === "list"
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                <List className="size-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Workspace */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5">
          {visibleItems.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <div className="mb-3 inline-flex size-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
                <Folder className="size-5 text-zinc-500" />
              </div>
              <div className="text-sm font-medium text-zinc-200">
                {search
                  ? `No files matching "${search}"`
                  : sidebarView === "trash"
                    ? "Trash is empty"
                    : "This folder is empty"}
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                {search
                  ? "Try another filename or clear search."
                  : "Upload media assets or create a subfolder to get started."}
              </p>
            </div>
          ) : displayMode === "grid" ? (
            <div className="space-y-4">
              {/* Subfolders Strip (Raw / Selects) */}
              {visibleFolders.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5 @[420px]:grid-cols-2 @[780px]:grid-cols-3">
                  {visibleFolders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => handleItemActivate(folder)}
                      onContextMenu={(e) => handleOpenContextMenu(e, folder)}
                      className="group flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.08] bg-[#111114] px-3.5 py-2.5 text-left transition-colors hover:border-white/[0.16] hover:bg-[#17171c]"
                    >
                      <Folder className="size-4.5 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-200" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-zinc-100">
                          {folder.name}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {folder.itemCount ?? 0} items
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Media Thumbnail Cards Grid */}
              {visibleFiles.length > 0 && (
                <div className="grid grid-cols-2 gap-3 @[660px]:grid-cols-3 @[820px]:grid-cols-4">
                  {visibleFiles.map((item) => {
                    const isSelected = selectedId === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleItemActivate(item)}
                        onContextMenu={(e) => handleOpenContextMenu(e, item)}
                        className={cn(
                          "group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#111114] transition-all",
                          isSelected
                            ? "border-white/35 ring-1 ring-white/20"
                            : "border-white/[0.07] hover:border-white/[0.18]",
                        )}
                      >
                        {/* Thumbnail Stage */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0c0f]">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <FileTypeIcon kind={item.kind} className="size-8 stroke-[1.6]" />
                            </div>
                          )}

                          {/* Quick hover actions (Details & More) */}
                          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              aria-label={`Details for ${item.name}`}
                              title="Details & share"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailsItemId(item.id);
                              }}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md bg-black/65 text-zinc-200 backdrop-blur-xs hover:bg-black/85 hover:text-white"
                            >
                              <Info className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Menu for ${item.name}`}
                              title="More actions"
                              onClick={(e) => handleOpenContextMenu(e, item)}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md bg-black/65 text-zinc-200 backdrop-blur-xs hover:bg-black/85 hover:text-white"
                            >
                              <MoreHorizontal className="size-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Metadata Footer */}
                        <div className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[12.5px] font-medium text-zinc-100">
                              {item.name}
                            </span>
                            {item.starred && (
                              <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                            {item.shared && (
                              <Users className="size-3 shrink-0 text-zinc-500" />
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-500">
                            <span>{item.typeLabel}</span>
                            <span>·</span>
                            <span>{item.sizeLabel}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Compact Metadata List View (matches beamline-file-manager-2.png) */
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[11.5px] font-medium text-zinc-500">
                    <th className="py-2 pr-3 font-medium">Name</th>
                    <th className="py-2 pr-3 font-medium">Owner</th>
                    <th className="py-2 pr-3 font-medium">Modified</th>
                    <th className="py-2 text-right font-medium">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {[...visibleFolders, ...visibleFiles].map((item) => {
                    const isSelected = selectedId === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => handleItemActivate(item)}
                        onContextMenu={(e) => handleOpenContextMenu(e, item)}
                        className={cn(
                          "group cursor-pointer transition-colors",
                          isSelected ? "bg-white/[0.08]" : "hover:bg-white/[0.04]",
                        )}
                      >
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <FileTypeIcon kind={item.kind} className="size-4 shrink-0" />
                            <span className="truncate font-medium text-zinc-100">
                              {item.name}
                            </span>
                            {item.starred && (
                              <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                            {item.shared && (
                              <Users className="size-3.5 shrink-0 text-zinc-500" />
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-zinc-400">
                          {item.owner}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-zinc-400">
                          {item.modified}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap text-xs text-zinc-400 tabular-nums">
                          {item.sizeLabel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* In-Frame Right-Click Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.12 }}
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onClick={(e) => e.stopPropagation()}
            className="absolute z-40 w-44 rounded-xl border border-white/[0.12] bg-[#141418]/98 py-1.5 text-xs text-zinc-200 shadow-2xl backdrop-blur-md"
          >
            {contextMenu.item.trashed ? (
              <>
                <button
                  type="button"
                  onClick={() => restoreItem(contextMenu.item.id)}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <RotateCcw className="size-3.5 text-zinc-400" />
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => deleteForever(contextMenu.item.id)}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="size-3.5" />
                  Delete forever
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const target = contextMenu.item;
                    setContextMenu(null);
                    handleItemActivate(target);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <Maximize2 className="size-3.5 text-zinc-400" />
                  {contextMenu.item.kind === "folder" ? "Open folder" : "Preview"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailsItemId(contextMenu.item.id);
                    setContextMenu(null);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <Info className="size-3.5 text-zinc-400" />
                  Details & share
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleStar(contextMenu.item.id);
                    setContextMenu(null);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <Star
                    className={cn(
                      "size-3.5",
                      contextMenu.item.starred ? "fill-amber-400 text-amber-400" : "text-zinc-400",
                    )}
                  />
                  {contextMenu.item.starred ? "Unstar" : "Star"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailsItemId(contextMenu.item.id);
                    setContextMenu(null);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <Pencil className="size-3.5 text-zinc-400" />
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Downloading ${contextMenu.item.name}`);
                    setContextMenu(null);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left hover:bg-white/[0.08]"
                >
                  <Download className="size-3.5 text-zinc-400" />
                  Download
                </button>
                <div className="my-1 h-px bg-white/[0.08]" />
                <button
                  type="button"
                  onClick={() => moveToTrash(contextMenu.item.id)}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="size-3.5" />
                  Move to Trash
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Frame Full-Screen Image Lightbox */}
      <AnimatePresence>
        {lightboxItem && lightboxItem.thumbnail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setLightboxItemId(null)}
            className="absolute inset-0 z-40 flex flex-col bg-black/90 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] px-4"
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-white">{lightboxItem.name}</div>
                <div className="text-[11px] text-zinc-400">
                  {lightboxItem.sizeLabel} · {lightboxItem.owner} · {lightboxItem.modified}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Toggle zoom"
                  onClick={() => setLightboxZoomed((z) => !z)}
                  className="inline-flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  {lightboxZoomed ? <ZoomOut className="size-3.5" /> : <ZoomIn className="size-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label="Toggle star"
                  onClick={() => toggleStar(lightboxItem.id)}
                  className="inline-flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  <Star
                    className={cn(
                      "size-3.5",
                      lightboxItem.starred && "fill-amber-400 text-amber-400",
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = lightboxItem.id;
                    setLightboxItemId(null);
                    setDetailsItemId(id);
                  }}
                  className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs text-zinc-200 hover:bg-white/10"
                >
                  <Share2 className="size-3" />
                  Details
                </button>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setLightboxItemId(null)}
                  className="inline-flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center p-6">
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(-1);
                    }}
                    className="absolute left-3 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-200 hover:bg-white/15"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(1);
                    }}
                    className="absolute right-3 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-200 hover:bg-white/15"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </>
              )}
              <motion.img
                key={lightboxItem.id}
                initial={{ opacity: 0.4, scale: 0.96 }}
                animate={{ opacity: 1, scale: lightboxZoomed ? 1.24 : 1 }}
                transition={{ duration: 0.2 }}
                src={lightboxItem.thumbnail}
                alt={lightboxItem.name}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full rounded-xl border border-white/10 shadow-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Frame Details & Share Slide-Over Drawer */}
      <AnimatePresence>
        {detailsItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailsItemId(null)}
            className="absolute inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[2px]"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-[300px] flex-col border-l border-white/[0.1] bg-[#111114] text-zinc-100 shadow-2xl"
            >
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
                <span className="text-xs font-semibold text-zinc-200">File details</span>
                <button
                  type="button"
                  aria-label="Close details"
                  onClick={() => setDetailsItemId(null)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
                {/* Preview banner */}
                <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0b0e]">
                  {detailsItem.thumbnail ? (
                    <img
                      src={detailsItem.thumbnail}
                      alt={detailsItem.name}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center">
                      <FileTypeIcon kind={detailsItem.kind} className="size-9" />
                    </div>
                  )}
                </div>

                {/* Inline Rename */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-zinc-400">Name</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameSave();
                      }}
                      className="h-8 min-w-0 flex-1 rounded-lg border border-white/[0.12] bg-[#09090b] px-2.5 text-xs text-zinc-100 outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      onClick={handleRenameSave}
                      className="h-8 shrink-0 cursor-pointer rounded-lg border border-white/[0.12] bg-white/[0.07] px-2.5 font-medium text-zinc-100 hover:bg-white/[0.14]"
                    >
                      Save
                    </button>
                  </div>
                </div>

                {/* Metadata Grid */}
                <dl className="grid grid-cols-2 gap-y-2 border-y border-white/[0.08] py-3 text-[11.5px]">
                  <dt className="text-zinc-500">Type</dt>
                  <dd className="text-right text-zinc-200">{detailsItem.typeLabel}</dd>
                  <dt className="text-zinc-500">Size</dt>
                  <dd className="text-right text-zinc-200 tabular-nums">{detailsItem.sizeLabel}</dd>
                  <dt className="text-zinc-500">Owner</dt>
                  <dd className="text-right text-zinc-200">{detailsItem.owner}</dd>
                  <dt className="text-zinc-500">Modified</dt>
                  <dd className="text-right text-zinc-200">{detailsItem.modified}</dd>
                </dl>

                {/* Share & Invite */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-400">Share with people</span>
                    <span className="text-[10px] text-zinc-500">2nd invite refuses</span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleInviteSubmit();
                      }}
                      placeholder="colleague@northline.studio"
                      className="h-8 min-w-0 flex-1 rounded-lg border border-white/[0.12] bg-[#09090b] px-2.5 text-xs text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-white/30"
                    />
                    <button
                      type="button"
                      onClick={handleInviteSubmit}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 font-semibold text-zinc-950 hover:bg-zinc-200"
                    >
                      <UserPlus className="size-3" />
                      Invite
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(["Can view", "Can edit"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setInviteRole(r)}
                        className={cn(
                          "cursor-pointer rounded-md px-2 py-0.5 text-[11px] transition-colors",
                          inviteRole === r
                            ? "bg-white/[0.12] text-white"
                            : "text-zinc-500 hover:text-zinc-300",
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  {inviteError && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-300">
                      {inviteError}
                    </div>
                  )}
                  {(detailsItem.collaborators?.length ?? 0) > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {detailsItem.collaborators!.map((col) => (
                        <div
                          key={col.email}
                          className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px]"
                        >
                          <span className="truncate text-zinc-200">{col.email}</span>
                          <span className="shrink-0 text-zinc-500">{col.role}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-white/[0.08] px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleStar(detailsItem.id)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.1] px-2.5 text-xs text-zinc-200 hover:bg-white/[0.06]"
                >
                  <Star
                    className={cn(
                      "size-3.5",
                      detailsItem.starred ? "fill-amber-400 text-amber-400" : "text-zinc-400",
                    )}
                  />
                  {detailsItem.starred ? "Starred" : "Star"}
                </button>
                {detailsItem.trashed ? (
                  <button
                    type="button"
                    onClick={() => restoreItem(detailsItem.id)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    <RotateCcw className="size-3.5" />
                    Restore
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => moveToTrash(detailsItem.id)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="size-3.5" />
                    Trash
                  </button>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Frame New Folder Modal */}
      <AnimatePresence>
        {newFolderOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewFolderOpen(false)}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-xl border border-white/[0.12] bg-[#141418] p-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">New folder</h4>
                <button
                  type="button"
                  onClick={() => setNewFolderOpen(false)}
                  className="cursor-pointer text-zinc-400 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Create a folder inside <span className="text-zinc-200">{headerTitle}</span>.
              </p>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateFolder();
                }}
                placeholder="e.g. Autumn Retouches"
                className="mt-3 h-9 w-full rounded-lg border border-white/[0.14] bg-[#09090b] px-3 text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-white/30"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewFolderOpen(false)}
                  className="h-8 cursor-pointer rounded-lg border border-white/[0.1] px-3 text-xs text-zinc-300 hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateFolder}
                  className="h-8 cursor-pointer rounded-lg bg-white px-3.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  Create
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Frame Upload Modal */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setUploadOpen(false)}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-xl border border-white/[0.12] bg-[#141418] p-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">Upload into {headerTitle}</h4>
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="cursor-pointer text-zinc-400 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
              {uploadProgress !== null ? (
                <div className="my-5 space-y-2">
                  <div className="flex justify-between text-xs text-zinc-300">
                    <span>Uploading media…</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-teal-300 transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-3.5 space-y-2">
                  <p className="text-xs text-zinc-400">Pick a sample asset to simulate upload:</p>
                  {(
                    [
                      {
                        name: "nordic-ridge.webp",
                        kind: "image" as BeamlineItemKind,
                        size: 742 * 1024,
                        thumb: PHOTO_ARTWORK["ridges-dusk"],
                      },
                      {
                        name: "glass-pavilion.webp",
                        kind: "image" as BeamlineItemKind,
                        size: 1.3 * 1024 * 1024,
                        thumb: PHOTO_ARTWORK.facade,
                      },
                      {
                        name: "Usage Rights 2027.xlsx",
                        kind: "spreadsheet" as BeamlineItemKind,
                        size: 62 * 1024,
                      },
                    ]
                  ).map((sample) => (
                    <button
                      key={sample.name}
                      type="button"
                      onClick={() =>
                        simulateUpload(sample.name, sample.kind, sample.size, sample.thumb)
                      }
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-left text-xs hover:border-white/[0.18] hover:bg-white/[0.07]"
                    >
                      <div className="flex items-center gap-2">
                        <FileTypeIcon kind={sample.kind} className="size-4" />
                        <span className="font-medium text-zinc-100">{sample.name}</span>
                      </div>
                      <span className="text-zinc-500">{formatSize(sample.size)}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Frame Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className={cn(
              "pointer-events-none absolute right-4 bottom-4 z-50 rounded-lg border px-3 py-2 text-xs font-medium shadow-xl",
              toast.tone === "error"
                ? "border-rose-500/30 bg-rose-950/95 text-rose-200"
                : "border-white/15 bg-zinc-900/95 text-zinc-100",
            )}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
