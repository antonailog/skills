// 来源：https://github.com/luv-jeri/0nlyType （https://registry.directory/luv-jeri/0nlyType/agent-chat.md · 演示页 https://thedirectors.agency/ui/） · 许可证：MIT
// 移植：保留 0nlyType 瑞士平面无气泡排版：AI 正体无衬线、用户斜体衬线、横线稿纸输入框、Encl. 附件行、单选字词选择、渐墨进度句、Weingart 反白引线旁注（callout）与默认高亮「Deny」的审批弹窗；
// 审批弹窗改为迷你框内 absolute 覆层（避免 Radix Dialog 抢 Esc），不自动聚焦；CSS 变量与类名统一加 onlytype-agent-chat- 前缀并收窄到 Demo 根。

import { useEffect, useRef, useState } from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./onlytype-agent-chat.css";

type LayoutVariant = "default" | "callout";
type PermissionDecision = "pending" | "allowed" | "denied";

interface Turn {
  id: string;
  from: "agent" | "you";
  name: string;
  time: string;
  text: string;
}

interface Enclosure {
  id: string;
  name: string;
  size: string;
}

const VARIANTS = [
  { key: "default", label: "default 行内记录" },
  { key: "callout", label: "callout 旁注引线" },
] as const;

const CHOICE_OPTIONS = [
  { value: "chronological", label: "By departure hour, north to south" },
  { value: "vessel", label: "Grouped by ferry line and tonnage" },
  { value: "editorial", label: "Two-column broadsheet with margin notes" },
] as const;

const INITIAL_TURNS: Turn[] = [
  {
    id: "t1",
    from: "agent",
    name: "Ada",
    time: "09:40",
    text: "The Halden harbour schedule is open. Three crossings were moved to winter cadence, and two footnotes still cite the autumn pier.",
  },
  {
    id: "t2",
    from: "you",
    name: "You",
    time: "09:41",
    text: "Keep the morning departures intact. Compare them against last season's timetable before we set the proof.",
  },
];

export default function Demo() {
  const [variant, setVariant] = useState<LayoutVariant>("callout");
  const [turns, setTurns] = useState<Turn[]>(INITIAL_TURNS);
  const [decision, setDecision] = useState<PermissionDecision>("allowed");
  const [choiceVal, setChoiceVal] = useState<string>("editorial");
  const [choiceAnswer, setChoiceAnswer] = useState<string | undefined>(undefined);
  const [workPct, setWorkPct] = useState(100);
  const [working, setWorking] = useState(false);
  const [draft, setDraft] = useState("");
  const [enclosures, setEnclosures] = useState<Enclosure[]>([
    { id: "e1", name: "halden-winter-draft.pdf", size: "184 KB" },
  ]);

  const threadRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<number | null>(null);

  const stopWork = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setWorking(false);
  };

  useEffect(() => () => stopWork(), []);

  const replayInkWork = () => {
    stopWork();
    setWorking(true);
    setWorkPct(8);
    let pct = 8;
    intervalRef.current = window.setInterval(() => {
      pct += 11;
      if (pct >= 100) {
        setWorkPct(100);
        stopWork();
      } else {
        setWorkPct(pct);
      }
    }, 180);
  };

  const triggerPermission = () => {
    setDecision("pending");
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || working) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setTurns((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: "you", name: "You", time: nowTime, text },
    ]);
    setDraft("");
    replayInkWork();
    window.setTimeout(() => {
      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          from: "agent",
          name: "Ada",
          time: nowTime,
          text: "Noted. I have aligned the pier footnotes with the winter sheet and marked two timing discrepancies in the margin.",
        },
      ]);
      requestAnimationFrame(() => {
        threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
      });
    }, 1550);
  };

  const headerState =
    decision === "pending"
      ? { state: "waiting", label: "Waiting for permission" }
      : working
        ? { state: "working", label: "Setting the winter proof" }
        : { state: "ready", label: "Standing by" };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={replayInkWork}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放渐墨进度
        </button>
        <button
          type="button"
          onClick={triggerPermission}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ShieldAlert className="size-3.5" />
          触发审批弹窗
        </button>
      </div>

      <div className="onlytype-agent-chat-root relative h-[560px] w-full overflow-hidden rounded-xl border border-border">
        <div className="mx-auto h-full w-full max-w-3xl px-8 py-4">
          <section
            data-slot="agent-chat"
            data-variant={variant === "default" ? undefined : variant}
            className="onlytype-agent-chat-shell"
          >
            {/* Header */}
            <header className="onlytype-agent-chat-head">
              <h2>Ada — Editorial Desk</h2>
              <span className="onlytype-agent-chat-state" data-state={headerState.state}>
                <i className="onlytype-agent-chat-state-dot" aria-hidden="true" />
                <span>{headerState.label}</span>
              </span>
            </header>

            {/* Thread */}
            <div ref={threadRef} className="onlytype-agent-chat-thread">
              {/* Opening Agent message */}
              <article className="onlytype-agent-chat-msg">
                <div className="onlytype-agent-chat-msg-head">
                  <b>{turns[0].name}</b>
                  <time>{turns[0].time}</time>
                </div>
                <div className="onlytype-agent-chat-msg-body">{turns[0].text}</div>
              </article>

              {/* Quiet note (or Weingart callout pill) */}
              <div className="onlytype-agent-chat-note">
                <span className="onlytype-agent-chat-marker">
                  <i className="onlytype-agent-chat-marker-dot" aria-hidden="true" />
                  Opened the Halden folder · 4 sheets indexed.
                </span>
              </div>

              {/* User message in italic serif */}
              <article className="onlytype-agent-chat-msg" data-from="you">
                <div className="onlytype-agent-chat-msg-head">
                  <time>{turns[1].time}</time>
                  <b>{turns[1].name}</b>
                </div>
                <div className="onlytype-agent-chat-msg-body onlytype-agent-chat-yours">
                  {turns[1].text}
                </div>
              </article>

              {/* Permission receipt note */}
              <div className="onlytype-agent-chat-note">
                <span className="onlytype-agent-chat-marker" data-decision={decision}>
                  {decision !== "pending" && (
                    <i className="onlytype-agent-chat-marker-dot" aria-hidden="true" />
                  )}
                  Read last season&apos;s timetable?{" "}
                  {decision === "pending" ? (
                    <span>Waiting for your answer.</span>
                  ) : (
                    <span className="onlytype-agent-chat-yours">
                      {decision === "allowed" ? "Allowed once." : "Denied."}
                    </span>
                  )}
                </span>
              </div>

              {/* Inking work sentence */}
              <div className="onlytype-agent-chat-note">
                <span
                  className="onlytype-agent-chat-work-label"
                  style={{ "--otac-pct": `${workPct}%` } as React.CSSProperties}
                >
                  {workPct < 100
                    ? `Comparing autumn and winter crossings (${workPct}%)…`
                    : "Compared autumn and winter crossings across 18 sailings."}
                </span>
              </div>

              {/* Editorial choice block */}
              <div
                className="onlytype-agent-chat-choice"
                data-answered={choiceAnswer !== undefined ? "true" : undefined}
              >
                <div className="onlytype-agent-chat-choice-legend">
                  Which way should the timetable read?
                </div>
                <div className="flex flex-col gap-1.5" role="radiogroup">
                  {CHOICE_OPTIONS.map((opt) => {
                    const selected = (choiceAnswer ?? choiceVal) === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={choiceAnswer !== undefined}
                        data-selected={selected ? "true" : "false"}
                        onClick={() => setChoiceVal(opt.value)}
                        className="onlytype-agent-chat-choice-opt"
                      >
                        <span className="font-mono text-xs">{selected ? "●" : "○"}</span>
                        <span className={selected ? "onlytype-agent-chat-yours" : ""}>
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {choiceAnswer === undefined ? (
                  <button
                    type="button"
                    className="onlytype-agent-chat-btn-bracket"
                    onClick={() => setChoiceAnswer(choiceVal)}
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    className="onlytype-agent-chat-btn-bracket"
                    onClick={() => setChoiceAnswer(undefined)}
                  >
                    Reopen choice
                  </button>
                )}
              </div>

              {/* Additional sent turns */}
              {turns.slice(2).map((t) => (
                <article
                  key={t.id}
                  className="onlytype-agent-chat-msg"
                  data-from={t.from === "you" ? "you" : undefined}
                >
                  <div className="onlytype-agent-chat-msg-head">
                    {t.from === "you" ? (
                      <>
                        <time>{t.time}</time>
                        <b>{t.name}</b>
                      </>
                    ) : (
                      <>
                        <b>{t.name}</b>
                        <time>{t.time}</time>
                      </>
                    )}
                  </div>
                  <div
                    className={
                      t.from === "you"
                        ? "onlytype-agent-chat-msg-body onlytype-agent-chat-yours"
                        : "onlytype-agent-chat-msg-body"
                    }
                  >
                    {t.text}
                  </div>
                </article>
              ))}
            </div>

            {/* Ruled Composer */}
            <form
              className="onlytype-agent-chat-compose"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
            >
              <div>
                <label htmlFor="onlytype-agent-chat-input" className="onlytype-agent-chat-field-label">
                  Write to Ada
                </label>
                <textarea
                  id="onlytype-agent-chat-input"
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Write a margin note or revision instruction…"
                  className="onlytype-agent-chat-textarea"
                />
              </div>

              {enclosures.length > 0 && (
                <ul className="onlytype-agent-chat-encl" data-count={enclosures.length}>
                  {enclosures.map((item) => (
                    <li key={item.id} className="inline-flex items-baseline gap-1.5">
                      <span className="text-(--otac-ink)">{item.name}</span>
                      <span className="text-(--otac-pencil)">({item.size})</span>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          setEnclosures((prev) => prev.filter((e) => e.id !== item.id))
                        }
                        className="cursor-pointer border-0 bg-transparent px-0.5 text-(--otac-pencil) hover:text-(--otac-signal)"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-baseline gap-3">
                <button
                  type="button"
                  className="onlytype-agent-chat-btn-bracket"
                  onClick={() =>
                    setEnclosures((prev) => [
                      ...prev,
                      {
                        id: `e-${Date.now()}`,
                        name: `pier-footnote-${prev.length + 1}.txt`,
                        size: "12 KB",
                      },
                    ])
                  }
                >
                  Attach
                </button>
                <p className="m-0 flex-1 text-end text-[12px] text-(--otac-pencil)">
                  <kbd className="font-mono text-(--otac-graphite)">⌘</kbd>{" "}
                  <kbd className="font-mono text-(--otac-graphite)">Enter</kbd> sends
                </p>
                {working ? (
                  <button
                    type="button"
                    onClick={stopWork}
                    className="onlytype-agent-chat-btn-bracket"
                  >
                    Stop
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="onlytype-agent-chat-btn-statement"
                  >
                    Send
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* In-frame Permission Dialog (Deny highlighted by default) */}
        {decision === "pending" && (
          <div
            className="onlytype-agent-chat-dialog-backdrop"
            role="alertdialog"
            aria-modal="false"
            aria-label="Permission request"
          >
            <div className="onlytype-agent-chat-dialog">
              <div className="onlytype-agent-chat-dialog-meta">
                <span>Permission</span>
                <hr />
                <span>Halden folder, read only</span>
              </div>
              <h3 className="onlytype-agent-chat-dialog-title">
                Read last season&apos;s timetable?
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-(--otac-graphite)">
                Ada wants to inspect <code>halden-autumn-2025.csv</code> to reconcile winter
                departure footnotes. Nothing outside the Halden folder will be read or modified.
              </p>
              <div className="onlytype-agent-chat-dialog-actions">
                <button
                  type="button"
                  onClick={() => setDecision("allowed")}
                  className="onlytype-agent-chat-reply-btn"
                >
                  Allow once
                </button>
                <button
                  type="button"
                  data-default="true"
                  onClick={() => setDecision("denied")}
                  className="onlytype-agent-chat-reply-btn"
                >
                  Deny
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
