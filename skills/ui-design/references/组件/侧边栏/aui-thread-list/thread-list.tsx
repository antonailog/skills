// 复制自 assistant-ui（https://r.assistant-ui.com/thread-list.json，MIT）的 elements/thread-list.aui.tsx
// 移植：@assistant-ui/react 运行时（useAuiState、ThreadListPrimitive、ThreadListItemPrimitive、ThreadListItemMorePrimitive）换成本文件里的本地 context；
// More 菜单原本就是 radix DropdownMenu，直接用 radix-ui；结构、类名、按天分组、搜索、重命名的提交 / 取消逻辑照原作
import {
  ArchiveIcon,
  Loader2Icon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "lucide-react";
import { DropdownMenu as MorePrimitive } from "radix-ui";
import {
  createContext,
  forwardRef,
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type FC,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Skeleton } from "@/ui/skeleton";

/* ---------------- 本地 state，替代 assistant-ui 运行时 ---------------- */

export type ThreadData = {
  id: string;
  title?: string;
  lastMessageAt?: Date;
  isRunning?: boolean;
};

export type ThreadListStore = {
  threads: ThreadData[];
  /** null = 当前是一个还没发消息的新对话（对应原作 New 按钮的 data-active） */
  activeId: string | null;
  isLoading: boolean;
  switchTo: (id: string) => void;
  switchToNew: () => void;
  rename: (id: string, title: string) => void;
  archive: (id: string) => void;
  remove: (id: string) => void;
};

const StoreContext = createContext<ThreadListStore | null>(null);
export const ThreadListStoreProvider = StoreContext.Provider;

const useStore = () => {
  const store = useContext(StoreContext);
  if (!store) throw new Error("ThreadList 需要 ThreadListStoreProvider");
  return store;
};

const ItemContext = createContext<ThreadData | null>(null);
const useItem = () => useContext(ItemContext)!;

/* ---------------- 以下照原作 ---------------- */

export const ThreadList: FC = () => {
  const [search, setSearch] = useState("");
  const hasThreads = useStore().threads.length > 0;

  return (
    <ThreadListRoot>
      <ThreadListNew />
      {hasThreads && (
        <ThreadListSearch value={search} onValueChange={setSearch} />
      )}
      <ThreadListItems searchQuery={hasThreads ? search : ""} />
    </ThreadListRoot>
  );
};

export const ThreadListSearch = forwardRef<
  HTMLInputElement,
  Omit<ComponentPropsWithoutRef<typeof Input>, "value" | "onChange"> & {
    value: string;
    onValueChange: (value: string) => void;
  }
>(({ className, value, onValueChange, ...props }, ref) => {
  return (
    <div data-slot="aui_thread-list-search" className="relative px-0.5 py-1">
      <SearchIcon
        data-slot="aui_thread-list-search-icon"
        className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
      />
      <Input
        ref={ref}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-label="Search threads"
        placeholder="Search threads"
        className={cn("h-8 ps-8 text-sm", className)}
        {...props}
      />
    </div>
  );
});

ThreadListSearch.displayName = "ThreadListSearch";

export const ThreadListRoot: FC<ComponentPropsWithoutRef<"div">> = ({
  className,
  ...props
}) => {
  return (
    <div
      data-slot="aui_thread-list-root"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    />
  );
};

export const ThreadListItems: FC<
  ComponentPropsWithoutRef<"div"> & { searchQuery?: string }
> = ({ className, searchQuery = "", ...props }) => {
  const { isLoading } = useStore();
  return (
    <div
      data-slot="aui_thread-list-items"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    >
      {isLoading ? (
        <ThreadListSkeleton />
      ) : (
        <ThreadListItemGroups searchQuery={searchQuery} />
      )}
    </div>
  );
};

const dateGroupLabel = (
  date: Date | undefined,
  startOfToday: number,
  startOfYesterday: number,
): string => {
  if (!date || date.getTime() >= startOfToday) return "Today";
  if (date.getTime() >= startOfYesterday) return "Yesterday";
  return "Earlier";
};

const startOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const subscribeToNextDay = (onDayChange: () => void) => {
  let timeout: number;
  const scheduleNextDay = () => {
    const now = new Date();
    const startOfTomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    ).getTime();
    timeout = window.setTimeout(() => {
      onDayChange();
      scheduleNextDay();
    }, startOfTomorrow - now.getTime());
  };
  scheduleNextDay();
  return () => window.clearTimeout(timeout);
};

const getStartOfToday = () => startOfLocalDay(new Date());
const getServerStartOfToday = () => undefined;

const useStartOfToday = () =>
  useSyncExternalStore<number | undefined>(
    subscribeToNextDay,
    getStartOfToday,
    getServerStartOfToday,
  );

export type ThreadListGroup = { label: string; indices: number[] };

export const useThreadListGroups = (searchQuery = "") => {
  const { threads } = useStore();

  const query = searchQuery.trim().toLowerCase();
  const startOfToday = useStartOfToday();

  return useMemo(() => {
    const dates = threads.map((t) => t.lastMessageAt);
    const filteredIndices = threads
      .map((t, index) => ({ t, index }))
      .filter(
        ({ t }) =>
          !query || (t.title || "New Chat").toLowerCase().includes(query),
      )
      .map(({ index }) => index);
    if (
      startOfToday === undefined ||
      !filteredIndices.some((index) => dates[index])
    ) {
      return { threads, filteredIndices, groups: null };
    }

    const yesterday = new Date(startOfToday);
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfYesterday = yesterday.getTime();
    const time = (index: number) =>
      dates[index]?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const sorted = [...filteredIndices].sort((a, b) => time(b) - time(a));

    const result: ThreadListGroup[] = [];
    for (const index of sorted) {
      const label = dateGroupLabel(
        dates[index],
        startOfToday,
        startOfYesterday,
      );
      const lastGroup = result[result.length - 1];
      if (lastGroup?.label === label) {
        lastGroup.indices.push(index);
      } else {
        result.push({ label, indices: [index] });
      }
    }
    return { threads, filteredIndices, groups: result };
  }, [threads, query, startOfToday]);
};

const ItemByIndex: FC<{ thread: ThreadData }> = ({ thread }) => (
  <ItemContext.Provider value={thread}>
    <ThreadListItem />
  </ItemContext.Provider>
);

const ThreadListItemGroups: FC<{ searchQuery?: string }> = ({
  searchQuery = "",
}) => {
  const { threads, filteredIndices, groups } =
    useThreadListGroups(searchQuery);
  const query = searchQuery.trim();

  if (query && filteredIndices.length === 0) {
    return (
      <div
        data-slot="aui_thread-list-empty"
        className="text-muted-foreground px-2.5 py-4 text-sm"
      >
        No threads found
      </div>
    );
  }

  if (!groups) {
    return filteredIndices.map((index) => (
      <ItemByIndex key={threads[index].id} thread={threads[index]} />
    ));
  }

  return groups.map((group) => (
    <Fragment key={group.label}>
      <div
        data-slot="aui_thread-list-group-label"
        className="text-muted-foreground px-2.5 pt-3 pb-1 text-xs font-medium"
      >
        {group.label}
      </div>
      {group.indices.map((index) => (
        <ItemByIndex key={threads[index].id} thread={threads[index]} />
      ))}
    </Fragment>
  ));
};

export const ThreadListNew = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Button> & { labelClassName?: string }
>(({ className, labelClassName, children, onClick, ...props }, ref) => {
  const { activeId, switchToNew } = useStore();
  return (
    <Button
      ref={ref}
      variant="ghost"
      data-slot="aui_thread-list-new"
      data-active={activeId === null ? "" : undefined}
      className={cn(
        "hover:bg-muted data-active:bg-muted h-8 justify-start gap-2 rounded-md px-2.5 text-sm font-normal",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        switchToNew();
      }}
      {...props}
    >
      {children ?? (
        <>
          <PlusIcon
            data-slot="aui_thread-list-new-icon"
            className="size-4 shrink-0"
          />
          <span
            data-slot="aui_thread-list-new-label"
            className={cn("whitespace-nowrap", labelClassName)}
          >
            New Thread
          </span>
        </>
      )}
    </Button>
  );
});

ThreadListNew.displayName = "ThreadListNew";

const ThreadListSkeleton: FC = () => {
  return (
    <div
      role="status"
      aria-label="Loading threads"
      className="flex flex-col gap-0.5"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          data-slot="aui_thread-list-skeleton-wrapper"
          className="flex h-8 items-center px-2.5"
        >
          <Skeleton
            data-slot="aui_thread-list-skeleton"
            className="h-3.5 w-full"
          />
        </div>
      ))}
    </div>
  );
};

export const ThreadListItem: FC = () => {
  const thread = useItem();
  const { activeId, switchTo } = useStore();
  const isRunning = !!thread.isRunning;
  const isActive = activeId === thread.id;
  const [isRenaming, setIsRenaming] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  useEffect(() => {
    if (isRenaming || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    triggerRef.current?.focus();
  }, [isRenaming]);

  return (
    <div
      data-slot="aui_thread-list-item"
      data-active={isActive ? "" : undefined}
      className="group hover:bg-muted focus-visible:bg-muted data-active:bg-muted has-focus-visible:bg-muted has-data-[state=open]:bg-muted relative flex h-8 items-center rounded-md transition-colors focus-visible:outline-none"
    >
      {isRenaming ? (
        <ThreadListItemRename
          onDone={(restoreFocus) => {
            restoreFocusRef.current = restoreFocus;
            setIsRenaming(false);
          }}
        />
      ) : (
        <button
          type="button"
          ref={triggerRef}
          data-slot="aui_thread-list-item-trigger"
          onClick={() => switchTo(thread.id)}
          className="focus-visible:ring-ring/50 flex h-full min-w-0 flex-1 items-center rounded-md px-2.5 text-start text-sm outline-none group-hover:pe-9 group-has-focus-visible:pe-9 group-has-data-[state=open]:pe-9 group-data-active:pe-9 focus-visible:ring-1"
        >
          {isRunning && (
            <Loader2Icon
              aria-hidden
              data-slot="aui_thread-list-item-running"
              className="text-muted-foreground me-1.5 size-3.5 shrink-0 animate-spin"
            />
          )}
          <span
            data-slot="aui_thread-list-item-title"
            className="min-w-0 flex-1 truncate"
          >
            {thread.title || "New Chat"}
          </span>
          {isRunning && <span className="sr-only">Running</span>}
        </button>
      )}
      <ThreadListItemMore onRename={() => setIsRenaming(true)} />
    </div>
  );
};

const ThreadListItemRename: FC<{
  onDone: (restoreFocus: boolean) => void;
}> = ({ onDone }) => {
  const thread = useItem();
  const { rename } = useStore();
  const title = thread.title ?? "";
  const [value, setValue] = useState(title);
  const settledRef = useRef(false);
  const selectedRef = useRef(false);

  const commit = (input: HTMLInputElement | null) => {
    if (settledRef.current) return;
    settledRef.current = true;

    const next = value.trim();
    if (!next || next === title) {
      onDone(input !== null);
      return;
    }

    Promise.resolve()
      .then(() => rename(thread.id, next))
      .then(
        () => {
          onDone(input?.matches(":focus") === true);
        },
        () => {
          settledRef.current = false;
        },
      );
  };

  const cancel = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    onDone(true);
  };

  return (
    <Input
      // 原作 autoFocus：这里是用户点了 Rename 之后才出现的输入框，不是页面加载时抢焦点
      autoFocus
      data-slot="aui_thread-list-item-rename"
      aria-label="Rename thread"
      value={value}
      className="h-7 min-w-0 flex-1 ps-2.5 pe-9 text-sm"
      onChange={(event) => setValue(event.target.value)}
      onFocus={(event) => {
        if (selectedRef.current) return;
        selectedRef.current = true;
        event.currentTarget.select();
      }}
      onBlur={() => commit(null)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)
          return;
        if (event.key === "Enter") {
          event.preventDefault();
          commit(event.currentTarget);
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancel();
        }
      }}
    />
  );
};

const moreItemClass =
  "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none";

const ThreadListItemMore: FC<{ onRename: () => void }> = ({ onRename }) => {
  const thread = useItem();
  const { archive, remove } = useStore();
  // 移植：原作的 More 菜单在选 Rename 后不把焦点还给 ··· 按钮（否则重命名输入框一出现就失焦提交）；radix 默认会还，这里拦一下
  const renamingRef = useRef(false);
  return (
    <MorePrimitive.Root>
      <MorePrimitive.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-slot="aui_thread-list-item-more"
          className="data-[state=open]:bg-accent absolute end-1.5 top-1/2 size-6 -translate-y-1/2 p-0 opacity-0 group-hover:opacity-100 group-has-focus-visible:opacity-100 group-data-active:opacity-100 data-[state=open]:opacity-100"
        >
          <MoreHorizontalIcon className="size-3.5" />
          <span className="sr-only">More options</span>
        </Button>
      </MorePrimitive.Trigger>
      <MorePrimitive.Portal>
        <MorePrimitive.Content
          side="right"
          align="start"
          sideOffset={6}
          onCloseAutoFocus={(event) => {
            if (renamingRef.current) {
              renamingRef.current = false;
              event.preventDefault();
            }
          }}
          data-slot="aui_thread-list-item-more-content"
          className="bg-popover text-popover-foreground data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:animate-out data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-32 overflow-hidden rounded-xl border p-1.5"
        >
          <MorePrimitive.Item
            data-slot="aui_thread-list-item-more-item"
            className={moreItemClass}
            onSelect={() => {
              renamingRef.current = true;
              onRename();
            }}
          >
            <PencilIcon className="size-4" />
            Rename
          </MorePrimitive.Item>
          <MorePrimitive.Item
            data-slot="aui_thread-list-item-more-item"
            className={moreItemClass}
            onSelect={() => archive(thread.id)}
          >
            <ArchiveIcon className="size-4" />
            Archive
          </MorePrimitive.Item>
          <MorePrimitive.Item
            data-slot="aui_thread-list-item-more-item"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none"
            onSelect={() => remove(thread.id)}
          >
            <TrashIcon className="size-4" />
            Delete
          </MorePrimitive.Item>
        </MorePrimitive.Content>
      </MorePrimitive.Portal>
    </MorePrimitive.Root>
  );
};
