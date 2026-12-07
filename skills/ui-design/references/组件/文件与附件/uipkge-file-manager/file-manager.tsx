"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Download,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Folder,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  RotateCcw,
  Search,
  Share2,
  Trash2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/breadcrumb";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import { Progress } from "./progress";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

type FileKind = "pdf" | "image" | "sheet" | "video" | "archive";

interface FolderItem {
  id: string;
  name: string;
  count: number;
}

interface FileItem {
  id: string;
  name: string;
  kind: FileKind;
  size: string;
  sizeGb: number;
  modified: string;
}

export interface FileManagerProps {
  variant?: "grid" | "list";
  className?: string;
}

const INITIAL_FOLDERS: FolderItem[] = [
  { id: "folder-design-assets", name: "Design Assets", count: 24 },
  { id: "folder-client-files", name: "Client Files", count: 12 },
  { id: "folder-brand-kit", name: "Brand Kit", count: 8 },
  { id: "folder-archive", name: "Archive", count: 56 },
];

const INITIAL_FILES: FileItem[] = [
  {
    id: "file-brand-guidelines",
    name: "brand-guidelines.pdf",
    kind: "pdf",
    size: "4.2 MB",
    sizeGb: 0.004,
    modified: "Mar 14, 2026",
  },
  {
    id: "file-homepage-hero",
    name: "homepage-hero.png",
    kind: "image",
    size: "2.8 MB",
    sizeGb: 0.003,
    modified: "Mar 12, 2026",
  },
  {
    id: "file-logo-final",
    name: "logo-final.svg",
    kind: "image",
    size: "48 KB",
    sizeGb: 0.0001,
    modified: "Mar 10, 2026",
  },
  {
    id: "file-pricing-model",
    name: "pricing-model.xlsx",
    kind: "sheet",
    size: "316 KB",
    sizeGb: 0.0003,
    modified: "Mar 8, 2026",
  },
  {
    id: "file-launch-video",
    name: "launch-video.mp4",
    kind: "video",
    size: "184 MB",
    sizeGb: 0.184,
    modified: "Mar 5, 2026",
  },
  {
    id: "file-app-iconset",
    name: "app-iconset.zip",
    kind: "archive",
    size: "12.4 MB",
    sizeGb: 0.012,
    modified: "Feb 27, 2026",
  },
];

const SUBFOLDER_FILES: Record<string, FileItem[]> = {
  "folder-design-assets": [
    {
      id: "sub-1",
      name: "component-tokens.pdf",
      kind: "pdf",
      size: "1.9 MB",
      sizeGb: 0.002,
      modified: "Mar 13, 2026",
    },
    {
      id: "sub-2",
      name: "dark-mode-preview.png",
      kind: "image",
      size: "3.4 MB",
      sizeGb: 0.003,
      modified: "Mar 11, 2026",
    },
    {
      id: "sub-3",
      name: "motion-specs.mp4",
      kind: "video",
      size: "42 MB",
      sizeGb: 0.042,
      modified: "Mar 4, 2026",
    },
  ],
  "folder-client-files": [
    {
      id: "sub-4",
      name: "q2-proposal-signed.pdf",
      kind: "pdf",
      size: "2.1 MB",
      sizeGb: 0.002,
      modified: "Mar 12, 2026",
    },
    {
      id: "sub-5",
      name: "deliverables-tracker.xlsx",
      kind: "sheet",
      size: "184 KB",
      sizeGb: 0.0002,
      modified: "Mar 9, 2026",
    },
  ],
  "folder-brand-kit": [
    {
      id: "sub-6",
      name: "wordmark-pack.zip",
      kind: "archive",
      size: "8.6 MB",
      sizeGb: 0.009,
      modified: "Mar 6, 2026",
    },
    {
      id: "sub-7",
      name: "social-banners.png",
      kind: "image",
      size: "5.1 MB",
      sizeGb: 0.005,
      modified: "Mar 2, 2026",
    },
  ],
  "folder-archive": [
    {
      id: "sub-8",
      name: "2025-release-bundle.zip",
      kind: "archive",
      size: "312 MB",
      sizeGb: 0.312,
      modified: "Jan 18, 2026",
    },
  ],
};

const UPLOAD_SAMPLES: Omit<FileItem, "id">[] = [
  {
    name: "design-review-notes.pdf",
    kind: "pdf",
    size: "1.6 MB",
    sizeGb: 1.4,
    modified: "Just now",
  },
  {
    name: "product-demo-cut.mp4",
    kind: "video",
    size: "240 MB",
    sizeGb: 2.4,
    modified: "Just now",
  },
  {
    name: "metrics-export.xlsx",
    kind: "sheet",
    size: "420 KB",
    sizeGb: 0.8,
    modified: "Just now",
  },
];

const fileKindIcons: Record<FileKind, typeof FileText> = {
  pdf: FileText,
  image: FileImage,
  sheet: FileSpreadsheet,
  video: FileVideo,
  archive: FileArchive,
};

export function FileManager({ variant = "grid", className }: FileManagerProps) {
  const [view, setView] = useState<"grid" | "list">(variant);
  const [query, setQuery] = useState("");
  const [activeFolder, setActiveFolder] = useState<FolderItem | null>(null);
  const [folders, setFolders] = useState<FolderItem[]>(INITIAL_FOLDERS);
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [usedGb, setUsedGb] = useState(18.2);
  const [uploadCount, setUploadCount] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const currentFolders = activeFolder ? [] : folders;
  const currentFiles = activeFolder
    ? (SUBFOLDER_FILES[activeFolder.id] ?? [])
    : files;

  const q = query.trim().toLowerCase();
  const filteredFolders = useMemo(
    () =>
      q
        ? currentFolders.filter((f) => f.name.toLowerCase().includes(q))
        : currentFolders,
    [currentFolders, q],
  );
  const filteredFiles = useMemo(
    () =>
      q
        ? currentFiles.filter((f) => f.name.toLowerCase().includes(q))
        : currentFiles,
    [currentFiles, q],
  );

  const rows = [
    ...filteredFolders.map((f) => ({ ...f, isFolder: true as const })),
    ...filteredFiles.map((f) => ({ ...f, isFolder: false as const })),
  ];

  const storagePercent = Math.min(100, Number(((usedGb / 50) * 100).toFixed(1)));
  const isDirty =
    folders.length !== INITIAL_FOLDERS.length ||
    files.length !== INITIAL_FILES.length ||
    uploadCount > 0;

  const handleUpload = () => {
    const sample = UPLOAD_SAMPLES[uploadCount % UPLOAD_SAMPLES.length];
    const nextNum = uploadCount + 1;
    const item: FileItem = {
      ...sample,
      id: `uploaded-${nextNum}`,
      name:
        nextNum > UPLOAD_SAMPLES.length
          ? sample.name.replace(/(\.[^.]+)$/, `-${nextNum}$1`)
          : sample.name,
    };
    setActiveFolder(null);
    setFiles((prev) => [item, ...prev]);
    setUsedGb((prev) => Math.min(50, Number((prev + item.sizeGb).toFixed(1))));
    setUploadCount(nextNum);
    setStatusNotice(`Uploaded ${item.name}`);
  };

  const handleDelete = (id: string, name: string, isFolder: boolean) => {
    if (isFolder) {
      setFolders((prev) => prev.filter((f) => f.id !== id));
    } else {
      setFiles((prev) => prev.filter((f) => f.id !== id));
    }
    setStatusNotice(`Deleted ${name}`);
  };

  const handleRename = (id: string, name: string, isFolder: boolean) => {
    const nextName = name.includes("-v2")
      ? name.replace("-v2", "")
      : name.includes(".")
        ? name.replace(/(\.[^.]+)$/, "-v2$1")
        : `${name} (2)`;
    if (isFolder) {
      setFolders((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: nextName } : f)),
      );
    } else {
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: nextName } : f)),
      );
    }
    setStatusNotice(`Renamed to ${nextName}`);
  };

  const handleReset = () => {
    setFolders(INITIAL_FOLDERS);
    setFiles(INITIAL_FILES);
    setUsedGb(18.2);
    setUploadCount(0);
    setActiveFolder(null);
    setQuery("");
    setStatusNotice(null);
  };

  const crumbs = activeFolder
    ? ["Home", "Documents", "Design", activeFolder.name]
    : ["Home", "Documents", "Design"];

  return (
    <div data-slot="file-manager" className={cn("@container w-full", className)}>
      <div className="rounded-xl border bg-card text-card-foreground shadow-xs">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <Fragment key={`${crumb}-${index}`}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage>{crumb}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          href="#"
                          className="inline-flex min-h-6 items-center"
                          onClick={(e) => {
                            e.preventDefault();
                            setActiveFolder(null);
                            setStatusNotice(null);
                          }}
                        >
                          {crumb}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>

          <div className="relative ml-auto w-full max-w-52 @sm:w-auto">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files…"
              className="h-8 pl-8 text-sm"
            />
          </div>

          <ToggleGroup
            type="single"
            size="sm"
            value={view}
            className="items-center gap-0.5 rounded-md bg-muted p-0.5"
            aria-label="View mode"
            onValueChange={(v) => v && setView(v as "grid" | "list")}
          >
            <ToggleGroupItem
              value="grid"
              className="size-7 rounded-sm p-0 data-[state=on]:bg-background data-[state=on]:shadow-sm"
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid aria-hidden="true" className="size-4" />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="list"
              className="size-7 rounded-sm p-0 data-[state=on]:bg-background data-[state=on]:shadow-sm"
              title="List view"
              aria-label="List view"
            >
              <List aria-hidden="true" className="size-4" />
            </ToggleGroupItem>
          </ToggleGroup>

          <Button size="sm" onClick={handleUpload}>
            <Upload aria-hidden="true" className="size-4" />
            Upload
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3">
          <Progress
            value={storagePercent}
            className="h-1.5 min-w-40 flex-1 @sm:max-w-xs"
            aria-label="Storage used"
          />
          <p className="text-xs text-muted-foreground">
            {usedGb.toFixed(1)} GB of 50 GB used
          </p>
          {(statusNotice || isDirty) && (
            <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              {statusNotice && <span className="truncate">{statusNotice}</span>}
              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <RotateCcw className="size-3" />
                  Reset
                </button>
              )}
            </div>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
            No files match “{query}”.
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-2 gap-3 p-4 @md:grid-cols-3 @2xl:grid-cols-4">
            {filteredFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  setActiveFolder(folder);
                  setStatusNotice(`Opened ${folder.name}`);
                }}
                className="flex cursor-pointer flex-col items-start gap-3 rounded-lg border p-3 text-left shadow-xs transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="grid size-9 place-items-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Folder className="size-5" />
                </span>
                <span className="w-full min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {folder.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {folder.count} items
                  </span>
                </span>
              </button>
            ))}

            {filteredFiles.map((file) => {
              const Icon = fileKindIcons[file.kind];
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setStatusNotice(`Selected ${file.name}`)}
                  className="group flex cursor-pointer flex-col items-start gap-3 rounded-lg border p-3 text-left shadow-xs transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="grid size-9 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-background">
                    <Icon className="size-5" />
                  </span>
                  <span className="w-full min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {file.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {file.size} · {file.modified}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div role="table" aria-label="Files and folders">
            <div
              role="row"
              className="hidden border-b px-4 py-2 text-xs text-muted-foreground @sm:flex"
            >
              <span role="columnheader" className="flex-1 pl-9">
                Name
              </span>
              <span role="columnheader" className="w-20 text-right">
                Size
              </span>
              <span role="columnheader" className="hidden w-28 text-right @md:block">
                Modified
              </span>
              <span className="w-9" />
            </div>
            <ul role="rowgroup" className="divide-y">
              {rows.map((item) => {
                const Icon = item.isFolder
                  ? Folder
                  : fileKindIcons[item.kind];
                return (
                  <li
                    key={item.id}
                    role="row"
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50"
                  >
                    <span
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-md",
                        item.isFolder
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <button
                      type="button"
                      role="cell"
                      onClick={() => {
                        if (item.isFolder) {
                          setActiveFolder(item);
                          setStatusNotice(`Opened ${item.name}`);
                        } else {
                          setStatusNotice(`Selected ${item.name}`);
                        }
                      }}
                      className="min-w-0 flex-1 cursor-pointer truncate text-left text-sm font-medium hover:underline"
                    >
                      {item.name}
                    </button>
                    <span
                      role="cell"
                      className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground @sm:block"
                    >
                      {item.isFolder ? `${item.count} items` : item.size}
                    </span>
                    <span
                      role="cell"
                      className="hidden w-28 shrink-0 text-right text-xs text-muted-foreground @md:block"
                    >
                      {item.isFolder ? "—" : item.modified}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="shrink-0"
                          aria-label={`Actions for ${item.name}`}
                        >
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() =>
                            setStatusNotice(`Downloading ${item.name}…`)
                          }
                        >
                          <Download className="size-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() =>
                            handleRename(item.id, item.name, item.isFolder)
                          }
                        >
                          <Pencil className="size-4" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() =>
                            setStatusNotice(`Copied link for ${item.name}`)
                          }
                        >
                          <Share2 className="size-4" />
                          Share link
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() =>
                            handleDelete(item.id, item.name, item.isFolder)
                          }
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
