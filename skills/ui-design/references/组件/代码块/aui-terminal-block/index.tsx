// 来源：https://www.assistant-ui.com/elements/terminal-block（https://r.assistant-ui.com/elements-terminal-block.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：terminal-block / range / use-copy-to-clipboard 原样，surfaces 只摘用到的三个类名常量。
// Demo：数据照官方 demo/elements/terminal-block.tsx 和 states/terminal-block.tsx。「运行成功」「运行失败」用本地计时器逐行推进 visibleCount，
// 跑完再给 done / exitCode / durationMs（耗时取真实经过的毫秒数）；成功那次用官方 Collapsed 状态的 pnpm build 输出（ANSI 颜色 + maxCollapsedLines=5 折叠），
// 失败那次用官方 Failed 状态的 vitest 输出（stderr 两行 + exit 1）。其余几个切换照官方静态状态；纸面 / 墨水两种外观单独切。
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TerminalBlock } from "./terminal-block";

const LONG_LINES = [
  "\u001b[1m> @assistant-ui/react@0.11.4 build\u001b[0m",
  "\u001b[2m> tsup src/index.ts --format esm,cjs --dts\u001b[0m",
  "\u001b[34mCLI\u001b[0m Building entry: src/index.ts",
  "\u001b[34mCLI\u001b[0m Using tsconfig: tsconfig.json",
  "\u001b[34mCLI\u001b[0m tsup v8.3.5",
  "\u001b[34mCLI\u001b[0m Target: es2022",
  "\u001b[34mESM\u001b[0m Build start",
  "\u001b[34mCJS\u001b[0m Build start",
  "\u001b[32mESM\u001b[0m dist/index.mjs 412.08 KB",
  "\u001b[32mESM\u001b[0m ⚡️ Build success in 1840ms",
  "\u001b[32mCJS\u001b[0m dist/index.js 431.77 KB",
  "\u001b[32mCJS\u001b[0m ⚡️ Build success in 1912ms",
  "\u001b[34mDTS\u001b[0m Build start",
  "\u001b[32mDTS\u001b[0m ⚡️ Build success in 6204ms",
  "\u001b[32mDTS\u001b[0m dist/index.d.ts 98.40 KB",
];

const FAIL_LINES = [
  "RUN v4.0.5 /apps/docs",
  "✓ composer restores draft on switch (12ms)",
  "× composer clears draft after send (14ms)",
  "Tests 1 failed | 1 passed (2)",
];
const FAIL_STDERR = ["AssertionError: expected 'hello' to be ''", "  at composer.test.tsx:48:31"];

type Appearance = "paper" | "ink";

/** 本地计时器模拟一次命令运行：每 stepMs 多露一行，全部露出后再停 stepMs 收尾，记下真实耗时 */
function useSimulatedRun(total: number, stepMs: number) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [durationMs, setDurationMs] = useState<number | null>(null);

  useEffect(() => {
    const startedAt = Date.now();
    let count = 1;
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      id = setTimeout(() => {
        if (count < total) {
          count += 1;
          setVisibleCount(count);
          tick();
        } else {
          setDurationMs(Date.now() - startedAt);
        }
      }, stepMs);
    };
    tick();
    return () => clearTimeout(id);
  }, [total, stepMs]);

  return { visibleCount, done: durationMs !== null, durationMs: durationMs ?? undefined };
}

function SuccessRun({ variant }: { variant: Appearance }) {
  const run = useSimulatedRun(LONG_LINES.length, 320);
  return (
    <TerminalBlock
      variant={variant}
      cwd="~/assistant-ui/packages/react"
      command="pnpm build"
      lines={LONG_LINES}
      visibleCount={run.visibleCount}
      done={run.done}
      exitCode={0}
      durationMs={run.durationMs}
      maxCollapsedLines={5}
    />
  );
}

function FailedRun({ variant }: { variant: Appearance }) {
  const run = useSimulatedRun(FAIL_LINES.length + FAIL_STDERR.length, 600);
  return (
    <TerminalBlock
      variant={variant}
      cwd="~/assistant-ui"
      command="pnpm vitest run composer"
      lines={FAIL_LINES}
      stderr={FAIL_STDERR}
      visibleCount={run.visibleCount}
      done={run.done}
      exitCode={1}
      durationMs={run.durationMs}
    />
  );
}

function StaticState({ which, variant }: { which: "truncated" | "empty" | "long"; variant: Appearance }) {
  if (which === "empty") {
    return (
      <TerminalBlock
        variant={variant}
        cwd="~/assistant-ui"
        command="git stash"
        lines={[]}
        visibleCount={0}
        done
        exitCode={0}
        durationMs={84}
      />
    );
  }
  if (which === "truncated") {
    return (
      <TerminalBlock
        variant={variant}
        cwd="~/assistant-ui"
        command="git log --oneline"
        lines={[
          "a41c9e2 fix(react): keep composer draft per thread",
          "7d02b1f feat(ui): add terminal block element",
          "c93e4aa chore: bump vitest to 4.0.5",
          "18f6d70 docs: document remote thread list adapter",
          "e5b2c11 fix(cloud): retry token refresh once",
        ]}
        visibleCount={5}
        done
        exitCode={0}
        durationMs={120}
        truncated
      />
    );
  }
  return (
    <TerminalBlock
      variant={variant}
      cwd="~/assistant-ui"
      command="docker run --rm -v $(pwd):/workspace -w /workspace -e NODE_OPTIONS=--max-old-space-size=8192 node:22 pnpm turbo build --filter=@assistant-ui/react..."
      lines={[
        "\u001b[33mwarn\u001b[0m Unable to resolve peer dependency react@^19.0.0 required by @assistant-ui/react-markdown@0.10.2 (found react@18.3.1 in /workspace/node_modules)",
        "• Packages in scope: @assistant-ui/react, @assistant-ui/react-markdown, @assistant-ui/react-ai-sdk",
        "\u001b[32m Tasks:    3 successful, 3 total\u001b[0m",
      ]}
      visibleCount={3}
      done
      exitCode={0}
      durationMs={74_300}
    />
  );
}

const VARIANTS = [
  { key: "success", label: "运行成功" },
  { key: "failed", label: "运行失败" },
  { key: "truncated", label: "输出截断" },
  { key: "empty", label: "无输出" },
  { key: "long", label: "长命令" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

const APPEARANCES = [
  { key: "paper", label: "纸面" },
  { key: "ink", label: "墨水" },
] as const;

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("success");
  const [appearance, setAppearance] = useState<Appearance>("paper");
  const [run, setRun] = useState(0);
  const animated = variant === "success" || variant === "failed";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(k) => {
            setVariant(k);
            setRun((r) => r + 1);
          }}
        />
        <VariantTabs items={APPEARANCES} value={appearance} onChange={setAppearance} />
        {animated && (
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            重放
          </button>
        )}
      </div>
      <div className="flex min-h-[300px] w-full items-start justify-center rounded-xl border border-border bg-background p-6">
        {variant === "success" ? (
          <SuccessRun key={run} variant={appearance} />
        ) : variant === "failed" ? (
          <FailedRun key={run} variant={appearance} />
        ) : (
          <StaticState key={`${variant}${run}`} which={variant} variant={appearance} />
        )}
      </div>
    </div>
  );
}
