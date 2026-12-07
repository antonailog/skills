// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/comments-annotations/canvas-pin-comments，不是原作代码
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, MessageSquare, RotateCcw, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PinReply {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface CanvasPin {
  id: string;
  number: number;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  author: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  time: string;
  note: string;
  replies: PinReply[];
  resolved?: boolean;
}

const INITIAL_PINS: CanvasPin[] = [
  {
    id: "pin-1",
    number: 1,
    x: 24,
    y: 26,
    author: "Maya Chen",
    initials: "MC",
    avatarBg: "#f3e8ff",
    avatarText: "#581c87",
    time: "Jun 12, 09:18",
    note: "Headline still reads like the old positioning. Can we swap in the line from the approved messaging doc?",
    replies: [
      {
        id: "r-1",
        author: "Jordan Lee",
        text: "Updated the Figma copy token — will sync in the next export.",
        time: "Jun 12, 09:34",
      },
      {
        id: "r-2",
        author: "Maya Chen",
        text: "Perfect, thanks!",
        time: "Jun 12, 09:40",
      },
    ],
  },
  {
    id: "pin-2",
    number: 2,
    x: 78,
    y: 36,
    author: "Jordan Lee",
    initials: "JL",
    avatarBg: "#e0f2fe",
    avatarText: "#0c4a6e",
    time: "Jun 12, 10:02",
    note: "This illustration is the v2 export. The v3 file has the corrected brand colors, I dropped it in the assets page.",
    replies: [
      {
        id: "r-3",
        author: "Priya Nair",
        text: "Pulled v3 from assets, swapping it in now.",
        time: "Jun 12, 10:19",
      },
    ],
  },
  {
    id: "pin-3",
    number: 3,
    x: 19,
    y: 63,
    author: "Priya Nair",
    initials: "PN",
    avatarBg: "#fef3c7",
    avatarText: "#78350f",
    time: "Jun 12, 11:47",
    note: "Two primary looking buttons side by side. Should the second one be the outline variant?",
    replies: [],
  },
  {
    id: "pin-4",
    number: 4,
    x: 50,
    y: 90,
    author: "Noah Park",
    initials: "NP",
    avatarBg: "#dcfce7",
    avatarText: "#14532d",
    time: "Jun 12, 13:05",
    note: "Middle card copy overflows at 1280. Either shorten the second line or let the card grow.",
    replies: [
      {
        id: "r-4",
        author: "Maya Chen",
        text: "Trimmed 4 words from the second line so all three align.",
        time: "Jun 12, 13:22",
      },
      {
        id: "r-5",
        author: "Noah Park",
        text: "Checked at 1280px, fits cleanly now.",
        time: "Jun 12, 13:30",
      },
      {
        id: "r-6",
        author: "Jordan Lee",
        text: "Also added min-h on the card wrapper just in case.",
        time: "Jun 12, 13:41",
      },
    ],
  },
];

export default function ShadcnUiBlocksCanvasPinsDemo() {
  const [pins, setPins] = useState<CanvasPin[]>(INITIAL_PINS);
  const [activePinId, setActivePinId] = useState<string>("pin-2");
  const [hidePins, setHidePins] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [replyingPinId, setReplyingPinId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [pendingPin, setPendingPin] = useState<{ x: number; y: number } | null>(null);
  const [pendingNote, setPendingNote] = useState("");
  const canvasRef = useRef<HTMLDivElement>(null);

  const openPins = useMemo(() => pins.filter((p) => !p.resolved), [pins]);
  const resolvedCount = pins.length - openPins.length;

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hidePins) return;
    if ((e.target as HTMLElement).closest("[data-pin-control='true']")) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(94, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(93, Math.max(8, ((e.clientY - rect.top) / rect.height) * 100));
    setPendingPin({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
    setPendingNote("");
  };

  const handleCreatePin = () => {
    if (!pendingPin || !pendingNote.trim()) return;
    const nextNum = pins.reduce((max, p) => Math.max(max, p.number), 0) + 1;
    const created: CanvasPin = {
      id: `pin-${Date.now()}`,
      number: nextNum,
      x: pendingPin.x,
      y: pendingPin.y,
      author: "You",
      initials: "YO",
      avatarBg: "#e4e4e7",
      avatarText: "#18181b",
      time: "Just now",
      note: pendingNote.trim(),
      replies: [],
    };
    setPins((prev) => [...prev, created]);
    setActivePinId(created.id);
    setPendingPin(null);
    setPendingNote("");
  };

  const handleSendReply = (pinId: string) => {
    const trimmed = replyDraft.trim();
    if (!trimmed) return;
    setPins((prev) =>
      prev.map((p) =>
        p.id === pinId
          ? {
              ...p,
              replies: [
                ...p.replies,
                { id: `r-${Date.now()}`, author: "You", text: trimmed, time: "Just now" },
              ],
            }
          : p,
      ),
    );
    setExpandedReplies((prev) => ({ ...prev, [pinId]: true }));
    setReplyDraft("");
    setReplyingPinId(null);
  };

  const handleResolve = (pinId: string) => {
    setPins((prev) => prev.map((p) => (p.id === pinId ? { ...p, resolved: true } : p)));
    if (activePinId === pinId) {
      const next = openPins.find((p) => p.id !== pinId);
      setActivePinId(next?.id ?? "");
    }
  };

  const handleRestoreAll = () => {
    setPins((prev) => prev.map((p) => ({ ...p, resolved: false })));
    if (!activePinId && pins.length > 0) setActivePinId(pins[0].id);
  };

  return (
    <div className="mx-auto w-full max-w-[920px] rounded-xl border border-border/70 bg-background p-4 text-foreground shadow-xs sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[15.5px] font-semibold tracking-tight text-foreground">
            Canvas comments
          </h3>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {openPins.length} open {openPins.length === 1 ? "pin" : "pins"} on Homepage v3
            {resolvedCount > 0 && (
              <>
                {" · "}
                <button
                  type="button"
                  onClick={handleRestoreAll}
                  className="cursor-pointer font-medium text-foreground underline underline-offset-2 hover:opacity-80"
                >
                  Restore {resolvedCount} resolved
                </button>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setHidePins((h) => !h);
            setPendingPin(null);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-[12.5px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted"
        >
          {hidePins ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {hidePins ? "Show pins" : "Hide pins"}
        </button>
      </div>

      {/* Main 2-column layout */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,1.35fr)_minmax(240px,1fr)]">
        {/* Left: Canvas surface */}
        <div className="flex flex-col">
          <div className="rounded-xl border border-border/80 bg-muted/35 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-muted-foreground">
                Homepage / Desktop 1440
              </span>
              {pendingPin && (
                <span className="text-[11px] font-medium text-foreground">
                  New pin #{pins.reduce((max, p) => Math.max(max, p.number), 0) + 1}
                </span>
              )}
            </div>

            {/* Interactive SVG-like wireframe frame */}
            <div
              ref={canvasRef}
              onClick={handleCanvasClick}
              className={cn(
                "relative aspect-[1.12/1] w-full overflow-hidden rounded-xl border border-border/80 bg-background shadow-2xs select-none",
                hidePins ? "cursor-default" : "cursor-crosshair",
              )}
            >
              {/* Wireframe Mockup */}
              <div className="pointer-events-none flex h-full flex-col">
                {/* Top nav */}
                <div className="flex items-center justify-between border-b border-border/70 px-3.5 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-foreground/75" />
                    <span className="h-1.5 w-9 rounded-full bg-foreground/65" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-5 rounded-full bg-muted-foreground/30" />
                    <span className="h-1.5 w-5 rounded-full bg-muted-foreground/30" />
                    <span className="h-1.5 w-5 rounded-full bg-muted-foreground/30" />
                    <span className="h-3.5 w-7 rounded bg-foreground/85" />
                  </div>
                </div>

                {/* Hero */}
                <div className="grid grid-cols-12 gap-3 px-3.5 pt-3 pb-2.5">
                  <div className="col-span-7 flex flex-col justify-center gap-1.5">
                    <div className="h-2.5 w-[94%] rounded bg-foreground/80" />
                    <div className="h-2.5 w-[76%] rounded bg-foreground/80" />
                    <div className="mt-1 space-y-1">
                      <div className="h-1.5 w-[88%] rounded-full bg-muted-foreground/28" />
                      <div className="h-1.5 w-[80%] rounded-full bg-muted-foreground/28" />
                      <div className="h-1.5 w-[62%] rounded-full bg-muted-foreground/28" />
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="h-4.5 w-14 rounded-md bg-foreground/90" />
                      <span className="h-4.5 w-14 rounded-md border border-border bg-background" />
                    </div>
                  </div>

                  {/* Illustration placeholder */}
                  <div className="col-span-5 flex items-center justify-center rounded-lg bg-muted/80 p-1.5">
                    <svg
                      viewBox="0 0 120 90"
                      className="h-full w-full text-muted-foreground/25"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="30" cy="24" r="9" />
                      <path d="M10 80 L44 44 L67 66 L85 48 L112 80 Z" />
                    </svg>
                  </div>
                </div>

                {/* 3 feature cards */}
                <div className="mt-auto grid grid-cols-3 gap-2 px-3.5 pb-3.5">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border/70 bg-background p-2"
                    >
                      <div className="size-3 rounded-full bg-muted" />
                      <div className="mt-2 h-1.5 w-4/5 rounded-full bg-foreground/55" />
                      <div className="mt-1 h-1 w-full rounded-full bg-muted-foreground/25" />
                      <div className="mt-1 h-1 w-3/4 rounded-full bg-muted-foreground/25" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Numbered Pins */}
              <AnimatePresence>
                {!hidePins &&
                  openPins.map((pin) => {
                    const active = pin.id === activePinId;
                    return (
                      <motion.button
                        key={pin.id}
                        type="button"
                        data-pin-control="true"
                        aria-label={`Pin ${pin.number} by ${pin.author}`}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: active ? 1.12 : 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 30 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePinId(pin.id);
                          setPendingPin(null);
                        }}
                        style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                        className={cn(
                          "absolute -translate-x-1/2 -translate-y-1/2 flex size-6 cursor-pointer items-center justify-center rounded-full text-[11px] font-semibold tabular-nums shadow-sm transition-colors",
                          active
                            ? "z-20 bg-foreground text-background ring-4 ring-foreground/15"
                            : "z-10 border border-border bg-background text-foreground hover:border-foreground/50",
                        )}
                      >
                        {pin.number}
                      </motion.button>
                    );
                  })}
              </AnimatePresence>

              {/* Draft pin marker + inline popover */}
              <AnimatePresence>
                {pendingPin && !hidePins && (
                  <>
                    <motion.div
                      data-pin-control="true"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1.1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      style={{ left: `${pendingPin.x}%`, top: `${pendingPin.y}%` }}
                      className="absolute z-30 -translate-x-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground shadow-md ring-4 ring-primary/20"
                    >
                      {pins.reduce((max, p) => Math.max(max, p.number), 0) + 1}
                    </motion.div>

                    <motion.div
                      data-pin-control="true"
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute inset-x-3 bottom-3 z-30 rounded-lg border border-border bg-background/98 p-2.5 shadow-lg backdrop-blur-xs"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={pendingNote}
                          onChange={(e) => setPendingNote(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && pendingNote.trim()) handleCreatePin();
                            if (e.key === "Escape") setPendingPin(null);
                          }}
                          placeholder="Leave a note on this spot..."
                          className="min-w-0 flex-1 bg-transparent text-[12.5px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setPendingPin(null)}
                          aria-label="Cancel pin"
                          className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={!pendingNote.trim()}
                          onClick={handleCreatePin}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                            pendingNote.trim()
                              ? "bg-primary text-primary-foreground hover:bg-primary/90"
                              : "cursor-not-allowed bg-muted text-muted-foreground",
                          )}
                        >
                          <Send className="size-3" />
                          Drop
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
            Click anywhere on the canvas to drop a new pin. Pins keep their position on the frame
            when it is moved or resized.
          </p>
        </div>

        {/* Right: Comment Rail */}
        <div className="flex max-h-[420px] flex-col overflow-y-auto rounded-xl border border-border bg-background divide-y divide-border">
          {openPins.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
              <p className="text-[13px] font-medium text-foreground">All pins resolved</p>
              <p className="text-[12px] text-muted-foreground">
                Click the canvas to add a pin or restore resolved threads.
              </p>
              <button
                type="button"
                onClick={handleRestoreAll}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-[12px] font-medium hover:bg-muted"
              >
                <RotateCcw className="size-3" />
                Restore pins
              </button>
            </div>
          ) : (
            openPins.map((pin) => {
              const active = pin.id === activePinId;
              const repliesOpen = !!expandedReplies[pin.id];
              const isReplying = replyingPinId === pin.id;
              return (
                <div
                  key={pin.id}
                  onClick={() => setActivePinId(pin.id)}
                  className={cn(
                    "cursor-pointer p-3.5 transition-colors",
                    active ? "bg-muted/45" : "hover:bg-muted/20",
                  )}
                >
                  {/* Top meta row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold tabular-nums transition-colors",
                          active
                            ? "bg-foreground text-background"
                            : "bg-muted text-foreground",
                        )}
                      >
                        {pin.number}
                      </span>
                      <span
                        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-semibold select-none"
                        style={{ backgroundColor: pin.avatarBg, color: pin.avatarText }}
                      >
                        {pin.initials}
                      </span>
                      <span className="truncate text-[12.5px] font-semibold text-foreground">
                        {pin.author}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{pin.time}</span>
                  </div>

                  {/* Note body */}
                  <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/85">
                    {pin.note}
                  </p>

                  {/* Expanded replies */}
                  <AnimatePresence initial={false}>
                    {repliesOpen && pin.replies.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2.5 space-y-2 border-l-2 border-border pl-2.5">
                          {pin.replies.map((r) => (
                            <div key={r.id} className="text-[12px]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-foreground">{r.author}</span>
                                <span className="text-[10.5px] text-muted-foreground">
                                  {r.time}
                                </span>
                              </div>
                              <p className="mt-0.5 text-muted-foreground">{r.text}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Inline reply input */}
                  {isReplying && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2.5 flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1"
                    >
                      <input
                        type="text"
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && replyDraft.trim()) handleSendReply(pin.id);
                          if (e.key === "Escape") setReplyingPinId(null);
                        }}
                        placeholder="Write a reply..."
                        className="min-w-0 flex-1 bg-transparent text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={!replyDraft.trim()}
                        onClick={() => handleSendReply(pin.id)}
                        className="cursor-pointer rounded bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground disabled:opacity-40"
                      >
                        Send
                      </button>
                    </div>
                  )}

                  {/* Footer action bar */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (pin.replies.length > 0) {
                          setExpandedReplies((prev) => ({ ...prev, [pin.id]: !prev[pin.id] }));
                        }
                      }}
                      className={cn(
                        "inline-flex items-center gap-1 text-[11.5px] text-muted-foreground",
                        pin.replies.length > 0 && "cursor-pointer hover:text-foreground",
                      )}
                    >
                      <MessageSquare className="size-3" />
                      <span>
                        {pin.replies.length === 0
                          ? "No replies"
                          : `${pin.replies.length} ${pin.replies.length === 1 ? "reply" : "replies"}`}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePinId(pin.id);
                          setReplyingPinId((cur) => (cur === pin.id ? null : pin.id));
                          setReplyDraft("");
                        }}
                        className="cursor-pointer rounded px-1.5 py-0.5 text-[11.5px] font-medium text-foreground/85 hover:bg-muted"
                      >
                        Reply
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleResolve(pin.id);
                        }}
                        className="cursor-pointer rounded-md border border-border bg-background px-2 py-0.5 text-[11.5px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
