// 来源：https://eased.dev/components/textarea （MIT，easedui/ui，textarea.json / textarea-demo.json / eased-number-roll.json / eased-motion.json）
// 移植改动：将 Eased 全局 token 作用域化到 .eased-textarea-scope（跟随 html.dark），完整保留弹簧自动增高 Textarea、十面滚轮 NumberRoll、Base UI Field 与官方 Reply to Maya Chen 演示，并加 VariantTabs 补充临近上限警告态与无效抖动态体验。

import { useEffect, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "./button";
import { Field } from "./field";
import { Textarea } from "./textarea";
import "./eased-textarea.css";

const MAX = 280;
const TEMPLATE =
  "Thanks for flagging this, Maya. The export fails when a sheet name contains a slash, so the fix ships in tomorrow’s release. Until then, renaming the sheet works. I’ll reply here once it’s live.";

const NEAR_LIMIT =
  "Thanks for flagging this, Maya. The export fails when a sheet name contains a slash, so the fix ships in tomorrow’s release. Until then, renaming the sheet works as a reliable workaround. I’ll reply here once the hotfix is live in production and verified.";

const VIEWS = [
  { key: "reply", label: "官方场景 (Reply)" },
  { key: "states", label: "临近上限 & 校验态" },
] as const;

type View = (typeof VIEWS)[number]["key"];

function ReplyDemo() {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = () => {
    if (!value.trim()) return;
    setState("sending");
    timers.current.push(
      window.setTimeout(() => {
        setState("sent");
        setValue("");
        timers.current.push(window.setTimeout(() => setState("idle"), 1600));
      }, 900),
    );
  };

  return (
    <div className="relative flex w-full max-w-[28rem] min-w-0 flex-col overflow-hidden rounded-(--et-radius-panel) border border-(--et-line-subtle) bg-(--et-surface) et-text-ui text-(--et-text) [--pad:16px]">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--et-line-subtle) px-(--pad)">
        <p className="truncate font-medium text-(--et-text)">Reply to Maya Chen</p>
        <span className="shrink-0 et-text-ui-xs tabular-nums text-(--et-text-muted)">#4821</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <div className="flex gap-3">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-(--et-line-subtle) bg-(--et-surface-hover) et-text-ui-xs font-medium text-(--et-text-secondary) select-none"
          >
            MC
          </span>
          <div className="min-w-0">
            <p className="et-text-ui-sm text-(--et-text-muted)">Maya Chen · 2h ago</p>
            <p className="et-text-ui text-pretty text-(--et-text-secondary)">
              Exporting to CSV fails on the “Q3/Q4 forecast” sheet. Other sheets are fine.
            </p>
          </div>
        </div>

        <Field label="Reply">
          <Textarea
            value={value}
            onValueChange={setValue}
            maxLength={MAX}
            minRows={2}
            maxRows={6}
            placeholder="Write a reply…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
            }}
          />
        </Field>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" edge="start" onClick={() => setValue(TEMPLATE)}>
            Insert template
          </Button>
          <div className="flex-1" />
          <Button
            variant="primary"
            size="sm"
            loading={state === "sending"}
            disabled={!value.trim() && state === "idle"}
            focusableWhenDisabled
            onClick={send}
          >
            {state === "sent" ? "Sent" : "Send reply"}
          </Button>
        </div>
        <span role="status" className="sr-only">
          {state === "sent" ? "Reply sent" : ""}
        </span>
      </div>
    </div>
  );
}

function StatesDemo() {
  const [nearVal, setNearVal] = useState(NEAR_LIMIT);
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="flex w-full max-w-[28rem] flex-col gap-5 rounded-(--et-radius-panel) border border-(--et-line-subtle) bg-(--et-surface) p-4 et-text-ui text-(--et-text)">
      <Field label="临近字数上限（≥90% 警告色 + 滚动数字）">
        <Textarea
          value={nearVal}
          onValueChange={setNearVal}
          maxLength={MAX}
          minRows={3}
          maxRows={6}
          size="sm"
        />
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="et-text-ui font-medium text-(--et-text)">无效态横向轻抖（6px）</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setInvalid((prev) => !prev)}
          >
            {invalid ? "恢复正常" : "触发 Invalid"}
          </Button>
        </div>
        <Textarea
          defaultValue="Too short"
          minRows={2}
          maxRows={4}
          invalid={invalid}
          placeholder="Write at least 20 characters…"
        />
      </div>
    </div>
  );
}

export default function EasedTextareaDemo() {
  const [view, setView] = useState<View>("reply");

  return (
    <div className="eased-textarea-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      {view === "reply" ? <ReplyDemo /> : <StatesDemo />}
    </div>
  );
}
