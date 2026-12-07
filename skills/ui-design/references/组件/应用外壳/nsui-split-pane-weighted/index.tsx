// 来源：https://design.helpmarq.com/components/split-pane-weighted （ns-ui，nikolas-sapa/ns-ui，MIT）
// 移植：split-pane-weighted.tsx（455 行零依赖物理配重分隔条）原样搬入，把 ns-ui 自定义色类（bg-ns-muted / ring-ns-accent / bg-surface）映射到 shadcn 语义 token。
// 照原作 demo.tsx 搭文件树 + 代码编辑器 + 预览嵌套双轴迷你框，保留全部配重滞后拖拽、甩动惯性滑行、档位吸附、双击回 50/50 与键盘 Shift+方向键跳档。
import { useState } from "react";
import { SashWeight } from "./split-pane-weighted";

type FileItem = { name: string; dir: boolean; depth: number; code?: string[] };

const FILES: FileItem[] = [
  { name: "src/", dir: true, depth: 0 },
  { name: "app/", dir: true, depth: 1 },
  {
    name: "layout.tsx",
    dir: false,
    depth: 2,
    code: [
      'import type { ReactNode } from "react";',
      "",
      "export default function RootLayout({ children }: { children: ReactNode }) {",
      "  return (",
      '    <html lang="en">',
      '      <body className="bg-background text-foreground">{children}</body>',
      "    </html>",
      "  );",
      "}",
    ],
  },
  {
    name: "page.tsx",
    dir: false,
    depth: 2,
    code: [
      'import { SashWeight } from "@/components/ui/split-pane-weighted";',
      "",
      "export default function WorkspacePage() {",
      "  return (",
      "    <SashWeight",
      '      orientation="vertical"',
      "      detents={[20, 33, 50]}",
      "      start={<Explorer />}",
      "      end={<EditorAndPreview />}",
      "    />",
      "  );",
      "}",
    ],
  },
  { name: "components/", dir: true, depth: 1 },
  {
    name: "split-pane-weighted.tsx",
    dir: false,
    depth: 2,
    code: [
      "export function SashWeight({",
      '  orientation = "vertical",',
      "  detents = [25, 50, 75],",
      "  ...props",
      "}: SashWeightProps) {",
      "  // Overdamped drag spring (k=90, zeta=1.15) creates tangible sash weight;",
      "  // Critically damped release spring (k=170, zeta=1) coasts into detents.",
      "  const live = useSpring(pos, {",
      "    k: dragging ? 90 : 170,",
      "    zeta: dragging ? 1.15 : 1,",
      "  });",
      "",
      "  return <Divider {...live} />;",
      "}",
    ],
  },
  {
    name: "toolbar.tsx",
    dir: false,
    depth: 2,
    code: [
      "export function Toolbar({ onReset }: { onReset: () => void }) {",
      "  return (",
      '    <header className="flex h-10 items-center justify-between border-b px-3">',
      '      <span className="font-mono text-xs">SashWeight</span>',
      '      <button onClick={onReset}>Reset 50/50</button>',
      "    </header>",
      "  );",
      "}",
    ],
  },
  { name: "lib/", dir: true, depth: 1 },
  {
    name: "spring.ts",
    dir: false,
    depth: 2,
    code: [
      "export function stepSpring(pos: number, vel: number, target: number, k: number, zeta: number, dt: number) {",
      "  const c = 2 * Math.sqrt(k) * zeta;",
      "  const accel = -k * (pos - target) - c * vel;",
      "  const nextVel = vel + accel * dt;",
      "  return { pos: pos + nextVel * dt, vel: nextVel };",
      "}",
    ],
  },
  {
    name: "package.json",
    dir: false,
    depth: 0,
    code: [
      "{",
      '  "name": "ns-ui-split-pane-weighted",',
      '  "version": "1.0.0",',
      '  "dependencies": {}',
      "}",
    ],
  },
];

const OUTER_DETENTS = [20, 33, 50];
const INNER_DETENTS = [25, 50, 75];

export default function Demo() {
  const [outer, setOuter] = useState(28);
  const [inner, setInner] = useState(62);
  const [activeFile, setActiveFile] = useState("split-pane-weighted.tsx");

  const currentFile = FILES.find((f) => f.name === activeFile && f.code) ?? FILES[5];
  const codeLines = currentFile.code ?? [];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span>Explorer {Math.round(outer)}%</span>
          <span>·</span>
          <span>Editor {Math.round(inner)}%</span>
          <span>·</span>
          <span>Detents: [{OUTER_DETENTS.join(", ")}]% / [{INNER_DETENTS.join(", ")}]%</span>
        </div>
        <div className="flex items-center gap-1.5">
          {OUTER_DETENTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setOuter(d)}
              className={`h-7 rounded-md border px-2 font-mono text-[11px] transition-colors ${
                Math.round(outer) === d
                  ? "border-foreground bg-foreground text-background"
                  : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {d}%
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-muted/20">
        <SashWeight
          orientation="vertical"
          value={outer}
          onValueChange={setOuter}
          min={16}
          max={60}
          detents={OUTER_DETENTS}
          ariaLabel="Resize file tree and editor"
          start={
            <div className="h-full overflow-y-auto bg-background px-3 py-3">
              <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Explorer
              </p>
              <ul className="space-y-0.5">
                {FILES.map((f) => {
                  const isActive = f.name === activeFile;
                  return (
                    <li key={f.name}>
                      {f.dir ? (
                        <div
                          className="truncate rounded-sm px-1.5 py-1 font-mono text-xs text-foreground"
                          style={{ paddingLeft: 6 + f.depth * 12 }}
                        >
                          {f.name}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveFile(f.name)}
                          className={`w-full truncate rounded-sm px-1.5 py-1 text-left font-mono text-xs transition-colors ${
                            isActive
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          }`}
                          style={{ paddingLeft: 6 + f.depth * 12 }}
                        >
                          {f.name}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          }
          end={
            <SashWeight
              orientation="horizontal"
              value={inner}
              onValueChange={setInner}
              min={20}
              max={85}
              detents={INNER_DETENTS}
              ariaLabel="Resize editor and preview"
              start={
                <div className="flex h-full flex-col bg-background">
                  <div className="flex h-9 shrink-0 items-center justify-between border-b px-4 font-mono text-[11px] text-muted-foreground">
                    <span className="text-foreground">{activeFile}</span>
                    <span>drag fast to coast · double-click / Enter → 50%</span>
                  </div>
                  <div className="flex-1 overflow-y-auto px-4 py-3 font-mono text-xs leading-6 text-foreground">
                    {codeLines.map((line, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="w-5 shrink-0 text-right text-muted-foreground/70">{i + 1}</span>
                        <span className="whitespace-pre">{line || "\u00A0"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              }
              end={
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-muted/20 px-4 py-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Preview · {Math.round(100 - inner)}% height
                  </p>
                  <div className="w-full max-w-[280px] rounded-md border border-border bg-background p-4 shadow-2xs">
                    <div className="mb-2 h-2 w-2/3 rounded-full bg-muted-foreground/40" />
                    <div className="mb-1 h-2 w-full rounded-full bg-muted-foreground/20" />
                    <div className="h-2 w-4/5 rounded-full bg-muted-foreground/20" />
                    <div className="mt-3 flex items-center justify-between">
                      <div className="h-7 w-20 rounded-sm bg-primary" />
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {Math.round(outer)}% / {Math.round(100 - outer)}%
                      </span>
                    </div>
                  </div>
                </div>
              }
            />
          }
        />
      </div>
    </div>
  );
}
