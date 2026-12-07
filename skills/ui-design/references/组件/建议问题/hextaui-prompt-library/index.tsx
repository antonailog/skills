// 自建仿制：参考 https://hextaui.com/blocks/prompt-library，不是原作代码
// 依据原站预览页及截图自建文件夹/标签筛选、彩色行内变量、变量填槽实时预览弹窗、新建提示词视图与 / 斜杠联动输入框

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import NumberFlow from "@number-flow/react";
import {
  ArrowLeft,
  ArrowUp,
  BookText,
  Check,
  ChevronDown,
  ChevronsUpDown,
  CornerDownLeft,
  Folder,
  FolderInput,
  Hash,
  Lock,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_FOLDERS,
  INITIAL_PROMPTS,
  VAR_PALETTE,
  extractVariableNames,
  parseTemplateSegments,
  slugifyTitle,
  type PromptItem,
} from "./data";
import "./hextaui-prompt-library.css";

type NavFilter =
  | { kind: "all" }
  | { kind: "favorites" }
  | { kind: "shared" }
  | { kind: "folder"; name: string }
  | { kind: "tag"; name: string };

const TAG_ORDER = [
  "engineering",
  "product",
  "support",
  "writing",
  "localization",
  "release",
];

function getVarColor(prompt: PromptItem, varName: string) {
  const idx = prompt.variables.findIndex((v) => v.name === varName);
  const safeIdx = idx >= 0 ? idx : 0;
  return VAR_PALETTE[safeIdx % VAR_PALETTE.length];
}

function renderInlineBody(prompt: PromptItem) {
  const collapsed = prompt.body.replace(/\n+/g, " ");
  const segments = parseTemplateSegments(collapsed);
  return segments.map((seg, i) => {
    if (seg.type === "text") {
      return <span key={i}>{seg.value}</span>;
    }
    const palette = getVarColor(prompt, seg.name);
    return (
      <span
        key={i}
        className={cn(
          "mx-0.5 inline-block rounded-[5px] px-1.5 py-[1px] font-mono text-[11px] font-medium",
          palette.pill,
        )}
      >
        {seg.name}
      </span>
    );
  });
}

function VariableFillModal({
  prompt,
  onClose,
  onInsert,
}: {
  prompt: PromptItem;
  onClose: () => void;
  onInsert: (resolvedText: string) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    prompt.variables.forEach((v) => {
      init[v.name] = v.defaultValue ?? "";
    });
    return init;
  });

  const segments = useMemo(() => parseTemplateSegments(prompt.body), [prompt.body]);

  const buildResolvedText = () =>
    segments
      .map((seg) => {
        if (seg.type === "text") return seg.value;
        const val = (values[seg.name] ?? "").trim();
        return val || `[${seg.name}]`;
      })
      .join("")
      .replace(/\s*\n+\s*/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onInsert(buildResolvedText());
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={prompt.title}
      onKeyDown={handleKeyDown}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 p-3 backdrop-blur-[3px] dark:bg-black/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="hextaui-prompt-library-modal flex max-h-[94%] w-full max-w-[430px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-2">
          <div>
            <h3 className="text-[14.5px] font-semibold text-neutral-950 dark:text-white">
              {prompt.title}
            </h3>
            <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
              Fill these in and it goes into the composer, ready to send.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Scrollable fields + live preview */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 pb-3">
          {prompt.variables.map((v, idx) => {
            const palette = VAR_PALETTE[idx % VAR_PALETTE.length];
            const val = values[v.name] ?? "";
            return (
              <div key={v.name} className="space-y-1">
                <label className="flex items-center gap-1.5 text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
                  <span className={cn("size-1.5 rounded-full", palette.dot)} />
                  {v.label}
                </label>

                {v.type === "select" ? (
                  <div className="relative">
                    <select
                      value={val}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [v.name]: e.target.value }))
                      }
                      className="h-8 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-2.5 pr-8 text-[12.5px] text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                    >
                      {(v.options ?? []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                  </div>
                ) : v.type === "textarea" ? (
                  <textarea
                    rows={2}
                    value={val}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [v.name]: e.target.value }))
                    }
                    placeholder={v.placeholder}
                    className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-[12.5px] text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                ) : (
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [v.name]: e.target.value }))
                    }
                    placeholder={v.placeholder}
                    className="h-8 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-[12.5px] text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-900/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                )}

                {v.helper && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {v.helper}
                  </p>
                )}
              </div>
            );
          })}

          {/* Live Preview */}
          <div className="space-y-1 pt-0.5">
            <p className="text-[11.5px] font-medium text-neutral-800 dark:text-neutral-200">
              Preview
            </p>
            <div className="rounded-xl border border-neutral-100 bg-neutral-50/90 p-2.5 text-[12px] leading-[1.55] whitespace-pre-line text-neutral-800 dark:border-neutral-800 dark:bg-neutral-950/70 dark:text-neutral-200">
              {segments.map((seg, i) => {
                if (seg.type === "text") return <span key={i}>{seg.value}</span>;
                const palette = getVarColor(prompt, seg.name);
                const filled = (values[seg.name] ?? "").trim();
                if (filled) {
                  return (
                    <span
                      key={i}
                      className={cn(
                        "rounded-[3px] px-1 py-0.5 underline decoration-2 underline-offset-3",
                        palette.underline,
                      )}
                    >
                      {filled}
                    </span>
                  );
                }
                return (
                  <span
                    key={i}
                    className={cn(
                      "inline-block rounded-[5px] px-1.5 py-[1px] font-mono text-[11px] font-medium",
                      palette.pill,
                    )}
                  >
                    {seg.name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-neutral-100 px-5 py-3 dark:border-neutral-800">
          <button
            type="button"
            onClick={onClose}
            className="h-8 cursor-pointer rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onInsert(buildResolvedText())}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Insert
            <span className="inline-flex size-4 items-center justify-center rounded border border-white/25 text-[10px] dark:border-neutral-950/25">
              <CornerDownLeft className="size-2.5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function NewPromptView({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (item: PromptItem) => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [folder, setFolder] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [model, setModel] = useState("Chat's model");
  const [overrideSystem, setOverrideSystem] = useState(false);

  const detectedVars = useMemo(() => extractVariableNames(body), [body]);
  const canSave = title.trim().length > 0 && body.trim().length > 0;

  const handleAddTag = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const cleaned = tagInput.trim().toLowerCase().replace(/^#/, "");
    if (cleaned && !tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput("");
  };

  const handleSave = () => {
    if (!canSave) return;
    const item: PromptItem = {
      id: `custom-${Date.now()}`,
      slug: slugifyTitle(title),
      title: title.trim(),
      body: body.trim(),
      variables: detectedVars.map((name) => ({
        name,
        label: name
          .replace(/_/g, " ")
          .replace(/^\w/, (c) => c.toUpperCase()),
        type: "text",
      })),
      folder: folder || undefined,
      tags,
      favorite: false,
      usedLabel: "Never used",
      model,
      overrideSystem,
    };
    onSave(item);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-neutral-800 hover:text-neutral-950 dark:text-neutral-200 dark:hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          New prompt
        </button>
        <button
          type="button"
          disabled={!canSave}
          onClick={handleSave}
          className="h-7 cursor-pointer rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-opacity hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-950"
        >
          Save
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-4 @md:grid-cols-[1fr_170px]">
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Draft a support reply"
                className="h-8 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-xs outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Prompt
              </label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the prompt. Type {{ to add a variable, like {{customer_name}}."
                className="w-full resize-none rounded-lg border border-neutral-200 bg-white p-2.5 text-xs leading-relaxed outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
              />
              <p className="text-[11px] text-neutral-400">
                Type {"{{"} to add a variable.
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Variables
              </p>
              {detectedVars.length === 0 ? (
                <p className="text-[11.5px] text-neutral-400">
                  None yet. Add one by typing {"{{"} in the prompt.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {detectedVars.map((name, idx) => {
                    const p = VAR_PALETTE[idx % VAR_PALETTE.length];
                    return (
                      <span
                        key={name}
                        className={cn(
                          "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium",
                          p.pill,
                        )}
                      >
                        {name}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Folder
              </label>
              <div className="relative">
                <select
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  className="h-8 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-2.5 pr-7 text-xs outline-none dark:border-neutral-700 dark:bg-neutral-900"
                >
                  <option value="">No folder</option>
                  {INITIAL_FOLDERS.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Tags
              </label>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add a tag and press Enter"
                className="h-8 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-xs outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
              />
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        setTags((prev) => prev.filter((x) => x !== t))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                    >
                      #{t}
                      <X className="size-2.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                Model
              </label>
              <div className="relative">
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="h-8 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-2.5 pr-7 text-xs outline-none dark:border-neutral-700 dark:bg-neutral-900"
                >
                  <option value="Chat's model">Chat&apos;s model</option>
                  <option value="Claude Sonnet">Claude Sonnet</option>
                  <option value="GPT-4o">GPT-4o</option>
                  <option value="Gemini Pro">Gemini Pro</option>
                </select>
                <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-neutral-400" />
              </div>
              <p className="text-[10.5px] leading-snug text-neutral-400">
                Switches the chat to this model when the prompt is used.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-neutral-700 dark:text-neutral-300">
              <button
                type="button"
                role="switch"
                aria-checked={overrideSystem}
                onClick={() => setOverrideSystem((v) => !v)}
                className={cn(
                  "relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                  overrideSystem
                    ? "bg-neutral-900 dark:bg-white"
                    : "bg-neutral-200 dark:bg-neutral-700",
                )}
              >
                <span
                  className={cn(
                    "inline-block size-3.5 rounded-full bg-white shadow transition-transform dark:bg-neutral-900",
                    overrideSystem ? "translate-x-4" : "translate-x-0.5",
                  )}
                />
              </button>
              <span className="text-[11.5px] font-medium">
                Override system prompt
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HextauiPromptLibraryDemo() {
  const [prompts, setPrompts] = useState<PromptItem[]>(INITIAL_PROMPTS);
  const [nav, setNav] = useState<NavFilter>({ kind: "all" });
  const [search, setSearch] = useState("");
  const [composer, setComposer] = useState("");
  const [slashIndex, setSlashIndex] = useState(0);
  const [activePrompt, setActivePrompt] = useState<PromptItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  const composerInputRef = useRef<HTMLInputElement>(null);

  // Dynamic tag counts
  const tagList = useMemo(() => {
    const counts = new Map<string, number>();
    prompts.forEach((p) => {
      p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    });
    const ordered = [...TAG_ORDER];
    counts.forEach((_, k) => {
      if (!ordered.includes(k)) ordered.push(k);
    });
    return ordered
      .filter((k) => (counts.get(k) ?? 0) > 0)
      .map((name) => ({ name, count: counts.get(name) ?? 0 }));
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((p) => {
      if (nav.kind === "favorites" && !p.favorite) return false;
      if (nav.kind === "shared" && !p.shared) return false;
      if (nav.kind === "folder" && p.folder !== nav.name) return false;
      if (nav.kind === "tag" && !p.tags.includes(nav.name)) return false;
      if (q) {
        const hay = `${p.title} ${p.body} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [prompts, nav, search]);

  // Slash command matching when composer starts with "/"
  const slashQuery = composer.startsWith("/") ? composer.slice(1).toLowerCase() : null;
  const slashMatches = useMemo(() => {
    if (slashQuery === null) return [];
    return prompts.filter(
      (p) =>
        p.slug.includes(slashQuery) ||
        p.title.toLowerCase().includes(slashQuery),
    );
  }, [prompts, slashQuery]);

  const navHeading =
    nav.kind === "all"
      ? "All prompts"
      : nav.kind === "favorites"
        ? "Favorites"
        : nav.kind === "shared"
          ? "Shared with team"
          : nav.kind === "folder"
            ? nav.name
            : `#${nav.name}`;

  const markUsedNow = (id: string) => {
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, usedLabel: "Used just now" } : p)),
    );
  };

  const handleUsePrompt = (p: PromptItem) => {
    setOpenRowMenuId(null);
    if (p.variables.length === 0) {
      setComposer(p.body);
      markUsedNow(p.id);
      setSentBanner(null);
      return;
    }
    setActivePrompt(p);
  };

  const handleInsertResolved = (text: string) => {
    if (activePrompt) markUsedNow(activePrompt.id);
    setComposer(text);
    setActivePrompt(null);
    setSentBanner(null);
  };

  const toggleFavorite = (id: string) => {
    setPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    );
  };

  const deletePrompt = (id: string) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
    setOpenRowMenuId(null);
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (slashQuery !== null && slashMatches.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashIndex((i) => (i + 1) % slashMatches.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashIndex((i) => (i - 1 + slashMatches.length) % slashMatches.length);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const chosen = slashMatches[slashIndex] ?? slashMatches[0];
        if (chosen) {
          setComposer("");
          handleUsePrompt(chosen);
        }
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setComposer("");
        return;
      }
    }

    if (e.key === "Enter" && composer.trim() && !composer.startsWith("/")) {
      e.preventDefault();
      setSentBanner(composer.trim());
      setComposer("");
    }
  };

  const handleSendComposer = () => {
    const trimmed = composer.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("/") && slashMatches[0]) {
      setComposer("");
      handleUsePrompt(slashMatches[0]);
      return;
    }
    setSentBanner(trimmed);
    setComposer("");
  };

  const resetDemo = () => {
    setPrompts(INITIAL_PROMPTS);
    setNav({ kind: "all" });
    setSearch("");
    setComposer("");
    setActivePrompt(null);
    setCreating(false);
    setSentBanner(null);
    setDemoMenuOpen(false);
  };

  return (
    <div
      className="relative flex h-[580px] w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
      onClick={() => {
        if (demoMenuOpen) setDemoMenuOpen(false);
        if (openRowMenuId) setOpenRowMenuId(null);
      }}
    >
      {/* Top workspace header */}
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-neutral-200/80 px-3.5 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => {
            setCreating(false);
            setNav({ kind: "all" });
            setSearch("");
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-neutral-900 hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-300"
        >
          <ArrowLeft className="size-3.5" />
          Prompt Library
        </button>

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setDemoMenuOpen((v) => !v)}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <SlidersHorizontal className="size-3" />
            Demo
            <ChevronDown className="size-3 text-neutral-400" />
          </button>

          {demoMenuOpen && (
            <div className="absolute top-full right-0 z-20 mt-1.5 w-48 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
              <button
                type="button"
                onClick={() => {
                  setDemoMenuOpen(false);
                  setCreating(false);
                  setActivePrompt(prompts[0] ?? INITIAL_PROMPTS[0]);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                Open fill variables modal
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoMenuOpen(false);
                  setCreating(false);
                  setComposer("/");
                  setSlashIndex(0);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                Trigger / slash menu
              </button>
              <button
                type="button"
                onClick={resetDemo}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                Reset library
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main split body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[166px] shrink-0 overflow-y-auto border-r border-neutral-200/80 bg-neutral-50/70 p-2 dark:border-neutral-800 dark:bg-neutral-900/40">
          <p className="px-2 pb-1.5 text-[12px] font-semibold text-neutral-900 dark:text-neutral-100">
            Prompts
          </p>
          <nav className="space-y-0.5" aria-label="Prompt categories">
            <SidebarItem
              icon={<BookText className="size-3.5" />}
              label="All prompts"
              count={prompts.length}
              active={nav.kind === "all" && !creating}
              onClick={() => {
                setCreating(false);
                setNav({ kind: "all" });
              }}
            />
            <SidebarItem
              icon={<Star className="size-3.5" />}
              label="Favorites"
              count={prompts.filter((p) => p.favorite).length}
              active={nav.kind === "favorites" && !creating}
              onClick={() => {
                setCreating(false);
                setNav({ kind: "favorites" });
              }}
            />
            <SidebarItem
              icon={<Users className="size-3.5" />}
              label="Shared with team"
              count={prompts.filter((p) => Boolean(p.shared)).length}
              active={nav.kind === "shared" && !creating}
              onClick={() => {
                setCreating(false);
                setNav({ kind: "shared" });
              }}
            />
          </nav>

          <p className="mt-4 px-2 pb-1 text-[10.5px] font-medium text-neutral-400">
            Folders
          </p>
          <div className="space-y-0.5">
            {INITIAL_FOLDERS.map((folder) => {
              const count = prompts.filter((p) => p.folder === folder.name).length;
              return (
                <SidebarItem
                  key={folder.name}
                  icon={
                    folder.shared ? (
                      <FolderInput className="size-3.5" />
                    ) : (
                      <Folder className="size-3.5" />
                    )
                  }
                  label={folder.name}
                  count={count}
                  active={
                    nav.kind === "folder" && nav.name === folder.name && !creating
                  }
                  onClick={() => {
                    setCreating(false);
                    setNav({ kind: "folder", name: folder.name });
                  }}
                />
              );
            })}
          </div>

          <p className="mt-4 px-2 pb-1 text-[10.5px] font-medium text-neutral-400">
            Tags
          </p>
          <div className="space-y-0.5">
            {tagList.map((tag) => (
              <SidebarItem
                key={tag.name}
                icon={<Hash className="size-3.5" />}
                label={tag.name}
                count={tag.count}
                active={nav.kind === "tag" && nav.name === tag.name && !creating}
                onClick={() => {
                  setCreating(false);
                  setNav({ kind: "tag", name: tag.name });
                }}
              />
            ))}
          </div>
        </aside>

        {/* Right panel */}
        <section className="@container flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-neutral-950">
          {creating ? (
            <NewPromptView
              onCancel={() => setCreating(false)}
              onSave={(newItem) => {
                setPrompts((prev) => [newItem, ...prev]);
                setCreating(false);
                setNav({ kind: "all" });
              }}
            />
          ) : (
            <>
              {/* List header + search */}
              <div className="shrink-0 space-y-2.5 px-4 pt-3.5 pb-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <h2 className="truncate text-[15px] font-semibold text-neutral-950 dark:text-white">
                      {navHeading}
                    </h2>
                    <span className="text-xs font-medium text-neutral-400">
                      <NumberFlow value={filteredPrompts.length} />
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setNav({ kind: "all" });
                        setSearch("");
                      }}
                      title="Reset filters"
                      aria-label="Reset filters"
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreating(true)}
                      className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-lg bg-neutral-950 px-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                    >
                      <Plus className="size-3.5" />
                      New prompt
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search prompts"
                    className="h-8.5 w-full rounded-lg border border-neutral-200 bg-white pr-7 pl-8 text-xs text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable prompts list */}
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 pb-3">
                {filteredPrompts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      No prompts match this filter
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setNav({ kind: "all" });
                        setSearch("");
                      }}
                      className="mt-2 cursor-pointer text-xs text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Show all prompts
                    </button>
                  </div>
                ) : (
                  filteredPrompts.map((p) => (
                    <div
                      key={p.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleUsePrompt(p)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleUsePrompt(p);
                        }
                      }}
                      className="group relative cursor-pointer rounded-xl px-2.5 py-2.5 transition-colors hover:bg-neutral-100/80 focus-visible:bg-neutral-100/80 focus-visible:outline-none dark:hover:bg-neutral-900"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[13px] font-semibold text-neutral-950 dark:text-neutral-100">
                            {p.title}
                          </span>
                          {p.shared?.locked && (
                            <Lock className="size-3 shrink-0 text-neutral-400" />
                          )}
                        </div>

                        <div
                          className="flex shrink-0 items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Metadata fades out on hover, replaced by Use ↵ pill */}
                          <div className="hidden items-center gap-1.5 text-[11px] text-neutral-400 group-hover:hidden @sm:flex">
                            {p.shared && (
                              <>
                                <span
                                  title={p.shared.owner}
                                  className="inline-flex size-4 items-center justify-center rounded-full bg-neutral-100 text-[9.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                                >
                                  {p.shared.initial}
                                </span>
                                <span className="hidden max-w-[78px] truncate text-neutral-500 @lg:inline dark:text-neutral-400">
                                  {p.shared.owner}
                                </span>
                                <span className="hidden @lg:inline">·</span>
                              </>
                            )}
                            <span>{p.usedLabel}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleUsePrompt(p)}
                            className="hidden h-5.5 cursor-pointer items-center gap-1 rounded-full bg-neutral-950 px-2 text-[10.5px] font-medium text-white group-hover:inline-flex dark:bg-white dark:text-neutral-950"
                          >
                            Use
                            <CornerDownLeft className="size-2.5 opacity-80" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleFavorite(p.id)}
                            aria-label={
                              p.favorite ? "Remove favorite" : "Add favorite"
                            }
                            className={cn(
                              "inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-neutral-200/70 dark:hover:bg-neutral-800",
                              p.favorite
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-neutral-300 opacity-0 group-hover:opacity-100 hover:text-neutral-600 dark:text-neutral-600",
                            )}
                          >
                            <Star
                              className="size-3.5"
                              fill={p.favorite ? "currentColor" : "none"}
                            />
                          </button>

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenRowMenuId((cur) =>
                                  cur === p.id ? null : p.id,
                                )
                              }
                              aria-label="Prompt actions"
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                            >
                              <MoreHorizontal className="size-3.5" />
                            </button>

                            {openRowMenuId === p.id && (
                              <div className="absolute top-full right-0 z-20 mt-1 w-36 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                                <button
                                  type="button"
                                  onClick={() => handleUsePrompt(p)}
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                >
                                  <CornerDownLeft className="size-3" />
                                  Use prompt
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    toggleFavorite(p.id);
                                    setOpenRowMenuId(null);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                >
                                  <Star className="size-3" />
                                  {p.favorite ? "Unfavorite" : "Favorite"}
                                </button>
                                {!p.shared?.locked && (
                                  <button
                                    type="button"
                                    onClick={() => deletePrompt(p.id)}
                                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                                  >
                                    <Trash2 className="size-3" />
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="mt-1 line-clamp-2 text-[12px] leading-[1.6] text-neutral-500 dark:text-neutral-400">
                        {renderInlineBody(p)}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Bottom / composer bar */}
              <div className="relative shrink-0 border-t border-neutral-100 bg-white px-3.5 py-2.5 dark:border-neutral-800/80 dark:bg-neutral-950">
                {sentBanner && (
                  <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1.5 text-[11.5px] text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Check className="size-3.5 shrink-0" />
                      <span className="truncate">Sent: {sentBanner}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSentBanner(null)}
                      className="shrink-0 cursor-pointer text-emerald-700 hover:text-emerald-950 dark:text-emerald-300"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                )}

                {/* Floating slash command popover */}
                {slashQuery !== null && slashMatches.length > 0 && (
                  <div
                    role="listbox"
                    aria-label="Commands and prompts"
                    className="hextaui-prompt-library-slash absolute bottom-[calc(100%-2px)] left-3.5 z-20 w-[268px] overflow-hidden rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <p className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">
                      Commands and prompts
                    </p>
                    <div className="max-h-[210px] overflow-y-auto">
                      {slashMatches.map((p, idx) => {
                        const fieldCount = p.variables.length;
                        const isHighlighted = idx === slashIndex;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="option"
                            aria-selected={isHighlighted}
                            onMouseEnter={() => setSlashIndex(idx)}
                            onClick={() => {
                              setComposer("");
                              handleUsePrompt(p);
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                              isHighlighted
                                ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
                                : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60",
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <BookText className="size-3.5 shrink-0 text-neutral-500" />
                              <span className="truncate font-medium">
                                /{p.slug}
                              </span>
                            </span>
                            {fieldCount > 0 && (
                              <span className="shrink-0 text-[11px] text-neutral-400">
                                {fieldCount}{" "}
                                {fieldCount === 1 ? "field" : "fields"}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pr-1.5 pl-3.5 shadow-2xs transition-colors focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900">
                  <input
                    ref={composerInputRef}
                    type="text"
                    value={composer}
                    onChange={(e) => {
                      setComposer(e.target.value);
                      setSlashIndex(0);
                    }}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Ask Hexta anything. Type / for saved prompts"
                    className="min-w-0 flex-1 bg-transparent text-xs text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100"
                  />
                  <button
                    type="button"
                    disabled={!composer.trim()}
                    onClick={handleSendComposer}
                    aria-label="Send prompt"
                    className={cn(
                      "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
                      composer.trim()
                        ? "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                        : "bg-neutral-100 text-neutral-400 disabled:cursor-default dark:bg-neutral-800 dark:text-neutral-500",
                    )}
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* In-frame Variable Fill Modal */}
      {activePrompt && (
        <VariableFillModal
          prompt={activePrompt}
          onClose={() => setActivePrompt(null)}
          onInsert={handleInsertResolved}
        />
      )}
    </div>
  );
}

function SidebarItem({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-left text-[12px] transition-colors",
        active
          ? "bg-neutral-200/75 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white"
          : "text-neutral-600 hover:bg-neutral-200/45 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100",
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="shrink-0 opacity-75">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 text-[11px] text-neutral-400 tabular-nums">
        <NumberFlow value={count} />
      </span>
    </button>
  );
}
