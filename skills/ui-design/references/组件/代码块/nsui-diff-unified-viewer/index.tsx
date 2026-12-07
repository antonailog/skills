// 来源：https://design.helpmarq.com/components/diff-unified-viewer（https://design.helpmarq.com/r/diff-unified-viewer.json） · 许可证：MIT（nikolas-sapa/ns-ui）
// 移植：Demo 照原作 demo.tsx（PR #482 rate-limiter diff + 三张批注卡），去掉 min-h-screen 外壳，text-ns-muted 改成带前缀变量。
// 为了能玩：widgets 放进本地 state，点任意一行在它下面插一张草稿批注（写完点 Comment 落成卡片，可删）；「Apply suggestion」点了变成已应用。
// 另加两个切换演示原作的降级状态：hunk 头写坏（原地标出，后面的行照常显示）、根本不是 diff（整段原文 + 提示）。
import { useCallback, useMemo, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { SeamDiff } from "./component";

const DIFF = `diff --git a/src/lib/rate-limiter.ts b/src/lib/rate-limiter.ts
index 4b1f9a2..7c3e881 100644
--- a/src/lib/rate-limiter.ts
+++ b/src/lib/rate-limiter.ts
@@ -1,17 +1,21 @@ export interface RateLimiterOptions {
 export interface RateLimiterOptions {
   windowMs: number;
   max: number;
+  keyPrefix?: string;
 }

 export class RateLimiter {
   private hits = new Map<string, number[]>();
+  private readonly prefix: string;

   constructor(private options: RateLimiterOptions) {
+    this.prefix = options.keyPrefix ?? "rl";
   }

-  check(key: string): boolean {
-    const now = Date.now();
-    const bucket = this.hits.get(key) ?? [];
+  check(rawKey: string): boolean {
+    const key = \`\${this.prefix}:\${rawKey}\`;
+    const now = Date.now();
+    const bucket = this.hits.get(key) ?? [];
     const cutoff = now - this.options.windowMs;
     const recent = bucket.filter((t) => t > cutoff);

@@ -18,7 +22,7 @@ export class RateLimiter {
     return true;
   }

-  reset(key: string): void {
-    this.hits.delete(key);
+  reset(rawKey: string): void {
+    this.hits.delete(\`\${this.prefix}:\${rawKey}\`);
   }
 }
`;

// 原作的降级路径：第二个 hunk 头写坏
const MALFORMED_DIFF = `--- a/src/lib/rate-limiter.ts
+++ b/src/lib/rate-limiter.ts
@@ -1,4 +1,5 @@ export interface RateLimiterOptions {
 export interface RateLimiterOptions {
   windowMs: number;
   max: number;
+  keyPrefix?: string;
 }
@@ -18,7 +22,? @@ export class RateLimiter {
-  reset(key: string): void {
-    this.hits.delete(key);
+  reset(rawKey: string): void {
+    this.hits.delete(\`\${this.prefix}:\${rawKey}\`);
   }
`;

// 原作的降级路径：输入里一个 hunk 都没有
const NOT_A_DIFF = `export class RateLimiter {
  private hits = new Map<string, number[]>();

  reset(rawKey: string): void {
    this.hits.delete(rawKey);
  }
}
`;

const mutedLabel = "mb-1 font-mono text-[11px] uppercase tracking-wide text-(--nsui-duv-muted)";

function AnnotationCard({
  kind,
  children,
}: {
  kind: "ai" | "review" | "suggestion";
  children: React.ReactNode;
}) {
  const label = kind === "ai" ? "Agent review" : kind === "review" ? "Comment · @priya" : "Suggested edit";
  return (
    <div className="rounded-sm border border-border bg-background px-3 py-2 text-[13px] leading-5 text-foreground">
      <p className={mutedLabel}>{label}</p>
      <div className="text-[13px]">{children}</div>
    </div>
  );
}

// 状态都提到 PullRequestDiff 里：原作的行 key 是顺序号，插进新批注后下面的行会重新挂载，组件内 state 会丢
function ApplySuggestion({ applied, onToggle }: { applied: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-sm border border-border px-2.5 py-1 font-mono text-[11px] text-foreground outline-none transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-(--nsui-duv-accent)"
    >
      {applied ? "Applied ✓" : "Apply suggestion"}
    </button>
  );
}

const smallButton =
  "rounded-sm border border-border px-2.5 py-1 font-mono text-[11px] text-foreground outline-none transition-colors hover:bg-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-(--nsui-duv-accent)";

/** 点行后插进去的草稿批注：写完 Comment 落成卡片，Cancel 撤掉 */
function DraftComment({
  text,
  setText,
  onSubmit,
  onCancel,
}: {
  text: string;
  setText: (text: string) => void;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) {
  return (
    <div className="rounded-sm border border-border bg-background px-3 py-2 text-[13px] leading-5 text-foreground">
      <p className={mutedLabel}>New comment · @you</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder="Leave a comment on this line…"
        className="mb-2 w-full resize-none rounded-sm border border-border bg-transparent px-2 py-1.5 text-[13px] outline-none placeholder:text-(--nsui-duv-muted) focus-visible:ring-2 focus-visible:ring-(--nsui-duv-accent)"
      />
      <div className="flex gap-2">
        <button type="button" disabled={!text.trim()} onClick={() => onSubmit(text.trim())} className={`${smallButton} disabled:opacity-40`}>
          Comment
        </button>
        <button type="button" onClick={onCancel} className={smallButton}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function PostedComment({ text, onDelete }: { text: string; onDelete: () => void }) {
  return (
    <div className="rounded-sm border border-border bg-background px-3 py-2 text-[13px] leading-5 text-foreground">
      <div className="flex items-start justify-between gap-2">
        <p className={mutedLabel}>Comment · @you</p>
        <button type="button" onClick={onDelete} className="font-mono text-[11px] text-(--nsui-duv-muted) hover:text-foreground">
          Delete
        </button>
      </div>
      <div className="text-[13px] whitespace-pre-wrap">{text}</div>
    </div>
  );
}

type UserNote = { state: "draft" | "posted"; text: string };

function PullRequestDiff() {
  const [notes, setNotes] = useState<Record<string, UserNote>>({});
  const [applied, setApplied] = useState(false);

  const baseWidgets = useMemo<Record<string, React.ReactNode>>(
    () => ({
      // added line: `  keyPrefix?: string;`
      n4: (
        <AnnotationCard kind="ai">
          Consider documenting this with a JSDoc comment, since it changes the public options shape callers pass in.
        </AnnotationCard>
      ),
      // deleted line: `-  check(key: string): boolean {`
      o12: (
        <AnnotationCard kind="review">
          Renaming the param to <code className="font-mono text-[12px]">rawKey</code> here reads well, but check
          callers of <code className="font-mono text-[12px]">check()</code> outside this file too.
        </AnnotationCard>
      ),
      // added line: `+    const key = `${this.prefix}:${rawKey}`;`
      n16: (
        <AnnotationCard kind="suggestion">
          <p className="mb-2">
            Guard against an empty <code className="font-mono text-[12px]">rawKey</code> so the derived key can never
            collide with the bare prefix.
          </p>
          <ApplySuggestion applied={applied} onToggle={() => setApplied((v) => !v)} />
        </AnnotationCard>
      ),
    }),
    [applied],
  );

  const widgets = useMemo(() => {
    const out = { ...baseWidgets };
    for (const [address, note] of Object.entries(notes)) {
      const drop = () =>
        setNotes((prev) => {
          const next = { ...prev };
          delete next[address];
          return next;
        });
      out[address] =
        note.state === "draft" ? (
          <DraftComment
            text={note.text}
            setText={(text) => setNotes((prev) => ({ ...prev, [address]: { state: "draft", text } }))}
            onCancel={drop}
            onSubmit={(text) => setNotes((prev) => ({ ...prev, [address]: { state: "posted", text } }))}
          />
        ) : (
          <PostedComment text={note.text} onDelete={drop} />
        );
    }
    return out;
  }, [baseWidgets, notes]);

  const onLineClick = useCallback(
    (address: string) => {
      if (baseWidgets[address]) return;
      setNotes((prev) => (prev[address] ? prev : { ...prev, [address]: { state: "draft", text: "" } }));
    },
    [baseWidgets],
  );

  return (
    <SeamDiff
      diff={DIFF}
      widgets={widgets}
      onLineClick={onLineClick}
      ariaLabel="Diff for src/lib/rate-limiter.ts"
    />
  );
}

const VARIANTS = [
  { key: "pr", label: "PR #482（可插批注）" },
  { key: "malformed", label: "hunk 头写坏" },
  { key: "raw", label: "不是 diff" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

export default function SeamDiffDemo() {
  const [variant, setVariant] = useState<Variant>("pr");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="nsui-duv-demo flex flex-col items-center gap-6 bg-background py-4 text-foreground">
        <div className="flex w-full max-w-3xl flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-(--nsui-duv-muted)">ns-ui / diff-unified-viewer</p>
          <h1 className="text-2xl font-semibold tracking-tight">Pull request #482 — rate limiter</h1>
          <p className="max-w-xl text-sm text-(--nsui-duv-muted)">
            Left-rail markers stand in for red/green: a solid bar for additions, a hairline hatch for deletions, both
            derived from the same ink. Any line can carry a widget — an agent&apos;s review note, a teammate&apos;s
            comment, or a suggested edit with its own controls.
          </p>
        </div>

        <div className="w-full max-w-3xl">
          {variant === "pr" ? (
            <PullRequestDiff />
          ) : (
            <SeamDiff diff={variant === "malformed" ? MALFORMED_DIFF : NOT_A_DIFF} />
          )}
        </div>
      </div>
    </div>
  );
}
