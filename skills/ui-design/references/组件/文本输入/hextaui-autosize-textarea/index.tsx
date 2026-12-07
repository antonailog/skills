// 来源：https://hextaui.com/docs/textarea （MIT，preetsuthar17/HextaUI，textarea / use-autosize / use-invalid-shake / use-composed-ref / motion）
// 移植改动：完整保留原作 Base UI InputPrimitive + Web Animations API useAutosize 与 useInvalidShake，作用域化 [data-shake] 动画到 .hextaui-autosize-textarea-scope；提供自动增高+快捷键提交、无效提交抖动与手动拖拽三种演示。

import { useId, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Kbd } from "@/ui/kbd";
import { Label } from "@/ui/label";
import { Textarea } from "./textarea";
import "./hextaui-autosize-textarea.css";

const VIEWS = [
  { key: "autosize", label: "自动增高 + 快捷键提交" },
  { key: "shake", label: "无效提交抖动" },
  { key: "manual", label: "手动拖拽 (autoResize=false)" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const LONG_SAMPLE = `Release notes v2.4:
- Smooth Web Animations API height transitions between minRows and maxRows
- Zero animation library overhead; respects prefers-reduced-motion
- Supports Cmd/Ctrl + Enter shortcut submission inside forms
- Switches to overflow-y: auto once maxRows is reached
- Keeps scrolling smooth on long multi-paragraph notes
- Extra line to demonstrate scrolling past the 6-row cap`;

export default function HextaUIAutosizeTextareaDemo() {
  const [view, setView] = useState<View>("autosize");

  // View 1: autosize + shortcut submit
  const [note, setNote] = useState("Type multiple lines or insert a sample to watch the Web Animations height transition.");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const noteId = useId();

  // View 2: invalid shake
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [validSent, setValidSent] = useState(false);
  const feedbackId = useId();

  // View 3: manual resize
  const manualId = useId();

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setSubmitted(`已提交 ${note.trim().length} 字符（${new Date().toLocaleTimeString()}）`);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim().length < 12) {
      setValidSent(false);
      setError("请输入至少 12 个字符后再提交（提交时触发一次抖动，打字中途不抖）");
      return;
    }
    setError(null);
    setValidSent(true);
  };

  return (
    <div className="hextaui-autosize-textarea-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />

      {view === "autosize" && (
        <form onSubmit={handleNoteSubmit} className="flex w-full max-w-md flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label htmlFor={noteId}>Notes (minRows=2, maxRows=6)</Label>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Kbd>⌘</Kbd>/<Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd> 提交
            </span>
          </div>

          <Textarea
            id={noteId}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setSubmitted(null);
            }}
            minRows={2}
            maxRows={6}
            submitOnShortcut
            placeholder="Write a note…"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => setNote(LONG_SAMPLE)}
              >
                填充多行（达上限滚动）
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={() => setNote((prev) => (prev ? `${prev}\nAppended line ${prev.split("\n").length + 1}` : "Line 1"))}
              >
                + 追加一行
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => {
                  setNote("");
                  setSubmitted(null);
                }}
              >
                清空
              </Button>
            </div>

            <Button type="submit" size="sm" className="h-7 px-3 text-xs" disabled={!note.trim()}>
              提交
            </Button>
          </div>

          {submitted && (
            <p role="status" className="text-xs text-emerald-600 dark:text-emerald-400">
              {submitted}
            </p>
          )}
        </form>
      )}

      {view === "shake" && (
        <form
          noValidate
          onSubmit={handleFeedbackSubmit}
          className="flex w-full max-w-md flex-col gap-2.5"
        >
          <Label htmlFor={feedbackId}>提交无效时触发一次抖动（useInvalidShake）</Label>
          <Textarea
            id={feedbackId}
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              setValidSent(false);
              if (e.target.value.trim().length >= 12) setError(null);
            }}
            minRows={3}
            maxRows={6}
            submitOnShortcut
            shake
            aria-invalid={error ? "true" : undefined}
            placeholder="留空或少于 12 个字符点“提交校验”看横向抖动…"
          />
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : validSent ? (
            <p role="status" className="text-xs text-emerald-600 dark:text-emerald-400">
              校验通过，已提交！
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              直接点击“提交校验”按钮测试空值抖动，继续输入中途不会反复抖动。
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => {
                setFeedback("");
                setError(null);
                setValidSent(false);
              }}
            >
              重置
            </Button>
            <Button type="submit" size="sm" className="h-7 px-3 text-xs">
              提交校验
            </Button>
          </div>
        </form>
      )}

      {view === "manual" && (
        <div className="flex w-full max-w-md flex-col gap-2">
          <Label htmlFor={manualId}>关闭 autoResize（原生 resize-y）</Label>
          <Textarea
            id={manualId}
            autoResize={false}
            minRows={3}
            defaultValue="autoResize={false} 时自动切回 not-data-autoresize:resize-y，可拖拽右下角调整高度。"
          />
        </div>
      )}
    </div>
  );
}
