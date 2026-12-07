"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownIcon } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import type { DemoAgentState, TranscriptMessage } from "./types";

export interface AgentChatTranscriptProps {
  agentState?: DemoAgentState;
  messages: TranscriptMessage[];
  className?: string;
}

export function AgentChatTranscript({
  agentState,
  messages,
  className,
}: AgentChatTranscriptProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 120) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages, agentState]);

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 48);
  };

  return (
    <div className={cn("relative flex h-full w-full flex-col", className)}>
      <div
        ref={viewportRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 pt-28 pb-6 [scrollbar-width:thin]"
      >
        <div
          className="mx-auto flex max-w-2xl flex-col gap-3"
          aria-busy={agentState === "thinking"}
        >
          {messages.map((item) => {
            const timeStr = new Date(item.timestamp).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            );
            return (
              <div
                key={item.id}
                title={timeStr}
                className={cn(
                  "flex w-full",
                  item.isUser ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[82%] text-sm leading-relaxed",
                    item.isUser
                      ? "rounded-2xl rounded-br-sm bg-secondary px-3.5 py-2 text-secondary-foreground"
                      : "px-1 py-1 text-foreground"
                  )}
                >
                  <div className="prose prose-sm dark:prose-invert max-w-none [&_p]:m-0">
                    <Markdown remarkPlugins={[remarkGfm]}>
                      {item.message}
                    </Markdown>
                  </div>
                </div>
              </div>
            );
          })}

          {agentState === "thinking" && (
            <div
              role="status"
              className="flex items-center gap-2 px-1 py-1 text-xs"
            >
              <span className="size-2 animate-pulse rounded-full bg-foreground/70" />
              <span className="lk-asv-shimmer font-medium">Thinking...</span>
            </div>
          )}
        </div>
      </div>

      {showScrollBtn && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={() => scrollToBottom("smooth")}
          aria-label="Scroll to bottom"
          className="absolute right-4 bottom-3 z-20 rounded-full bg-background/90 shadow-sm backdrop-blur-xs"
        >
          <ArrowDownIcon className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
