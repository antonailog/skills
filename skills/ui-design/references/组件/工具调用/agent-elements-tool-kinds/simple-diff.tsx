// 移植新增：原作用 @pierre/diffs 的 MultiFileDiff（unified、无文件头、github-light / github-dark 主题）。
// 候选页没装这个包，这里手写一个外观接近的 unified diff：逐行 LCS 求差异，左侧行号槽 + 增删色带，
// 连续 4 行以上未改动的行折叠成一条分隔（照 pierre 的 hunk 分隔样子）
import { Fragment, useMemo, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { langFromFile, useHighlightedLines, type HlToken } from "./highlight";

export type FileContents = { name: string; contents: string };

type Row =
  | { kind: "context" | "add" | "remove"; oldNo?: number; newNo?: number; tokens: HlToken[] | string }
  | { kind: "sep"; count: number };

function splitLines(s: string) {
  const lines = s.split("\n");
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

function lcsDiff(a: string[], b: string[]) {
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops: { kind: "context" | "add" | "remove"; i?: number; j?: number }[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) ops.push({ kind: "context", i: i++, j: j++ });
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) {
      // 先删后加，和 unified diff 的习惯一致
      if (i < n && dp[i + 1][j] >= dp[i][j + 1]) ops.push({ kind: "remove", i: i++ });
      else ops.push({ kind: "add", j: j++ });
    } else ops.push({ kind: "remove", i: i++ });
  }
  // 一段改动里把删除行排到新增行前面
  const out: typeof ops = [];
  let k = 0;
  while (k < ops.length) {
    if (ops[k].kind === "context") {
      out.push(ops[k++]);
      continue;
    }
    const block: typeof ops = [];
    while (k < ops.length && ops[k].kind !== "context") block.push(ops[k++]);
    out.push(...block.filter((o) => o.kind === "remove"), ...block.filter((o) => o.kind === "add"));
  }
  return out;
}

const CONTEXT = 3;

function Code({ tokens }: { tokens: HlToken[] | string }) {
  if (typeof tokens === "string") return <>{tokens || " "}</>;
  if (tokens.length === 0) return <> </>;
  return (
    <>
      {tokens.map((t, i) => (
        <span
          key={i}
          style={{ "--hl-l": t.light ?? "inherit", "--hl-d": t.dark ?? t.light ?? "inherit" } as CSSProperties}
          className="text-(--hl-l) dark:text-(--hl-d)"
        >
          {t.content}
        </span>
      ))}
    </>
  );
}

export function MultiFileDiff({
  oldFile,
  newFile,
  className,
  style,
}: {
  oldFile: FileContents;
  newFile: FileContents;
  className?: string;
  style?: CSSProperties;
}) {
  const lang = langFromFile(newFile.name);
  const oldLines = useMemo(() => splitLines(oldFile.contents), [oldFile.contents]);
  const newLines = useMemo(() => splitLines(newFile.contents), [newFile.contents]);
  const oldHl = useHighlightedLines(oldLines.join("\n"), lang);
  const newHl = useHighlightedLines(newLines.join("\n"), lang);

  const rows = useMemo(() => {
    const ops = lcsDiff(oldLines, newLines);
    const changed = ops.map((o) => o.kind !== "context");
    const near = ops.map((_, idx) => {
      for (let d = -CONTEXT; d <= CONTEXT; d++) if (changed[idx + d]) return true;
      return false;
    });
    const result: Row[] = [];
    let hidden = 0;
    ops.forEach((o, idx) => {
      if (o.kind === "context" && !near[idx]) {
        hidden++;
        return;
      }
      if (hidden) {
        result.push({ kind: "sep", count: hidden });
        hidden = 0;
      }
      if (o.kind === "remove")
        result.push({ kind: "remove", oldNo: o.i! + 1, tokens: oldHl?.[o.i!] ?? oldLines[o.i!] });
      else
        result.push({
          kind: o.kind,
          oldNo: o.i !== undefined ? o.i + 1 : undefined,
          newNo: o.j! + 1,
          tokens: newHl?.[o.j!] ?? newLines[o.j!],
        });
    });
    if (hidden) result.push({ kind: "sep", count: hidden });
    return result;
  }, [oldLines, newLines, oldHl, newHl]);

  return (
    <div
      className={cn("overflow-x-auto bg-white font-mono text-[12px] leading-5 text-[#1f2328] dark:bg-black dark:text-[#e6edf3]", className)}
      style={style}
    >
      <div className="min-w-fit py-1">
        {rows.map((r, idx) =>
          r.kind === "sep" ? (
            <div
              key={idx}
              className="flex h-6 items-center bg-[#f6f8fa] pl-3 text-[11px] text-[#59636e] dark:bg-[#0f0f0f] dark:text-[#9198a1]"
            >
              {r.count} unmodified {r.count === 1 ? "line" : "lines"}
            </div>
          ) : (
            <Fragment key={idx}>
              <div
                className={cn(
                  "flex",
                  r.kind === "add" && "bg-[#dafbe1] dark:bg-[#2ea04326]",
                  r.kind === "remove" && "bg-[#ffebe9] dark:bg-[#f8514926]",
                )}
              >
                <span
                  className={cn(
                    "sticky left-0 w-10 shrink-0 select-none border-l-[3px] border-transparent pr-2.5 text-right tabular-nums text-[#59636e]/70 dark:text-[#9198a1]/70",
                    r.kind === "add" && "border-[#1a7f37] bg-[#aceebb] text-[#1f2328]/70 dark:border-[#3fb950] dark:bg-[#1c4428] dark:text-[#e6edf3]/70",
                    r.kind === "remove" && "border-[#cf222e] bg-[#ffcecb] text-[#1f2328]/70 dark:border-[#f85149] dark:bg-[#542426] dark:text-[#e6edf3]/70",
                    r.kind === "context" && "bg-white dark:bg-black",
                  )}
                >
                  {r.kind === "remove" ? r.oldNo : r.newNo}
                </span>
                <span className="whitespace-pre pr-4 pl-3">
                  <Code tokens={r.tokens} />
                </span>
              </div>
            </Fragment>
          ),
        )}
      </div>
    </div>
  );
}
