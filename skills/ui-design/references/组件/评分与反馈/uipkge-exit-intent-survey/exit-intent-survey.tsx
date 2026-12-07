import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const options = [
  "Pricing was unclear",
  "Missing an integration",
  "Just browsing",
  "Security questions",
  "Something else",
];

export interface ExitIntentSurveyProps {
  defaultOpen?: boolean;
  mode?: "open" | "exit-trigger";
}

export function ExitIntentSurvey({
  defaultOpen = true,
  mode = "open",
}: ExitIntentSurveyProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [choice, setChoice] = useState("");
  const [detail, setDetail] = useState("");
  const [sent, setSent] = useState(false);
  const [seen, setSeen] = useState(defaultOpen);
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function resetAndOpen() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setChoice("");
    setDetail("");
    setSent(false);
    setOpen(true);
    setSeen(true);
  }

  function handleMouseLeave(event: React.MouseEvent<HTMLDivElement>) {
    if (mode !== "exit-trigger" || seen || open) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Trigger when cursor exits through the top edge of the preview frame.
    if (event.clientY <= rect.top + 8) {
      setSeen(true);
      setSent(false);
      setOpen(true);
    }
  }

  function submit() {
    if (!choice) return;
    setSent(true);
    setLastSubmitted(choice);
    timerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 1400);
  }

  return (
    <div
      ref={stageRef}
      data-slot="exit-intent-survey"
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[430px] w-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card"
    >
      {/* Subtle page backdrop inside the frame */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="h-2.5 w-20 rounded bg-muted" />
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-12 rounded bg-muted" />
              <span className="h-2.5 w-12 rounded bg-muted" />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium text-foreground">
              Pricing &amp; Plans
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {mode === "exit-trigger"
                ? seen
                  ? "已记录本次访问展示过调查（模拟 sessionStorage 防重复打扰），可重置再试。"
                  : "将鼠标移出本卡片顶部边缘触发退出意图调查，或直接点击下方按钮模拟触发。"
                : "弹窗关闭后可点击下方按钮随时重新打开。"}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            {["Starter", "Team", "Enterprise"].map((plan) => (
              <div
                key={plan}
                className="rounded-lg border border-border/70 bg-background/60 p-3"
              >
                <div className="text-xs font-medium text-foreground/80">
                  {plan}
                </div>
                <div className="mt-2 h-2 w-12 rounded bg-muted" />
                <div className="mt-1.5 h-2 w-16 rounded bg-muted/70" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={resetAndOpen}>
              {mode === "exit-trigger" ? "模拟移出顶部触发" : "重新打开调查"}
            </Button>
            {mode === "exit-trigger" && seen && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSeen(false);
                  setSent(false);
                  setChoice("");
                  setDetail("");
                }}
              >
                清除防重复标记
              </Button>
            )}
          </div>
          {lastSubmitted && (
            <span className="text-xs text-muted-foreground">
              上次提交：{lastSubmitted}
            </span>
          )}
        </div>
      </div>

      {/* Scoped in-card dialog backdrop & panel (avoids global Radix Dialog Esc collision) */}
      {open && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="false"
            aria-label="Exit intent survey"
            className="relative w-full max-w-md rounded-lg border border-border bg-background p-6 text-foreground shadow-lg"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 cursor-pointer rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:outline-hidden"
            >
              <X className="size-4" />
            </button>

            {!sent ? (
              <div>
                <div className="flex flex-col gap-1.5 text-left">
                  <Badge variant="secondary" className="w-fit">
                    One question
                  </Badge>
                  <h3 className="mt-3 text-xl leading-snug font-semibold text-balance">
                    What were you looking for?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    It goes to the people who build the page. No follow-up email
                    unless you ask for one.
                  </p>
                </div>

                <ToggleGroup
                  value={choice}
                  type="single"
                  variant="outline"
                  size="sm"
                  className="mt-5 flex-wrap justify-start"
                  aria-label="Reason for leaving"
                  onValueChange={(value: string) => setChoice(value ?? "")}
                >
                  {options.map((option) => (
                    <ToggleGroupItem key={option} value={option}>
                      {option}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>

                <Textarea
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  className="mt-3"
                  rows={3}
                  placeholder="Anything more (optional)"
                  aria-label="Anything more (optional)"
                />

                <div className="mt-4 flex items-center gap-2">
                  <Button disabled={!choice} onClick={submit}>
                    Send
                  </Button>
                  <Button variant="ghost" onClick={() => setOpen(false)}>
                    Skip
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center" aria-live="polite">
                <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-500/10">
                  <Check
                    className="size-5 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                </span>
                <p className="mt-3 text-sm font-medium">
                  Thanks — that is genuinely useful.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
