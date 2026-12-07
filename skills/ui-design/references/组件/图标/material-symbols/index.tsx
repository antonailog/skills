// 来源：https://fonts.google.com/icons（https://github.com/google/material-design-icons） | 许可证：Apache-2.0
// 移植说明：加载本地 material-symbols@0.49.0 可变字体（Outlined / Rounded / Sharp），展示 16 枚常用图标的 3 造型与 FILL/wght/GRAD/opsz 四轴连续调节、悬停 FILL 平滑过渡及按钮/侧栏/输入框实装；同时提供 @material-symbols-svg/react 按需 SVG 引用示例。
import { useState, type CSSProperties } from "react";
import "material-symbols/outlined.css";
import "material-symbols/rounded.css";
import "material-symbols/sharp.css";
import "./material-symbols.css";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type ShapeKey = "outlined" | "rounded" | "sharp";
type SizeKey = "16" | "20" | "24";
type GradeKey = "-25" | "0" | "200";
type OpszKey = "20" | "24" | "40" | "48";

const SHAPE_TABS: readonly { key: ShapeKey; label: string; className: string }[] = [
  { key: "outlined", label: "Outlined", className: "material-symbols-outlined" },
  { key: "rounded", label: "Rounded", className: "material-symbols-rounded" },
  { key: "sharp", label: "Sharp", className: "material-symbols-sharp" },
];

const SIZE_TABS: readonly { key: SizeKey; label: string }[] = [
  { key: "16", label: "16px" },
  { key: "20", label: "20px" },
  { key: "24", label: "24px" },
];

const GRADE_OPTIONS: readonly { key: GradeKey; label: string }[] = [
  { key: "-25", label: "-25" },
  { key: "0", label: "0" },
  { key: "200", label: "+200" },
];

const OPSZ_OPTIONS: readonly { key: OpszKey; label: string }[] = [
  { key: "20", label: "20" },
  { key: "24", label: "24" },
  { key: "40", label: "40" },
  { key: "48", label: "48" },
];

interface SymbolItem {
  id: string;
  label: string;
  ligature: string;
  svgName: string;
}

const ICONS: SymbolItem[] = [
  { id: "search", label: "搜索", ligature: "search", svgName: "Search" },
  { id: "settings", label: "设置", ligature: "settings", svgName: "Settings" },
  { id: "user", label: "用户", ligature: "person", svgName: "Person" },
  { id: "notification", label: "通知", ligature: "notifications", svgName: "Notifications" },
  { id: "upload", label: "上传", ligature: "upload", svgName: "Upload" },
  { id: "delete", label: "删除", ligature: "delete", svgName: "Delete" },
  { id: "chat", label: "对话", ligature: "chat_bubble", svgName: "ChatBubble" },
  { id: "send", label: "发送", ligature: "send", svgName: "Send" },
  { id: "copy", label: "复制", ligature: "content_copy", svgName: "ContentCopy" },
  { id: "check", label: "勾", ligature: "check", svgName: "Check" },
  { id: "close", label: "叉", ligature: "close", svgName: "Close" },
  { id: "arrow", label: "箭头", ligature: "arrow_forward", svgName: "ArrowForward" },
  { id: "plus", label: "加号", ligature: "add", svgName: "Add" },
  { id: "menu", label: "菜单", ligature: "menu", svgName: "Menu" },
  { id: "home", label: "主页", ligature: "home", svgName: "Home" },
  { id: "file", label: "文件", ligature: "description", svgName: "Description" },
];

const NAV_ITEMS = [
  { key: "home", label: "主页概览", ligature: "home" },
  { key: "chat", label: "协作对话", ligature: "chat_bubble", badge: "4" },
  { key: "file", label: "设计文档", ligature: "description" },
  { key: "notification", label: "动态通知", ligature: "notifications", badge: "2" },
  { key: "settings", label: "系统设置", ligature: "settings" },
] as const;

interface GlyphProps {
  name: string;
  shapeClass: string;
  size: number;
  fill: 0 | 1;
  wght: number;
  grad: number;
  opsz: number;
  className?: string;
}

function MaterialGlyph({
  name,
  shapeClass,
  size,
  fill,
  wght,
  grad,
  opsz,
  className,
}: GlyphProps) {
  const style = {
    fontSize: `${size}px`,
    width: `${size}px`,
    height: `${size}px`,
    "--ms-demo-fill": fill,
    "--ms-demo-wght": wght,
    "--ms-demo-grad": grad,
    "--ms-demo-opsz": opsz,
  } as CSSProperties;

  return (
    <span
      aria-hidden="true"
      className={cn(shapeClass, "ms-demo-glyph inline-flex shrink-0 items-center justify-center", className)}
      style={style}
    >
      {name}
    </span>
  );
}

export default function MaterialSymbolsDemo() {
  const [shape, setShape] = useState<ShapeKey>("rounded");
  const [sizeKey, setSizeKey] = useState<SizeKey>("24");
  const [fill, setFill] = useState<0 | 1>(0);
  const [wght, setWght] = useState<number>(400);
  const [gradeKey, setGradeKey] = useState<GradeKey>("0");
  const [opszKey, setOpszKey] = useState<OpszKey>("24");
  const [selectedId, setSelectedId] = useState<string>("settings");
  const [activeNav, setActiveNav] = useState<string>("chat");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const shapeMeta = SHAPE_TABS.find((item) => item.key === shape) ?? SHAPE_TABS[0];
  const size = Number(sizeKey);
  const grad = Number(gradeKey);
  const opsz = Number(opszKey);
  const activeIcon = ICONS.find((item) => item.id === selectedId) ?? ICONS[0];

  const handleCopy = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="mx-auto w-full max-w-[600px] space-y-4 text-foreground">
      {/* 顶部控制栏：3 造型 + 尺寸 + FILL / wght / GRAD / opsz 四轴 */}
      <div className="space-y-2.5 rounded-xl border border-border bg-card p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-muted-foreground">造型</span>
            <VariantTabs items={SHAPE_TABS} value={shape} onChange={setShape} ariaLabel="Material Symbols 造型" />
          </div>
          <VariantTabs items={SIZE_TABS} value={sizeKey} onChange={setSizeKey} ariaLabel="Material Symbols 尺寸" />
        </div>

        <div className="grid grid-cols-1 gap-2.5 border-t border-border/70 pt-2.5 sm:grid-cols-2">
          {/* wght 连续滑块 */}
          <label className="flex items-center gap-2 text-[11px]">
            <span className="w-10 shrink-0 font-mono text-muted-foreground">wght</span>
            <input
              type="range"
              min={100}
              max={700}
              step={100}
              value={wght}
              onChange={(e) => setWght(Number(e.target.value))}
              aria-label="字重 wght"
              className="h-1.5 flex-1 cursor-pointer accent-foreground"
            />
            <span className="w-7 text-right font-mono text-[11px] tabular-nums text-foreground">{wght}</span>
          </label>

          {/* FILL + GRAD + opsz */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              role="switch"
              aria-checked={fill === 1}
              onClick={() => setFill((prev) => (prev === 1 ? 0 : 1))}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                fill === 1
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-muted/60 text-muted-foreground hover:text-foreground",
              )}
            >
              <span>FILL</span>
              <span className="tabular-nums">{fill}</span>
            </button>

            <div className="inline-flex items-center gap-1">
              <span className="font-mono text-muted-foreground">GRAD</span>
              <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5">
                {GRADE_OPTIONS.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setGradeKey(g.key)}
                    className={cn(
                      "cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors",
                      gradeKey === g.key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="inline-flex items-center gap-1">
              <span className="font-mono text-muted-foreground">opsz</span>
              <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5">
                {OPSZ_OPTIONS.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => setOpszKey(o.key)}
                    className={cn(
                      "cursor-pointer rounded px-1 py-0.5 font-mono text-[10px] transition-colors",
                      opszKey === o.key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 16 枚常用图标并排陈列（悬停自动 FILL 0 → 1 平滑过渡） */}
      <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
          <span>悬停平滑过渡 FILL 0→1 · 4 轴可变字体</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            {`'FILL' ${fill}, 'wght' ${wght}, 'GRAD' ${grad}, 'opsz' ${opsz}`}
          </code>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ICONS.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  "ms-demo-hover-fill flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 transition-colors",
                  isSelected
                    ? "border-foreground/40 bg-accent text-foreground shadow-xs"
                    : "border-transparent bg-muted/45 text-foreground/85 hover:border-border hover:bg-muted/80 hover:text-foreground",
                )}
              >
                <span className="flex h-7 w-7 items-center justify-center">
                  <MaterialGlyph
                    name={item.ligature}
                    shapeClass={shapeMeta.className}
                    size={size}
                    fill={fill}
                    wght={wght}
                    grad={grad}
                    opsz={opsz}
                  />
                </span>
                <span className="text-[11px] leading-none text-muted-foreground">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 选中图标：3 造型 × 线/面 对比条 + SVG 按需引用名 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-muted/35 px-2.5 py-1.5">
          <div className="flex items-center gap-3">
            {SHAPE_TABS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setShape(s.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors",
                  shape === s.key
                    ? "bg-background font-medium text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <MaterialGlyph
                  name={activeIcon.ligature}
                  shapeClass={s.className}
                  size={18}
                  fill={0}
                  wght={wght}
                  grad={grad}
                  opsz={opsz}
                />
                <MaterialGlyph
                  name={activeIcon.ligature}
                  shapeClass={s.className}
                  size={18}
                  fill={1}
                  wght={wght}
                  grad={grad}
                  opsz={opsz}
                />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <code className="font-mono text-[10px] text-muted-foreground">
            {`SVG: <${activeIcon.svgName}${fill === 1 ? "Fill" : ""} /> (/w${wght})`}
          </code>
        </div>
      </div>

      {/* 真实界面实装：侧栏（激活项平滑 FILL=1）+ 输入框 + 按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[195px_1fr]">
        <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <MaterialGlyph
                name="menu"
                shapeClass={shapeMeta.className}
                size={18}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
              <span>Material UI</span>
            </span>
            <MaterialGlyph
              name="person"
              shapeClass={shapeMeta.className}
              size={18}
              fill={fill}
              wght={wght}
              grad={grad}
              opsz={20}
              className="text-muted-foreground"
            />
          </div>
          <nav className="space-y-0.5" aria-label="Material Symbols 侧栏示例">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={cn(
                    "ms-demo-hover-fill flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                    active
                      ? "bg-accent font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <MaterialGlyph
                      name={item.ligature}
                      shapeClass={shapeMeta.className}
                      size={18}
                      fill={active ? 1 : 0}
                      wght={active ? Math.min(700, wght + 100) : wght}
                      grad={grad}
                      opsz={20}
                    />
                    <span>{item.label}</span>
                  </span>
                  {"badge" in item && item.badge && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] leading-4 tabular-nums",
                        active ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs">
          <div className="space-y-2">
            <div className="text-[11px] font-medium text-muted-foreground">输入框与控件实装（联动当前造型与四轴）</div>
            <div className="relative flex items-center">
              <MaterialGlyph
                name="search"
                shapeClass={shapeMeta.className}
                size={18}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
                className="pointer-events-none absolute left-2.5 text-muted-foreground"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索 3,836+ Material 图标..."
                aria-label="Material Symbols 搜索示例"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清空"
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <MaterialGlyph
                    name="close"
                    shapeClass={shapeMeta.className}
                    size={16}
                    fill={fill}
                    wght={wght}
                    grad={grad}
                    opsz={20}
                  />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="ms-demo-hover-fill inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <MaterialGlyph
                name="send"
                shapeClass={shapeMeta.className}
                size={16}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
              <span>发送</span>
            </button>
            <button
              type="button"
              className="ms-demo-hover-fill inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent"
            >
              <MaterialGlyph
                name="upload"
                shapeClass={shapeMeta.className}
                size={16}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
              <span>上传</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="ms-demo-hover-fill inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              <MaterialGlyph
                name={copied ? "check" : "content_copy"}
                shapeClass={shapeMeta.className}
                size={16}
                fill={copied ? 1 : fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
              <span>{copied ? "已复制" : "复制"}</span>
            </button>
            <button
              type="button"
              aria-label="新建"
              className="ms-demo-hover-fill inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted"
            >
              <MaterialGlyph
                name="add"
                shapeClass={shapeMeta.className}
                size={18}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
            </button>
            <button
              type="button"
              aria-label="删除"
              className="ms-demo-hover-fill inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
            >
              <MaterialGlyph
                name="delete"
                shapeClass={shapeMeta.className}
                size={17}
                fill={fill}
                wght={wght}
                grad={grad}
                opsz={20}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            <span>侧栏切换或按钮悬停均实时插值 FILL 与 wght</span>
            <MaterialGlyph
              name="arrow_forward"
              shapeClass={shapeMeta.className}
              size={15}
              fill={fill}
              wght={wght}
              grad={grad}
              opsz={20}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
