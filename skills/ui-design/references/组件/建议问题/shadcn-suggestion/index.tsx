// 来源：https://ui.shadcn.com/docs/ai-elements/base/suggestion ｜ 许可证：MIT（shadcn-ui/ui）
// 移植说明：内联原示例依赖的 Message / Bubble 轻封装；以带 id 前缀的局部 CSS + 滚动测量实现 scroll-fade-x 与 scrollbar-none。

import * as React from "react";
import { ArrowUpIcon, PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/ui/input-group";
import "./shadcn-suggestion.css";

const suggestions = [
  "Add a dark mode toggle",
  "Fix the failing build",
  "Write tests for the form",
  "Upgrade to Next.js 16",
  "Add a loading state",
  "Find unused dependencies",
];

const replies: Record<string, string> = {
  "Add a dark mode toggle":
    "Added a ModeToggle to the site header. It calls setTheme from next-themes.",
  "Fix the failing build":
    "The build failed on a missing import in app/page.tsx. I added it and the build passes.",
  "Write tests for the form":
    "Added four tests in signup-form.test.tsx. They cover the empty, invalid and valid states.",
  "Upgrade to Next.js 16":
    "Ran the codemod and bumped next to 16. Two routes needed async params, so I updated them.",
  "Add a loading state":
    "Added a loading.tsx to the dashboard route. It shows skeletons while the data loads.",
  "Find unused dependencies":
    "Three packages are not imported anywhere: lodash, moment and classnames. Should I remove them?",
};

function Message({
  align = "start",
  className,
  children,
}: {
  align?: "start" | "end";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1",
        align === "end" ? "items-end" : "items-start",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MessageContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("max-w-[85%] text-sm leading-relaxed", className)}>
      {children}
    </div>
  );
}

function Bubble({
  align = "start",
  variant = "muted",
  className,
  children,
}: {
  align?: "start" | "end";
  variant?: "muted" | "default";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl px-3.5 py-2 text-sm",
        variant === "muted"
          ? "bg-muted text-foreground"
          : "bg-primary text-primary-foreground",
        align === "end" ? "rounded-br-sm" : "rounded-bl-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

function BubbleContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function SuggestionDemo() {
  const [text, setText] = React.useState("");
  const [turn, setTurn] = React.useState<{
    prompt: string;
    reply: string;
  } | null>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const canSend = text.trim().length > 0;

  const updateFade = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const fadeLeft = el.scrollLeft > 2 ? Math.min(32, el.scrollLeft) : 0;
    const remaining = maxScroll - el.scrollLeft;
    const fadeRight = remaining > 2 ? Math.min(32, remaining) : 0;
    el.style.setProperty("--shadcn-suggestion-fade-left", `${fadeLeft}px`);
    el.style.setProperty("--shadcn-suggestion-fade-right", `${fadeRight}px`);
  }, []);

  React.useEffect(() => {
    updateFade();
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateFade);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateFade]);

  function send(prompt: string) {
    setTurn({
      prompt,
      reply:
        replies[prompt] ?? "This demo only knows the suggestions. Pick one.",
    });
    setText("");
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) {
      return;
    }

    send(text.trim());
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 rounded-xl border bg-background p-5 text-sm shadow-xs">
      {turn && (
        <div className="flex flex-col gap-4">
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted">
                <BubbleContent>{turn.prompt}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
          <Message>
            <MessageContent>
              <p>{turn.reply}</p>
            </MessageContent>
          </Message>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <div
          ref={scrollRef}
          onScroll={updateFade}
          className="shadcn-suggestion-scroll-fade flex gap-2 overflow-x-auto overscroll-x-contain py-0.5"
        >
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 cursor-pointer"
              onClick={() => send(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
        <form ref={formRef} onSubmit={onSubmit}>
          <InputGroup>
            <InputGroupTextarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Ask the agent to change your code..."
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  formRef.current?.requestSubmit();
                }
              }}
              className="p-3"
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                size="icon-sm"
                variant="outline"
                className="rounded-full"
                aria-label="Attach files"
              >
                <PlusIcon />
              </InputGroupButton>
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                className="ml-auto rounded-full"
                disabled={!canSend}
                aria-label="Send"
              >
                <ArrowUpIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </div>
  );
}

export default SuggestionDemo;
