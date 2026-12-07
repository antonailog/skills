// 来源：https://hextaui.com/docs/message ；https://hextaui.com/docs/bubble （HextaUI，preetsuthar17/HextaUI） · 许可证：MIT（HextaUI 开源仓库的免费组件）
// 移植：ui/ 下 message、bubble、avatar、marker、collapsible 照 registry 原样搬，只改了：import 路径；主题里的 animate-message-in、ease-*、ring-focus-ring、--hairline
// 换成 Demo 根 .hextaui-message-bubble 上的 --hmb-* 变量（hextaui.css，keyframes 加 id 前缀），并在作用域内补齐原作用到的 --color-* / --radius-* / 字号刻度。
// Demo 把文档页 9 个示例用 VariantTabs 切换：Message（可发消息，对方 0.9s 后自动回，新消息从发送方升起）、Assistant、Bubble、Shapes、Tail、Reactions、Group、Show more、Nested。
// 原作依赖的 HextaUI button / input-group 用工程里同名的 shadcn 组件代替；Message 示例的头像图来自 github.com，离线时显示首字母。
import * as React from "react";
import {
  IconArrowUp,
  IconChecks,
  IconChevronDown,
  IconFlame,
  IconHeart,
  IconMoodSmile,
  IconSparkles,
  IconThumbUp,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/ui/input-group";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "./ui/bubble";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Marker, MarkerContent, MarkerTime } from "./ui/marker";
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "./ui/message";
import "./hextaui.css";

/* ---------- message/demo ---------- */

type Entry = { id: number; from: "me" | "preet"; text: string };

const replies = ["Ha, that rise-in is nice.", "Try sending a few in a row.", "Each one comes in from your side."];

function MessageDemo() {
  const [entries, setEntries] = React.useState<Entry[]>([
    { id: 1, from: "preet", text: "Did the message component land?" },
    { id: 2, from: "preet", text: "Send me something and see how it arrives." },
  ]);
  const [draft, setDraft] = React.useState("");
  const nextId = React.useRef(3);
  const replyIndex = React.useRef(0);
  const replyTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const threadRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => () => clearTimeout(replyTimer.current), []);

  React.useEffect(() => {
    const thread = threadRef.current;
    if (thread) {
      thread.scrollTo({ top: thread.scrollHeight, behavior: "smooth" });
    }
  }, [entries]);

  const send = () => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setEntries((current) => [...current, { id: nextId.current++, from: "me", text }]);
    setDraft("");
    clearTimeout(replyTimer.current);
    replyTimer.current = setTimeout(() => {
      const reply = replies[replyIndex.current % replies.length];
      replyIndex.current += 1;
      setEntries((current) => [...current, { id: nextId.current++, from: "preet", text: reply }]);
    }, 900);
  };

  const runs = entries.reduce<Entry[][]>((groups, entry) => {
    const last = groups.at(-1);
    if (last && last[0].from === entry.from) {
      last.push(entry);
    } else {
      groups.push([entry]);
    }
    return groups;
  }, []);

  return (
    <div className="flex w-full max-w-md flex-col overflow-hidden rounded-xl border-(length:--hmb-hairline)">
      <div ref={threadRef} className="h-80 overflow-y-auto overscroll-none px-4 py-4">
        <MessageGroup>
          <Marker variant="separator">
            <MarkerContent>
              <MarkerTime date={new Date()} />
            </MarkerContent>
          </Marker>
          {runs.map((run, index) => {
            const mine = run[0].from === "me";
            const lastRun = index === runs.length - 1;
            return (
              <Message key={run[0].id} align={mine ? "end" : "start"}>
                {!mine && (
                  <MessageAvatar>
                    <Avatar>
                      <AvatarImage src="https://github.com/preetsuthar17.png" alt="" />
                      <AvatarFallback>PS</AvatarFallback>
                    </Avatar>
                  </MessageAvatar>
                )}
                <MessageContent>
                  {!mine && <MessageHeader>Preet</MessageHeader>}
                  <BubbleGroup shape="tail">
                    {run.map((entry) => (
                      <Bubble key={entry.id} variant={mine ? "default" : "secondary"}>
                        <BubbleContent>{entry.text}</BubbleContent>
                      </Bubble>
                    ))}
                  </BubbleGroup>
                  {mine && lastRun && (
                    <MessageFooter>
                      <IconChecks />
                      Read
                    </MessageFooter>
                  )}
                </MessageContent>
              </Message>
            );
          })}
        </MessageGroup>
      </div>
      <form
        className="border-t-(length:--hmb-hairline) p-3"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <InputGroup>
          <InputGroupTextarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Message Preet"
            aria-label="Message"
            className="min-h-10"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" variant="default" size="icon-xs" aria-label="Send" disabled={!draft.trim()}>
              <IconArrowUp />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}

/* ---------- message/assistant ---------- */

function MessageAssistant() {
  return (
    <MessageGroup className="w-full max-w-md">
      <Message align="end">
        <MessageContent>
          <Bubble variant="secondary">
            <BubbleContent>What does a concentric radius mean?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>
          <IconSparkles />
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Assistant</MessageHeader>
          <Bubble variant="ghost">
            <BubbleContent>
              An inner corner whose radius is the outer radius minus the gap between the two edges. Nested shapes then
              curve together instead of fighting each other at the corners.
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}

/* ---------- bubble/demo ---------- */

function BubbleDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble variant="secondary">
        <BubbleContent>I checked the registry output and removed the stale route.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: thumbs up">
          <span>👍</span>
        </BubbleReactions>
      </Bubble>
      <BubbleGroup>
        <Bubble align="end">
          <BubbleContent>Nice, thanks!</BubbleContent>
        </Bubble>
        <Bubble align="end">
          <BubbleContent>Did the preview deploy pick it up?</BubbleContent>
        </Bubble>
      </BubbleGroup>
      <Bubble variant="ghost">
        <BubbleContent>
          Yes. The preview at build 1482 serves the new route, and the old one now returns a 404 as expected.
        </BubbleContent>
      </Bubble>
    </div>
  );
}

/* ---------- bubble/shapes ---------- */

const shapes = [
  { shape: "uniform", description: "Every bubble fully round." },
  { shape: "joined", description: "Grouped corners tighten on the sender side." },
  { shape: "tail", description: "The last bubble of a group gets a tail." },
] as const;

function BubbleShapes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      {shapes.map(({ shape, description }) => (
        <div key={shape} className="flex flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{shape}</span> {description}
          </p>
          <BubbleGroup shape={shape}>
            <Bubble variant="secondary">
              <BubbleContent>Hey!</BubbleContent>
            </Bubble>
            <Bubble variant="secondary">
              <BubbleContent>Did the deploy land?</BubbleContent>
            </Bubble>
          </BubbleGroup>
          <BubbleGroup shape={shape}>
            <Bubble align="end">
              <BubbleContent>It did.</BubbleContent>
            </Bubble>
            <Bubble align="end">
              <BubbleContent>Hard refresh and you should see build 1482 on the dashboard.</BubbleContent>
            </Bubble>
          </BubbleGroup>
          <Bubble shape={shape} variant="secondary">
            <BubbleContent>Perfect 🙏</BubbleContent>
          </Bubble>
        </div>
      ))}
    </div>
  );
}

/* ---------- bubble/tail ---------- */

function BubbleTail() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble shape="tail">
        <BubbleContent>Pushed the fix, can you take a look?</BubbleContent>
      </Bubble>
      <Bubble shape="tail" variant="secondary" align="end">
        <BubbleContent>Looks good. Merging after CI passes.</BubbleContent>
      </Bubble>
      <Bubble shape="tail" variant="muted">
        <BubbleContent>Jamie joined the conversation</BubbleContent>
      </Bubble>
      <Bubble shape="tail" variant="tinted" align="end">
        <BubbleContent>Pinned: release notes are in the doc.</BubbleContent>
      </Bubble>
      <Bubble shape="tail" variant="outline">
        <BubbleContent>Outline bubbles never get a tail.</BubbleContent>
      </Bubble>
      <Bubble shape="tail" variant="destructive" align="end">
        <BubbleContent>Message failed to send. Tap to retry.</BubbleContent>
      </Bubble>
      <Bubble shape="tail" align="end">
        <BubbleContent>Reactions sit on the top corner.</BubbleContent>
        <BubbleReactions side="top" align="start" role="img" aria-label="Heart">
          <span>❤️</span>
        </BubbleReactions>
      </Bubble>
      <Bubble shape="tail" variant="secondary">
        <BubbleContent>ok</BubbleContent>
      </Bubble>
      <BubbleGroup shape="tail">
        <Bubble variant="secondary">
          <BubbleContent>Only the last bubble in a group</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>gets the tail.</BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}

/* ---------- bubble/reactions ---------- */

function ReactionToggle({ label, icon, initial = false }: { label: string; icon: React.ReactNode; initial?: boolean }) {
  const [pressed, setPressed] = React.useState(initial);

  return (
    <Button
      aria-label={label}
      aria-pressed={pressed}
      variant={pressed ? "default" : "secondary"}
      size="icon-xs"
      onClick={() => setPressed(!pressed)}
    >
      {icon}
    </Button>
  );
}

function BubbleReactionsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Bubble variant="secondary">
        <BubbleContent>Shipped the new onboarding flow.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: thumbs up, fire, and 8 more">
          <span>👍</span>
          <span>🔥</span>
          <span>+8</span>
        </BubbleReactions>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Reactions can anchor to the top.</BubbleContent>
        <BubbleReactions side="top" align="start" role="img" aria-label="Heart">
          <span>❤️</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="secondary">
        <BubbleContent>ok</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: party, eyes, rocket, check">
          <span>🎉</span>
          <span>👀</span>
          <span>🚀</span>
          <span>✅</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="outline">
        <BubbleContent>Interactive reactions use buttons.</BubbleContent>
        <BubbleReactions align="start">
          <ReactionToggle label="Thumbs up" icon={<IconThumbUp />} initial />
          <ReactionToggle label="Heart" icon={<IconHeart />} />
          <ReactionToggle label="Fire" icon={<IconFlame />} />
          <ReactionToggle label="Add reaction" icon={<IconMoodSmile />} />
        </BubbleReactions>
      </Bubble>
    </div>
  );
}

/* ---------- bubble/group ---------- */

function BubbleGroupDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup>
        <Bubble variant="secondary">
          <BubbleContent>Hey!</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>Did the deploy land?</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>
            Asking because the dashboard still shows the old build number and I want to confirm before I post the
            announcement.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup>
        <Bubble align="end">
          <BubbleContent>It did.</BubbleContent>
        </Bubble>
        <Bubble align="end">
          <BubbleContent>Hard refresh 🙏</BubbleContent>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup>
        <Bubble variant="outline">
          <BubbleContent>A single bubble in a group stays round.</BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}

/* ---------- bubble/show-more ---------- */

function ToggleButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "mt-1 inline-flex cursor-pointer items-center gap-1 rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-(--hmb-focus-ring) focus-visible:outline-hidden",
        className,
      )}
      {...props}
    />
  );
}

function BubbleShowMore() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble variant="secondary">
        <Collapsible render={<BubbleContent />}>
          <p>
            Here is the full incident timeline. The first alert fired at 09:12 when p95 latency crossed 800ms on the
            checkout service.
          </p>
          <CollapsibleContent>
            <p className="pt-2">
              At 09:20 we rolled back the connection pool change. Latency recovered by 09:24 and error rates returned to
              baseline by 09:31. A follow-up will add a canary stage for pool configuration.
            </p>
          </CollapsibleContent>
          <CollapsibleTrigger render={<ToggleButton />}>
            <span className="group-data-panel-open/collapsible-trigger:hidden">Show more</span>
            <span className="hidden group-data-panel-open/collapsible-trigger:inline">Show less</span>
            <IconChevronDown className="size-4 transition-transform duration-200 ease-(--hmb-ease-out-cubic) group-data-panel-open/collapsible-trigger:rotate-180 motion-reduce:transition-none" />
          </CollapsibleTrigger>
        </Collapsible>
      </Bubble>
    </div>
  );
}

/* ---------- bubble/nested ---------- */

function BubbleNested() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble align="end">
        <BubbleContent>
          <Bubble variant="tinted">
            <BubbleContent>Original: can we ship Friday?</BubbleContent>
          </Bubble>
          <p className="pt-2">Yes, Friday works.</p>
        </BubbleContent>
      </Bubble>
    </div>
  );
}

const VARIANTS = [
  { key: "message", label: "Message" },
  { key: "assistant", label: "Assistant" },
  { key: "bubble", label: "Bubble" },
  { key: "shapes", label: "Shapes" },
  { key: "tail", label: "Tail" },
  { key: "reactions", label: "Reactions" },
  { key: "group", label: "Group" },
  { key: "show-more", label: "Show more" },
  { key: "nested", label: "Nested" },
] as const;
type V = (typeof VARIANTS)[number]["key"];

const VIEWS: Record<V, () => React.ReactElement> = {
  message: MessageDemo,
  assistant: MessageAssistant,
  bubble: BubbleDemo,
  shapes: BubbleShapes,
  tail: BubbleTail,
  reactions: BubbleReactionsDemo,
  group: BubbleGroupDemo,
  "show-more": BubbleShowMore,
  nested: BubbleNested,
};

export default function Demo() {
  const [v, setV] = React.useState<V>("message");
  const View = VIEWS[v];
  return (
    <div className="hextaui-message-bubble flex w-full flex-col gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="flex min-h-[420px] w-full items-center justify-center rounded-xl border bg-background p-6">
        <View key={v} />
      </div>
    </div>
  );
}
