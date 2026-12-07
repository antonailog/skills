// 来源：https://www.assistant-ui.com/docs/ui/thread-list ；https://www.assistant-ui.com/elements/thread-list （registry https://r.assistant-ui.com/thread-list.json 等）· 许可证：MIT（assistant-ui/assistant-ui）
// 移植：@assistant-ui/react 运行时换成本地 state（见 thread-list.tsx 顶部）；演示页的五种状态（默认 / 加载中 / 空 / 无标题 / 长列表）用 VariantTabs 切换，另加一个「展示版」看 elements 版的未读点；
// 列表装在 threadlist-sidebar 外壳里（shadcn Sidebar），迷你框加 transform 让 Sidebar 的 fixed 定位相对框；右侧是简单的对话占位区：发一条消息会新建对话并转圈 2.5 秒，演示「运行中」
import * as React from "react";
import { ArrowUpIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/ui/sidebar";
import { Separator } from "@/ui/separator";
import {
  ThreadListStoreProvider,
  type ThreadData,
  type ThreadListStore,
} from "./thread-list";
import { ThreadListSidebar } from "./threadlist-sidebar";
import { ThreadListElement, type ThreadItem } from "./thread-list-element";

const VARIANTS = [
  { key: "default", label: "默认" },
  { key: "loading", label: "加载中" },
  { key: "empty", label: "空" },
  { key: "untitled", label: "无标题" },
  { key: "long", label: "长列表" },
  { key: "element", label: "展示版" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000);
const daysAgo = (days: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const DEFAULT_THREADS: ThreadData[] = [
  { id: "t1", title: "Plan a 3-day trip to Kyoto", lastMessageAt: ago(0.1), isRunning: true },
  { id: "t2", title: "Refactor the auth middleware", lastMessageAt: ago(0.6) },
  { id: "t3", title: "Weekly product update draft", lastMessageAt: ago(1.2) },
  { id: "t4", title: "Explain React Server Components", lastMessageAt: daysAgo(1, 15) },
  { id: "t5", title: "SQL query for monthly churn", lastMessageAt: daysAgo(1, 9) },
  { id: "t6", title: "Name ideas for a coffee brand", lastMessageAt: daysAgo(3) },
  { id: "t7", title: "Fix flaky Playwright test", lastMessageAt: daysAgo(6) },
  { id: "t8", title: "Summarize the Q3 board deck", lastMessageAt: daysAgo(12) },
];

const UNTITLED_THREADS: ThreadData[] = [
  { id: "u1", lastMessageAt: ago(0.2) },
  { id: "u2", lastMessageAt: ago(2) },
  { id: "u3", title: "Draft onboarding email", lastMessageAt: daysAgo(1) },
  { id: "u4", lastMessageAt: daysAgo(4) },
];

const LONG_TOPICS = [
  "Kubernetes ingress setup", "Regex for email validation", "Recipe for sourdough", "Compare Postgres and MySQL",
  "Translate release notes", "Tailwind v4 migration", "Write a haiku about rain", "Budget spreadsheet formula",
  "Debug memory leak in Node", "Prepare interview questions", "Design tokens naming", "GraphQL pagination",
  "Rust lifetimes explained", "Marketing plan outline", "Fix CORS error", "Book recommendations",
  "Optimize Docker image", "Explain vector databases", "Meeting notes cleanup", "OAuth PKCE flow",
];
const LONG_THREADS: ThreadData[] = Array.from({ length: 40 }, (_, i) => ({
  id: `l${i}`,
  title: `${LONG_TOPICS[i % LONG_TOPICS.length]}${i >= LONG_TOPICS.length ? " (2)" : ""}`,
  lastMessageAt: i < 6 ? ago(i * 0.7 + 0.1) : i < 12 ? daysAgo(1, 20 - i) : daysAgo(2 + i),
}));

const INITIAL: Record<Exclude<VariantKey, "element">, ThreadData[]> = {
  default: DEFAULT_THREADS,
  loading: [],
  empty: [],
  untitled: UNTITLED_THREADS,
  long: LONG_THREADS,
};

function useLocalThreadList(variant: Exclude<VariantKey, "element">) {
  const [threads, setThreads] = React.useState<ThreadData[]>(INITIAL[variant]);
  const [activeId, setActiveId] = React.useState<string | null>(
    INITIAL[variant][0]?.id ?? null,
  );
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // 默认状态里那条「运行中」的对话过几秒自己完成
  React.useEffect(() => {
    if (variant !== "default") return;
    const t = window.setTimeout(
      () => setThreads((ts) => ts.map((x) => (x.id === "t1" ? { ...x, isRunning: false } : x))),
      4000,
    );
    timers.current.push(t);
  }, [variant]);

  const run = (id: string) => {
    const t = window.setTimeout(
      () => setThreads((ts) => ts.map((x) => (x.id === id ? { ...x, isRunning: false } : x))),
      2500,
    );
    timers.current.push(t);
  };

  const send = (text: string) => {
    const now = new Date();
    if (activeId === null) {
      const id = `n${Date.now()}`;
      setThreads((ts) => [{ id, title: text.slice(0, 40), lastMessageAt: now, isRunning: true }, ...ts]);
      setActiveId(id);
      run(id);
    } else {
      setThreads((ts) => ts.map((x) => (x.id === activeId ? { ...x, lastMessageAt: now, isRunning: true } : x)));
      run(activeId);
    }
  };

  const store: ThreadListStore = {
    threads,
    activeId,
    isLoading: variant === "loading",
    switchTo: setActiveId,
    switchToNew: () => setActiveId(null),
    rename: (id, title) => setThreads((ts) => ts.map((x) => (x.id === id ? { ...x, title } : x))),
    archive: (id) => {
      setThreads((ts) => ts.filter((x) => x.id !== id));
      if (activeId === id) setActiveId(null);
    },
    remove: (id) => {
      setThreads((ts) => ts.filter((x) => x.id !== id));
      if (activeId === id) setActiveId(null);
    },
  };
  return { store, send };
}

function Thread({
  title,
  isNew,
  isRunning,
  onSend,
}: {
  title: string;
  isNew: boolean;
  isRunning: boolean;
  onSend: (text: string) => void;
}) {
  const [text, setText] = React.useState("");
  const submit = () => {
    const v = text.trim();
    if (!v) return;
    onSend(v);
    setText("");
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6">
        {isNew ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 text-center">
            <p className="text-2xl font-semibold">Hello there!</p>
            <p className="text-muted-foreground text-lg">How can I help you today?</p>
          </div>
        ) : (
          <div className="flex w-full max-w-2xl flex-col gap-6 py-8">
            <div className="bg-muted ms-auto max-w-[80%] rounded-3xl px-5 py-2.5 text-sm">{title}</div>
            {isRunning ? (
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <span className="bg-foreground size-2 animate-pulse rounded-full" />
                Thinking…
              </div>
            ) : (
              <div className="flex flex-col gap-2 text-sm leading-relaxed">
                <div className="bg-muted h-3 w-11/12 rounded" />
                <div className="bg-muted h-3 w-10/12 rounded" />
                <div className="bg-muted h-3 w-8/12 rounded" />
              </div>
            )}
          </div>
        )}
      </div>
      <div className="mx-auto w-full max-w-2xl px-6 pb-5">
        <form
          className="focus-within:ring-ring/50 flex items-center gap-2 rounded-3xl border bg-background px-4 py-2 shadow-xs focus-within:ring-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Send a message…（回车新建 / 继续对话）"
            className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent py-1 text-sm outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            className="bg-foreground text-background flex size-8 items-center justify-center rounded-full disabled:opacity-30"
            disabled={!text.trim()}
          >
            <ArrowUpIcon className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

function RuntimeExample({ variant }: { variant: Exclude<VariantKey, "element"> }) {
  const { store, send } = useLocalThreadList(variant);
  const active = store.threads.find((t) => t.id === store.activeId);
  return (
    <ThreadListStoreProvider value={store}>
      <SidebarProvider className="h-full min-h-0">
        <ThreadListSidebar className="h-full" />
        <SidebarInset className="min-h-0">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="me-2 data-[orientation=vertical]:h-4" />
            <span className="truncate text-sm font-medium">
              {active ? active.title || "New Chat" : "New Thread"}
            </span>
          </header>
          <Thread
            key={store.activeId ?? "new"}
            title={active?.title || "New Chat"}
            isNew={!active}
            isRunning={!!active?.isRunning}
            onSend={send}
          />
        </SidebarInset>
      </SidebarProvider>
    </ThreadListStoreProvider>
  );
}

const ELEMENT_THREADS: ThreadItem[] = [
  { id: "e1", title: "Plan a 3-day trip to Kyoto", time: "2m" },
  { id: "e2", title: "Refactor the auth middleware", time: "14m", unread: true },
  { id: "e3", title: "Weekly product update draft", time: "1h", unread: true },
  { id: "e4", title: "SQL query for monthly churn", time: "3h" },
  { id: "e5", title: "Name ideas for a coffee brand", time: "5h" },
];

function ElementExample() {
  const [threads, setThreads] = React.useState(ELEMENT_THREADS);
  const [active, setActive] = React.useState(0);
  return (
    <div className="flex h-full items-center justify-center bg-muted/30">
      <div className="bg-background w-full max-w-[280px] rounded-2xl border p-3 shadow-xs">
        <ThreadListElement
          threads={threads}
          activeIndex={active}
          onActiveIndexChange={(i) => {
            setActive(i);
            setThreads((ts) => ts.map((t, j) => (j === i ? { ...t, unread: false } : t)));
          }}
          onRename={(i) =>
            setThreads((ts) => ts.map((t, j) => (j === i ? { ...t, title: `${t.title} ✎` } : t)))
          }
          onDelete={(i) => {
            setThreads((ts) => ts.filter((_, j) => j !== i));
            setActive((a) => (i < a ? a - 1 : a === i ? 0 : a));
          }}
        />
      </div>
    </div>
  );
}

export default function Demo() {
  const [variant, setVariant] = React.useState<VariantKey>("default");
  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground [transform:translateZ(0)]">
        {variant === "element" ? (
          <ElementExample />
        ) : (
          <RuntimeExample key={variant} variant={variant} />
        )}
      </div>
    </div>
  );
}
