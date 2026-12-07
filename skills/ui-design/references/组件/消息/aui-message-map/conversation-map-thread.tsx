// 来源：https://github.com/assistant-ui/assistant-ui/blob/main/packages/ui/src/components/react/assistant-ui/elements/conversation-map.aui.tsx（MIT）
// 移植：原作从 @assistant-ui/react 运行时读 thread.messages 和视口元素/高度；这里改成直接收纯文本消息列表、自己持有滚动框和视口高度（ResizeObserver）。
// 判当前轮的阅读线 readingLine、一次遍历同时算当前轮和可见轮的 measure、只滚这个框的 select、粘在顶部的竖轨容器，都照原作。
// 消息只有纯文本，所以原作的 summarizeMessage（工具调用、图片、附件的兜底标签）和增量投影缓存简化成按轮切分 + 取首行作标题。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ConversationMap, type ConversationMapEntry } from "./conversation-map";

export interface MapMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const TITLE_LENGTH = 72;
const PREVIEW_LENGTH = 240;
const TOP_TOLERANCE = 1;

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/** 原作 readingLine：大部分时候在视口顶部，最后一屏里滑向底部，让最后几轮也能成为当前轮 */
const readingLine = (viewport: HTMLElement) => {
  const rect = viewport.getBoundingClientRect();
  const height = viewport.clientHeight;
  if (height <= 0) return rect.top + TOP_TOLERANCE;
  const remaining = viewport.scrollHeight - height - viewport.scrollTop;
  const descent = Math.min(1, Math.max(0, (height - remaining) / height));
  return rect.top + rect.height * descent + TOP_TOLERANCE;
};

const cutAtWord = (text: string, limit: number) => {
  if (text.length <= limit) return text;
  const head = text.slice(0, limit);
  const boundary = head.lastIndexOf(" ");
  return boundary > limit / 2 ? head.slice(0, boundary) : head;
};

/** 一轮 = 一条用户消息 + 回答它的助手消息；标题取提问首行，预览取回答，还没回答就取提问余下的字 */
const project = (messages: readonly MapMessage[]) => {
  const turns: { head: MapMessage; members: MapMessage[] }[] = [];
  for (const message of messages) {
    const current = turns.at(-1);
    if (message.role === "user" || !current) turns.push({ head: message, members: [message] });
    else current.members.push(message);
  }
  const turnOf = new Map<string, string>();
  const entries: ConversationMapEntry[] = turns.map(({ head, members }) => {
    for (const member of members) turnOf.set(member.id, head.id);
    const first = head.text.trim().split("\n")[0] ?? "";
    const title = cutAtWord(first, TITLE_LENGTH);
    const answer = members.find((m) => m !== head && m.text.trim());
    const preview = answer
      ? answer.text.replace(/\s+/g, " ").trim().slice(0, PREVIEW_LENGTH)
      : head.text.slice(title.length).replace(/\s+/g, " ").trim().slice(0, PREVIEW_LENGTH);
    return {
      id: head.id,
      title: title || (head.role === "user" ? "Message" : "Response"),
      ...(preview ? { preview } : {}),
    };
  });
  return { entries, turnOf };
};

export function ConversationMapThread({
  messages,
  side = "left",
  className,
  renderMessage,
}: {
  messages: readonly MapMessage[];
  side?: "left" | "right";
  className?: string;
  renderMessage: (message: MapMessage) => React.ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [visibleIds, setVisibleIds] = useState<readonly string[]>([]);
  const { entries, turnOf } = useMemo(() => project(messages), [messages]);
  const turnOfRef = useRef(turnOf);

  useEffect(() => {
    turnOfRef.current = turnOf;
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    let frame = 0;
    const measure = () => {
      frame = 0;
      setViewportHeight(viewport.clientHeight);
      const owners = turnOfRef.current;
      const view = viewport.getBoundingClientRect();
      const line = readingLine(viewport);

      let current: string | undefined;
      const onScreen: string[] = [];
      for (const element of viewport.querySelectorAll<HTMLElement>("[data-message-id]")) {
        const box = element.getBoundingClientRect();
        if (box.top >= view.bottom) break;
        const id = element.dataset["messageId"];
        const head = id === undefined ? undefined : owners.get(id);
        if (head === undefined) continue;
        if (box.top <= line) current = head;
        if (box.bottom > view.top && !onScreen.includes(head)) onScreen.push(head);
      }

      setActiveId(current ?? owners.values().next().value);
      setVisibleIds((previous) => (sameIds(previous, onScreen) ? previous : onScreen));
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    schedule();
    viewport.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      viewport.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, []);

  const select = useCallback((id: string) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    for (const element of viewport.querySelectorAll<HTMLElement>("[data-message-id]")) {
      if (element.dataset["messageId"] !== id) continue;
      // scrollIntoView 会连带滚动外层页面，原作只滚这个视口
      const top =
        element.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top +
        viewport.scrollTop;
      viewport.scrollTo({ top, behavior: "smooth" });
      return;
    }
  }, []);

  return (
    <div
      ref={viewportRef}
      className={cn("relative flex flex-1 flex-col overflow-y-scroll", className)}
    >
      <div
        data-slot="conversation-map-rail"
        className="pointer-events-none sticky top-0 z-10 h-0 w-full max-sm:hidden"
      >
        <div
          className={cn(
            "pointer-events-auto absolute top-0 px-3 py-10",
            side === "right" ? "right-0" : "left-0",
          )}
          style={{ height: viewportHeight }}
        >
          <ConversationMap
            entries={entries}
            activeId={activeId}
            visibleIds={visibleIds}
            onSelect={select}
            side={side === "right" ? "left" : "right"}
          />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-6 py-10">
        {messages.map((message) => (
          <div key={message.id} data-message-id={message.id}>
            {renderMessage(message)}
          </div>
        ))}
      </div>
    </div>
  );
}
