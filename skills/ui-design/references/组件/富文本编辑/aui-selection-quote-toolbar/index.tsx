// Source: https://www.assistant-ui.com/docs/ui/quote | License: MIT (assistant-ui/assistant-ui)
// Ported from quote.aui.tsx: stripped @assistant-ui/react runtime/store into local React state & native Selection API positioning,
// kept exact QuoteBlock / SelectionToolbar / ComposerQuotePreview markup and Tailwind styles inside a 1500x560 mini app frame.

import * as React from "react";
import {
  ArrowUpIcon,
  BookOpenIcon,
  HighlighterIcon,
  QuoteIcon,
  RotateCcwIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

/* -------------------------------------------------------------------------- */
/* Original assistant-ui primitives (runtime-free, faithful markup & styles)  */
/* -------------------------------------------------------------------------- */

function QuoteBlockRoot({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="quote-block"
      className={cn("mb-2 flex items-start gap-1.5", className)}
      {...props}
    />
  );
}

function QuoteBlockIcon({
  className,
  ...props
}: React.ComponentProps<typeof QuoteIcon>) {
  return (
    <QuoteIcon
      data-slot="quote-block-icon"
      className={cn(
        "text-muted-foreground/60 mt-0.5 size-3 shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function QuoteBlockText({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="quote-block-text"
      className={cn(
        "text-muted-foreground/80 line-clamp-2 min-w-0 text-sm italic",
        className,
      )}
      {...props}
    />
  );
}

function QuoteBlock({ text }: { text: string }) {
  return (
    <QuoteBlockRoot>
      <QuoteBlockIcon />
      <QuoteBlockText>{text}</QuoteBlockText>
    </QuoteBlockRoot>
  );
}

function SelectionToolbarRoot({
  className,
  style,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="selection-toolbar"
      role="toolbar"
      aria-label="Selection actions"
      className={cn(
        "bg-popover absolute z-30 flex items-center gap-1 rounded-lg border px-1 py-1 shadow-md transition-opacity duration-150",
        className,
      )}
      style={style}
      {...props}
    />
  );
}

function SelectionToolbarQuote({
  className,
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="selection-toolbar-quote"
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        "text-popover-foreground hover:bg-accent flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <QuoteIcon className="size-3.5" />
          Quote
        </>
      )}
    </button>
  );
}

function ComposerQuotePreviewRoot({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-quote"
      className={cn(
        "bg-muted/60 mx-3 mt-2 flex items-start gap-2 rounded-lg px-3 py-2",
        className,
      )}
      {...props}
    />
  );
}

function ComposerQuotePreviewIcon({
  className,
  ...props
}: React.ComponentProps<typeof QuoteIcon>) {
  return (
    <QuoteIcon
      data-slot="composer-quote-icon"
      className={cn(
        "text-muted-foreground/70 mt-0.5 size-3.5 shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function ComposerQuotePreviewText({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="composer-quote-text"
      className={cn(
        "text-muted-foreground line-clamp-2 min-w-0 flex-1 text-sm",
        className,
      )}
      {...props}
    />
  );
}

function ComposerQuotePreviewDismiss({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="composer-quote-dismiss"
      aria-label="Dismiss quote"
      onClick={onClick}
      className={cn(
        "text-muted-foreground/70 hover:bg-accent hover:text-foreground shrink-0 cursor-pointer rounded-sm p-0.5 transition-colors",
        className,
      )}
      {...props}
    >
      <XIcon className="size-3.5" />
    </button>
  );
}

function ComposerQuotePreview({
  text,
  onDismiss,
}: {
  text: string;
  onDismiss: () => void;
}) {
  return (
    <ComposerQuotePreviewRoot>
      <ComposerQuotePreviewIcon />
      <ComposerQuotePreviewText>{text}</ComposerQuotePreviewText>
      <ComposerQuotePreviewDismiss onClick={onDismiss} />
    </ComposerQuotePreviewRoot>
  );
}

/* -------------------------------------------------------------------------- */
/* Demo workspace                                                             */
/* -------------------------------------------------------------------------- */

type Mode = "thread" | "article";

const VARIANTS: { key: Mode; label: string }[] = [
  { key: "thread", label: "Thread Quote (Default)" },
  { key: "article", label: "Read-only Doc + Actions" },
];

type ThreadMsg = {
  id: string;
  role: "assistant" | "user";
  quote?: string;
  content: string;
};

const INITIAL_MESSAGES: ThreadMsg[] = [
  {
    id: "m1",
    role: "assistant",
    content:
      "Selection-based quoting works directly on top of the browser's native Selection API. Drag across any phrase in this response—such as incremental adoption without a ProseMirror kernel—to surface the floating SelectionToolbar right above your highlighted range.",
  },
  {
    id: "m2",
    role: "user",
    quote: "incremental adoption without a ProseMirror kernel",
    content: "How does it compute the floating toolbar coordinates?",
  },
  {
    id: "m3",
    role: "assistant",
    content:
      "Whenever a non-collapsed range stays inside the selectable container, Range.getBoundingClientRect() returns the exact viewport rectangle of the highlight. Subtracting the container's bounding rect anchors the pill smoothly above the selection and automatically dismisses it when the selection collapses.",
  },
];

type SelectionState = {
  text: string;
  x: number;
  y: number;
};

type AnnotationNote = {
  id: string;
  kind: "Quote" | "Explain" | "Highlight";
  quote: string;
  summary: string;
};

export default function AuiSelectionQuoteToolbarDemo() {
  const [mode, setMode] = React.useState<Mode>("thread");
  const [messages, setMessages] = React.useState<ThreadMsg[]>(INITIAL_MESSAGES);
  const [draftQuote, setDraftQuote] = React.useState<string | null>(null);
  const [inputText, setInputText] = React.useState("");
  const [selection, setSelection] = React.useState<SelectionState | null>(null);
  const [annotations, setAnnotations] = React.useState<AnnotationNote[]>([
    {
      id: "a1",
      kind: "Quote",
      quote: "Range.getBoundingClientRect() returns the exact viewport rectangle",
      summary: "Anchored 10px above the selection midpoint inside the viewport.",
    },
  ]);

  const frameRef = React.useRef<HTMLDivElement>(null);
  const selectableRef = React.useRef<HTMLDivElement>(null);
  const sampleTargetRef = React.useRef<HTMLSpanElement>(null);

  const computeSelection = React.useCallback(() => {
    const sel = window.getSelection();
    const area = selectableRef.current;
    const frame = frameRef.current;
    if (!sel || sel.isCollapsed || sel.rangeCount === 0 || !area || !frame) {
      setSelection(null);
      return;
    }
    const text = sel.toString().trim();
    if (!text) {
      setSelection(null);
      return;
    }
    const range = sel.getRangeAt(0);
    if (!area.contains(range.commonAncestorContainer)) {
      setSelection(null);
      return;
    }
    const rect = range.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setSelection(null);
      return;
    }
    const rawX = rect.left - frameRect.left + rect.width / 2;
    const clampedX = Math.max(96, Math.min(frameRect.width - 96, rawX));
    const rawY = rect.top - frameRect.top - 10;
    const clampedY = Math.max(58, rawY);
    setSelection({ text, x: clampedX, y: clampedY });
  }, []);

  React.useEffect(() => {
    const onSelectionChange = () => computeSelection();
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", onSelectionChange);
    };
  }, [computeSelection]);

  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  };

  const handleQuote = () => {
    if (!selection) return;
    if (mode === "thread") {
      setDraftQuote(selection.text);
    } else {
      setAnnotations((prev) => [
        {
          id: `a-${Date.now()}`,
          kind: "Quote",
          quote: selection.text,
          summary: "Saved excerpt to side notes.",
        },
        ...prev,
      ]);
    }
    clearSelection();
  };

  const handleDocAction = (kind: "Explain" | "Highlight") => {
    if (!selection) return;
    setAnnotations((prev) => [
      {
        id: `a-${Date.now()}`,
        kind,
        quote: selection.text,
        summary:
          kind === "Explain"
            ? "AI explanation queued: breaks down how native Selection range rects track scroll containers."
            : "Pinned highlight marker for collaborative review.",
      },
      ...prev,
    ]);
    clearSelection();
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed && !draftQuote) return;
    const nextUser: ThreadMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      quote: draftQuote ?? undefined,
      content: trimmed || "Could you expand on this excerpt?",
    };
    const nextAssistant: ThreadMsg = {
      id: `ai-${Date.now() + 1}`,
      role: "assistant",
      content: draftQuote
        ? `Regarding "${draftQuote.slice(0, 72)}${draftQuote.length > 72 ? "…" : ""}": attaching the quote keeps reply context anchored to the exact passage while staying completely headless.`
        : "Try dragging over any phrase in these messages to test the floating SelectionToolbar.",
    };
    setMessages((prev) => [...prev, nextUser, nextAssistant]);
    setDraftQuote(null);
    setInputText("");
  };

  const handleSimulateSelect = () => {
    const node = sampleTargetRef.current;
    if (!node) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    computeSelection();
  };

  const handleReset = () => {
    clearSelection();
    setMessages(INITIAL_MESSAGES);
    setDraftQuote(null);
    setInputText("");
  };

  return (
    <div
      ref={frameRef}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background"
    >
      {/* Top application bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <QuoteIcon className="size-4 text-muted-foreground" />
            <span>Selection Quote Toolbar</span>
          </div>
          <VariantTabs
            items={VARIANTS}
            value={mode}
            onChange={(next) => {
              clearSelection();
              setMode(next);
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSimulateSelect}
            className="h-7 gap-1.5 text-xs"
          >
            <HighlighterIcon className="size-3.5" />
            Select sample phrase
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-7 gap-1 text-xs text-muted-foreground"
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Floating SelectionToolbar positioned relative to mini app frame */}
      {selection && (
        <SelectionToolbarRoot
          style={{
            left: selection.x,
            top: selection.y,
            transform: "translate(-50%, -100%)",
          }}
        >
          <SelectionToolbarQuote onClick={handleQuote} />
          {mode === "article" && (
            <>
              <span className="h-4 w-px bg-border" aria-hidden="true" />
              <SelectionToolbarQuote onClick={() => handleDocAction("Explain")}>
                <SparklesIcon className="size-3.5" />
                Explain
              </SelectionToolbarQuote>
              <SelectionToolbarQuote
                onClick={() => handleDocAction("Highlight")}
              >
                <HighlighterIcon className="size-3.5" />
                Highlight
              </SelectionToolbarQuote>
            </>
          )}
        </SelectionToolbarRoot>
      )}

      {mode === "thread" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Selectable thread viewport */}
          <div
            ref={selectableRef}
            onMouseUp={computeSelection}
            onScroll={() => setSelection(null)}
            className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
          >
            <div className="mx-auto max-w-2xl space-y-5">
              <p className="text-xs text-muted-foreground">
                Drag to select any text in the messages below, or click{" "}
                <span className="font-medium text-foreground">
                  Select sample phrase
                </span>{" "}
                above.
              </p>
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col",
                    msg.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-muted text-foreground"
                        : "bg-card border text-foreground shadow-xs",
                    )}
                  >
                    {msg.quote && <QuoteBlock text={msg.quote} />}
                    {idx === 0 ? (
                      <p>
                        Selection-based quoting works directly on top of the
                        browser&apos;s native Selection API. Drag across any
                        phrase in this response—such as{" "}
                        <span
                          ref={sampleTargetRef}
                          className="rounded-xs bg-primary/10 px-1 py-0.5 text-foreground"
                        >
                          incremental adoption without a ProseMirror kernel
                        </span>
                        —to surface the floating SelectionToolbar right above
                        your highlighted range.
                      </p>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Composer with ComposerQuotePreview */}
          <div className="shrink-0 border-t bg-background px-6 py-3">
            <form
              onSubmit={handleSend}
              className="mx-auto max-w-2xl rounded-xl border bg-background shadow-xs focus-within:ring-2 focus-within:ring-ring/30"
            >
              {draftQuote && (
                <ComposerQuotePreview
                  text={draftQuote}
                  onDismiss={() => setDraftQuote(null)}
                />
              )}
              <div className="flex items-center gap-2 px-3 py-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    draftQuote
                      ? "Ask a follow-up about the quoted excerpt…"
                      : "Reply or highlight text above to quote…"
                  }
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="size-8 shrink-0 rounded-lg"
                  disabled={!inputText.trim() && !draftQuote}
                  aria-label="Send message"
                >
                  <ArrowUpIcon className="size-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[1fr_320px]">
          {/* Read-only article surface */}
          <div
            ref={selectableRef}
            onMouseUp={computeSelection}
            onScroll={() => setSelection(null)}
            className="overflow-y-auto px-8 py-6"
          >
            <article className="mx-auto max-w-xl space-y-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <BookOpenIcon className="size-3.5" />
                <span>Architecture Note · Read-only Markdown</span>
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Zero-Kernel Selection Toolbars for AI Reading Surfaces
              </h2>
              <p className="text-sm leading-7 text-foreground/90">
                Many product surfaces—documentation pages, AI research reports,
                and code reviews—are primarily read-only. Loading a full rich
                text engine solely to show a floating action pill on highlighted
                prose adds unnecessary bundle weight and focus-management bugs.
              </p>
              <p className="text-sm leading-7 text-foreground/90">
                With the native{" "}
                <span
                  ref={sampleTargetRef}
                  className="rounded-xs bg-primary/10 px-1 py-0.5 text-foreground"
                >
                  Selection API and Range bounding boxes
                </span>
                , a 200-line primitive can anchor Quote, Explain, and Highlight
                actions directly above any highlighted span, while preserving
                native copy, search, and accessibility semantics.
              </p>
              <blockquote className="border-l-2 border-border pl-4 text-sm italic text-muted-foreground">
                Keep the editor kernel where users author blocks; keep selection
                primitives where users read, quote, and annotate.
              </blockquote>
            </article>
          </div>

          {/* Collected quotes & annotations sidebar */}
          <aside className="flex flex-col border-t bg-muted/20 md:border-t-0 md:border-l">
            <div className="flex items-center justify-between border-b px-4 py-2.5 text-xs font-medium text-muted-foreground">
              <span>Captured Excerpts ({annotations.length})</span>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
              {annotations.map((note) => (
                <div
                  key={note.id}
                  className="rounded-lg border bg-background p-3 shadow-xs"
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                      {note.kind}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAnnotations((prev) =>
                          prev.filter((item) => item.id !== note.id),
                        )
                      }
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Remove excerpt"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </div>
                  <QuoteBlock text={note.quote} />
                  <p className="text-xs text-muted-foreground">
                    {note.summary}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
