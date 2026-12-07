// 来源：https://design.helpmarq.com/components/timeline-reasoning-rail （ns-ui，nikolas-sapa/ns-ui，MIT）
// 移植：component.tsx 原样保留，registry cssVars 改成带 id 前缀的 nsui-rr.css；
// Demo 照原作 demo.tsx 的 5 帧推进（悬停暂停），去掉 min-h-screen 外壳；原作末帧后循环回第 0 帧，这里停在末帧方便展开查看，「重放」从头再来

import { useEffect, useState } from "react";
import { SoundingRail, type SoundingRailStep } from "./component";
import "./nsui-rr.css";

interface StepDef {
  id: string;
  label: string;
  time: string;
  detail?: string;
  evidence?: { label: string; value: string }[];
}

const DEFS: Record<string, StepDef> = {
  "read-task": {
    id: "read-task",
    label: "Read task description",
    time: "0:00",
    detail: "Parsed the linked issue and the reported repro steps.",
    evidence: [{ label: "source", value: "issue #482" }],
  },
  "locate-files": {
    id: "locate-files",
    label: "Locate relevant files",
    time: "0:02",
    detail: "Searched the repo for the checkout flow and its test file.",
    evidence: [
      { label: "tool", value: "grep" },
      { label: "files", value: "3 matched" },
    ],
  },
  reproduce: {
    id: "reproduce",
    label: "Reproduce the failure",
    time: "0:05",
    detail: "Running the suite twice to confirm the test fails intermittently.",
    evidence: [{ label: "tool", value: "vitest" }],
  },
  "patch-fix": {
    id: "patch-fix",
    label: "Patch debounce wait",
    time: "0:11",
    detail: "Increased the settle delay before asserting.",
    evidence: [{ label: "file", value: "checkout.test.ts" }],
  },
  diagnose: {
    id: "diagnose",
    label: "Diagnose remaining flake",
    time: "0:16",
    detail: "The delay wasn't the cause — a stale closure over cart state was.",
    evidence: [{ label: "result", value: "still flaky" }],
  },
  "verify-fix": {
    id: "verify-fix",
    label: "Fix stale closure, re-run suite",
    time: "0:22",
    detail: "Moved cart state into a ref and ran the suite 10 times to confirm.",
    evidence: [{ label: "result", value: "43 passed x10" }],
  },
  changelog: {
    id: "changelog",
    label: "Write changelog entry",
    time: "",
  },
};

function s(id: keyof typeof DEFS, status: SoundingRailStep["status"]): SoundingRailStep {
  const d = DEFS[id]!;
  return { id: d.id, label: d.label, time: d.time || undefined, detail: d.detail, evidence: d.evidence, status };
}

const FRAMES: SoundingRailStep[][] = [
  [s("read-task", "done"), s("locate-files", "done"), s("reproduce", "running")],
  [s("read-task", "done"), s("locate-files", "done"), s("reproduce", "done"), s("patch-fix", "running")],
  [
    s("read-task", "done"),
    s("locate-files", "done"),
    s("reproduce", "done"),
    s("patch-fix", "failed"),
    s("diagnose", "running"),
  ],
  [
    s("read-task", "done"),
    s("locate-files", "done"),
    s("reproduce", "done"),
    s("patch-fix", "failed"),
    s("diagnose", "done"),
    s("verify-fix", "running"),
  ],
  [
    s("read-task", "done"),
    s("locate-files", "done"),
    s("reproduce", "done"),
    s("patch-fix", "failed"),
    s("diagnose", "done"),
    s("verify-fix", "done"),
    s("changelog", "pending"),
  ],
];

export default function SoundingRailDemo() {
  const [frame, setFrame] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || frame >= FRAMES.length - 1) return;
    const t = window.setTimeout(() => setFrame((f) => f + 1), 2200);
    return () => window.clearTimeout(t);
  }, [frame, paused]);

  const steps = FRAMES[frame] ?? [];
  const finished = frame === FRAMES.length - 1;

  return (
    <div className="nsui-rr-demo w-full max-w-xl">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 className="text-sm font-medium text-foreground">Fix flaky checkout test</h2>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-[11px] text-(--nsui-rr-muted)">{finished ? "waiting" : "running"}</span>
          <button
            type="button"
            onClick={() => {
              setFrame(0);
              setRun((r) => r + 1);
            }}
            className="rounded-sm border border-border px-2.5 py-1 font-mono text-[11px] text-(--nsui-rr-muted) transition-colors duration-150 hover:border-(--nsui-rr-muted) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-rr-accent)"
          >
            重放
          </button>
        </div>
      </div>

      <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <SoundingRail key={run} steps={steps} label="Fix flaky checkout test — agent run" />
      </div>

      <p className="mt-4 text-center font-mono text-[10px] text-(--nsui-rr-muted)">
        hover the panel to pause · click a folded step to expand it
      </p>
    </div>
  );
}
