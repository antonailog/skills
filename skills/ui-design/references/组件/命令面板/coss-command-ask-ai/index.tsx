// 来源：https://coss.com/ui/particles?tags=command （p-command-2「Command palette with AI assistant」，cosscom/ui 仓库 apps/ui/registry/default/particles/p-command-2.tsx），MIT
// 移植改动：CommandDialog 换成框内 absolute 弹窗（见 ui.tsx），面板默认打开，点「⌘K 搜索」或框内按 ⌘K / Ctrl+K 重新打开；
// Esc 原作挂 document 捕获，改成弹窗自己的 keydown 捕获；输入框不自动聚焦（用户主动打开时才聚焦）；
// 原作 1.5s 骨架后一次性给出整段回答，这里骨架后按本地计时器逐字流式输出，流式期间底栏保持「Generating response…」，出完再显示引用按钮；
// 回答用 react-markdown 渲染（原作是按空行切成 <p> 的简易转换）；引用链接和条目点击改成在框底显示「执行了 xxx」。
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  CircleQuestionMarkIcon,
  CornerDownLeftIcon,
  SearchIcon,
  SparklesIcon,
} from "lucide-react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Button,
  Command,
  CommandCollection,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
  EmptyMedia,
  Input,
  Kbd,
  KbdGroup,
  ScrollArea,
  Skeleton,
  Spinner,
  useAutocompleteFilter,
} from "./ui";
import "./coss.css";

interface Item {
  value: string;
  label: string;
  shortcut?: string;
  keywords?: string[];
}

interface Group {
  value: string;
  items: Item[];
}

const commandGroups: Group[] = [
  {
    items: [
      { keywords: ["dash"], label: "Dashboard", shortcut: "d", value: "dashboard" },
      { keywords: ["proj"], label: "Projects", shortcut: "p", value: "projects" },
      { keywords: ["team"], label: "Team", shortcut: "t", value: "team" },
    ],
    value: "Pages",
  },
  {
    items: [
      { keywords: ["prof"], label: "Profile", shortcut: "p s", value: "profile" },
      { keywords: ["acc"], label: "Account", shortcut: "a s", value: "account" },
      { keywords: ["pref"], label: "Preferences", shortcut: "p r", value: "preferences" },
    ],
    value: "Settings",
  },
  {
    items: [
      { keywords: ["docs"], label: "Documentation", shortcut: "d o", value: "docs" },
      { keywords: ["sup"], label: "Support", shortcut: "s u", value: "support" },
      { keywords: ["feed"], label: "Feedback", shortcut: "f b", value: "feedback" },
    ],
    value: "Help",
  },
];

const MOCK_AI_RESPONSE = `To create a new project, navigate to the Projects page and click the "New Project" button in the top right corner. You'll be prompted to enter a project name and description.

Once created, you can invite team members by clicking the "Share" button and entering their email addresses. Team members will receive an invitation link via email or you can add them manually by clicking the "Add Team Member" button in the project settings.

You can customize project settings at any time by clicking the settings icon in the project header. For more information, see the Project Settings documentation.`;

const MOCK_REFERENCE_LINKS = [
  { title: "Creating Projects", url: "/docs/projects/create" },
  { title: "Team Collaboration", url: "/docs/team/collaborate" },
  { title: "Project Settings", url: "/docs/projects/settings" },
];

interface AIState {
  mode: boolean;
  query: string;
  submittedQuery: string;
  response: string;
  referenceLinks: Array<{ title: string; url: string }>;
  isGenerating: boolean;
  isStreaming: boolean;
  error: string | null;
}

const initialAIState: AIState = {
  error: null,
  isGenerating: false,
  isStreaming: false,
  mode: false,
  query: "",
  referenceLinks: [],
  response: "",
  submittedQuery: "",
};

export default function Demo() {
  const [open, setOpen] = useState(true);
  const [userOpened, setUserOpened] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  const [aiState, setAIState] = useState<AIState>(initialAIState);
  const [searchQuery, setSearchQuery] = useState("");
  const aiInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const commandResetKeyRef = useRef(0);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const resetAIState = useCallback(() => {
    clearTimers();
    setAIState(initialAIState);
  }, [clearTimers]);

  const handleItemClick = useCallback((label: string) => {
    setOpen(false);
    setSearchQuery("");
    setRan(label);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const handleBackToSearch = useCallback(() => {
    resetAIState();
    setSearchQuery("");
    commandResetKeyRef.current += 1;
    // 原作靠 Dialog 的焦点陷阱兜底；这里等重挂的输入框出来再聚焦
    requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }));
  }, [resetAIState]);

  const handleGenerateAI = useCallback(
    (queryOverride?: string) => {
      const query = queryOverride || aiState.query;
      if (!query.trim()) return;

      clearTimers();
      setAIState((prev) => ({
        ...prev,
        error: null,
        isGenerating: true,
        isStreaming: false,
        query: "",
        referenceLinks: [],
        response: "",
        submittedQuery: query,
      }));

      // 原作：1.5s 后一次给出；这里 1.5s 骨架后逐字流式
      timersRef.current.push(
        window.setTimeout(() => {
          let i = 0;
          const tick = () => {
            i = Math.min(MOCK_AI_RESPONSE.length, i + 4);
            const done = i >= MOCK_AI_RESPONSE.length;
            setAIState((prev) => ({
              ...prev,
              isGenerating: false,
              isStreaming: !done,
              response: MOCK_AI_RESPONSE.slice(0, i),
              referenceLinks: done ? MOCK_REFERENCE_LINKS : [],
            }));
            if (!done) timersRef.current.push(window.setTimeout(tick, 18));
          };
          tick();
        }, 1500),
      );
    },
    [aiState.query, clearTimers],
  );

  const handleAskAI = useCallback(() => {
    const currentQuery = searchQuery;
    setSearchQuery("");

    if (currentQuery.trim()) {
      setAIState((prev) => ({ ...prev, mode: true }));
      handleGenerateAI(currentQuery);
    } else {
      setAIState((prev) => ({ ...prev, mode: true, query: "" }));
      aiInputRef.current?.focus();
    }
  }, [searchQuery, handleGenerateAI]);

  const { contains } = useAutocompleteFilter({ sensitivity: "base" });

  const filterItem = useCallback(
    (itemValue: unknown, query: string): boolean => {
      if (typeof itemValue !== "object" || itemValue === null) return false;
      const item = itemValue as Item;
      if (contains(item.label, query)) return true;
      if (contains(item.value, query)) return true;
      if (item.keywords?.some((keyword) => contains(keyword, query))) return true;
      return false;
    },
    [contains],
  );

  const busy = aiState.isGenerating || aiState.isStreaming;

  useEffect(() => {
    if (aiState.mode && !busy) aiInputRef.current?.focus({ preventScroll: true });
  }, [aiState.mode, busy]);

  // 用户主动打开时聚焦搜索框（原作 CommandInput 带 autoFocus）
  useEffect(() => {
    if (open && userOpened) {
      const r = requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(r);
    }
  }, [open, userOpened]);

  const hasResults = useMemo(
    () => !searchQuery.trim() || commandGroups.some((group) => group.items.some((item) => filterItem(item, searchQuery))),
    [searchQuery, filterItem],
  );

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      setOpen(newOpen);
      if (!newOpen) {
        setSearchQuery("");
        resetAIState();
        // Base UI Dialog 关闭后把焦点还给触发按钮，这里照做（焦点留在框内，⌘K 才能再打开）
        triggerRef.current?.focus({ preventScroll: true });
      }
    },
    [resetAIState],
  );

  return (
    <div
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (open) handleOpenChange(false);
          else {
            setUserOpened(true);
            setOpen(true);
          }
        }
      }}
      className="coss-command-ask-ai-root relative h-[520px] w-full overflow-hidden rounded-xl border bg-background text-foreground outline-none"
    >
      {/* 页面背景 + 触发按钮（原作演示是一个 outline 按钮「Cmdk with AI」） */}
      <div className="flex h-12 items-center justify-between border-b px-4">
        <span className="text-sm font-medium">Acme</span>
        <Button
          ref={triggerRef}
          variant="outline"
          onClick={() => {
            setUserOpened(true);
            setOpen(true);
          }}
        >
          <SearchIcon />
          搜索
          <Kbd>⌘K</Kbd>
        </Button>
      </div>
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted/70" />
        <div className="h-3 w-1/2 rounded bg-muted/70" />
        <div className="grid grid-cols-3 gap-3 pt-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-muted/60" />
          ))}
        </div>
      </div>

      <CommandDialogPopup
        open={open}
        onOpenChange={handleOpenChange}
        onKeyDownCapture={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          if (aiState.mode) handleBackToSearch();
          else handleOpenChange(false);
        }}
      >
        {!aiState.mode ? (
          <Command filter={filterItem} items={commandGroups} key={commandResetKeyRef.current}>
            <div className="relative flex items-center *:first:flex-1">
              <CommandInput
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    e.preventDefault();
                    handleAskAI();
                  }
                  if (e.key === "Enter" && !hasResults && searchQuery.trim()) {
                    e.preventDefault();
                    handleAskAI();
                  }
                }}
                placeholder="Type a command or search..."
                ref={searchInputRef}
                value={searchQuery}
              />
              <Button
                className="me-2.5 rounded-md not-hover:text-muted-foreground text-sm sm:text-xs"
                onClick={handleAskAI}
                size="sm"
                variant="ghost"
              >
                <SparklesIcon className="size-4 sm:size-3.5" />
                Ask AI
                <Kbd className="ms-0.5 -me-1.5">Tab</Kbd>
              </Button>
            </div>
            <CommandPanel>
              <CommandEmpty className="not-empty:py-12">
                {searchQuery.trim() && (
                  <div className="wrap-break-word flex flex-col flex-wrap items-center gap-2">
                    <EmptyMedia>
                      <SearchIcon />
                    </EmptyMedia>
                    <p>No results found.</p>
                    <p>
                      Press <Kbd>Enter</Kbd> to ask AI about:
                      <br /> <strong className="font-medium text-foreground">{searchQuery}</strong>
                    </p>
                  </div>
                )}
              </CommandEmpty>
              <CommandList>
                {(group: Group) => (
                  <Fragment key={group.value}>
                    <CommandGroup items={group.items}>
                      <CommandGroupLabel>{group.value}</CommandGroupLabel>
                      <CommandCollection>
                        {(item: Item) => (
                          <CommandItem key={item.value} onClick={() => handleItemClick(item.label)} value={item}>
                            <span className="flex-1">{item.label}</span>
                            {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
                          </CommandItem>
                        )}
                      </CommandCollection>
                    </CommandGroup>
                    <CommandSeparator />
                  </Fragment>
                )}
              </CommandList>
            </CommandPanel>
            <CommandFooter>
              {hasResults ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <KbdGroup>
                        <Kbd>
                          <ArrowUpIcon />
                        </Kbd>
                        <Kbd>
                          <ArrowDownIcon />
                        </Kbd>
                      </KbdGroup>
                      <span>Navigate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Kbd>
                        <CornerDownLeftIcon />
                      </Kbd>
                      <span>Open</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Kbd>Esc</Kbd>
                    <span>Close</span>
                  </div>
                </>
              ) : (
                <div className="ms-auto flex items-center gap-2">
                  <Kbd>Esc</Kbd>
                  <span>Close</span>
                </div>
              )}
            </CommandFooter>
          </Command>
        ) : (
          <Command>
            <div className="flex items-center *:first:flex-1">
              <div className="px-2.5 py-1.5">
                <div className="relative w-full">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 start-px z-10 flex items-center ps-[calc(--spacing(3)-1px)] opacity-80 has-[+[data-size=sm]]:ps-[calc(--spacing(2.5)-1px)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5"
                    data-slot="autocomplete-start-addon"
                  >
                    <SparklesIcon />
                  </div>
                  <Input
                    aria-label="AI query input"
                    className="border-transparent! bg-transparent! shadow-none before:hidden has-focus-visible:ring-0 *:data-[slot=input]:ps-[calc(--spacing(8.5)-1px)] sm:*:data-[slot=input]:ps-[calc(--spacing(8)-1px)]"
                    disabled={busy}
                    onChange={(e) => setAIState((prev) => ({ ...prev, query: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !busy) handleGenerateAI();
                    }}
                    placeholder="Ask AI anything…"
                    ref={aiInputRef}
                    size="lg"
                    value={aiState.query}
                  />
                </div>
              </div>
              <Button
                className="me-2.5 rounded-md not-hover:text-muted-foreground text-sm sm:text-xs"
                onClick={handleBackToSearch}
                size="sm"
                variant="ghost"
              >
                <ArrowLeftIcon className="size-4 sm:size-3.5" />
                Back to search
                <Kbd className="ms-0.5 -me-1.5">Esc</Kbd>
              </Button>
            </div>
            <CommandPanel>
              <ScrollArea overscrollContain scrollbarGutter scrollFade>
                <div className="p-5">
                  {!aiState.isGenerating && !aiState.response && !aiState.error && (
                    <div className="flex items-center justify-center py-12">
                      <p className="text-muted-foreground text-sm">
                        Ask AI anything and press <Kbd>Enter</Kbd> to get started.
                      </p>
                    </div>
                  )}

                  {aiState.error && (
                    <div aria-live="polite" className="text-destructive text-sm" role="alert">
                      {aiState.error}
                    </div>
                  )}

                  {aiState.isGenerating && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/5" />
                      </div>
                    </div>
                  )}

                  {aiState.response && !aiState.isGenerating && (
                    <>
                      <div
                        aria-live="polite"
                        className="text-muted-foreground text-sm **:[a]:underline **:[a]:underline-offset-4 **:[code]:rounded-md **:[code]:bg-muted **:[code]:px-[0.3rem] **:[code]:py-[0.2rem] **:[code]:font-mono **:[p]:not-first:mt-3 **:[p]:leading-relaxed **:[strong,a]:font-medium **:[strong,a]:text-foreground"
                      >
                        <ReactMarkdown>{aiState.response}</ReactMarkdown>
                      </div>
                      {aiState.referenceLinks.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {aiState.referenceLinks.map((link, index) => (
                            <Button
                              key={`${link.url}-${index}`}
                              render={
                                // biome-ignore lint/a11y/useAnchorContent: Button 把文字塞进 <a>
                                <a
                                  href={link.url}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setRan(`打开 ${link.title}`);
                                  }}
                                />
                              }
                              size="sm"
                              variant="secondary"
                            >
                              {link.title}
                            </Button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </ScrollArea>
            </CommandPanel>

            <CommandFooter>
              {busy ? (
                <div aria-live="polite" className="flex items-center gap-2">
                  <div className="flex h-5 items-center justify-center">
                    <Spinner className="size-3" />
                  </div>
                  <span className="animate-pulse">Generating response…</span>
                </div>
              ) : aiState.response ? (
                <div className="flex items-center gap-2">
                  <div className="flex h-5 items-center justify-center">
                    <CircleQuestionMarkIcon className="size-3" />
                  </div>
                  You asked: <span>&quot;{aiState.submittedQuery}&quot;</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Kbd>
                    <CornerDownLeftIcon />
                  </Kbd>
                  <span>Ask AI</span>
                </div>
              )}
            </CommandFooter>
          </Command>
        )}
      </CommandDialogPopup>

      {ran && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[60] flex justify-center">
          <span className="rounded-md bg-neutral-900/85 px-3 py-1.5 text-xs text-white dark:bg-white/90 dark:text-neutral-900">
            执行了 {ran}
          </span>
        </div>
      )}
    </div>
  );
}
