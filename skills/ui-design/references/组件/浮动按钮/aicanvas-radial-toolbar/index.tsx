// 自建仿制：参考 https://aicanvas.me/components/radial-toolbar，不是原作代码
import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link2,
  Palette,
  X,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ToolId = "bold" | "italic" | "underline" | "strikethrough" | "link" | "color";

interface RadialTool {
  id: ToolId;
  label: string;
  shortcut: string;
  icon: typeof Bold;
}

const TOOLS: RadialTool[] = [
  { id: "bold", label: "Bold", shortcut: "⌘B", icon: Bold },
  { id: "italic", label: "Italic", shortcut: "⌘I", icon: Italic },
  { id: "underline", label: "Underline", shortcut: "⌘U", icon: Underline },
  { id: "strikethrough", label: "Strikethrough", shortcut: "⌘⇧X", icon: Strikethrough },
  { id: "link", label: "Link", shortcut: "⌘K", icon: Link2 },
  { id: "color", label: "Color", shortcut: "⌘⇧C", icon: Palette },
];

const ACCENT_COLORS = [
  { name: "Zinc", value: "#f4f4f5" },
  { name: "Amber", value: "#fbbf24" },
  { name: "Sky", value: "#38bdf8" },
  { name: "Emerald", value: "#34d399" },
  { name: "Rose", value: "#fb7185" },
];

const SVG_SIZE = 280;
const CENTER = SVG_SIZE / 2;
const INNER_RADIUS = 41;
const OUTER_RADIUS = 128;
const ICON_RADIUS = (INNER_RADIUS + OUTER_RADIUS) / 2 + 2;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function createAnnularSectorPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
) {
  const outerStart = polarToCartesian(cx, cy, outerR, startDeg);
  const outerEnd = polarToCartesian(cx, cy, outerR, endDeg);
  const innerEnd = polarToCartesian(cx, cy, innerR, endDeg);
  const innerStart = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(3)} ${outerStart.y.toFixed(3)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(3)} ${outerEnd.y.toFixed(3)}`,
    `L ${innerEnd.x.toFixed(3)} ${innerEnd.y.toFixed(3)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(3)} ${innerStart.y.toFixed(3)}`,
    "Z",
  ].join(" ");
}

const SECTOR_ANGLE = 360 / TOOLS.length; // 60 deg per wedge

const WEDGE_GEOMETRY = TOOLS.map((tool, index) => {
  // Start at -90 deg (12 o'clock) so vertical divider sits at top & bottom,
  // matching Bold (top-right), Italic (right), Underline (bottom-right),
  // Strikethrough (bottom-left), Link (left), Palette (top-left).
  const startAngle = -90 + index * SECTOR_ANGLE;
  const endAngle = startAngle + SECTOR_ANGLE;
  const midAngle = startAngle + SECTOR_ANGLE / 2;
  const path = createAnnularSectorPath(
    CENTER,
    CENTER,
    INNER_RADIUS,
    OUTER_RADIUS,
    startAngle,
    endAngle,
  );
  const iconPos = polarToCartesian(CENTER, CENTER, ICON_RADIUS, midAngle);
  const dotPos = polarToCartesian(CENTER, CENTER, OUTER_RADIUS - 12, midAngle);

  return {
    tool,
    index,
    path,
    midAngle,
    iconPos,
    dotPos,
  };
});

export default function AicanvasRadialToolbarDemo() {
  const [open, setOpen] = useState(true);
  const [activeTools, setActiveTools] = useState<Set<ToolId>>(() => new Set());
  const [hoveredId, setHoveredId] = useState<ToolId | null>(null);
  const [colorIndex, setColorIndex] = useState(0);

  const toggleTool = useCallback((id: ToolId) => {
    if (id === "color") {
      setColorIndex((prev) => {
        const next = (prev + 1) % ACCENT_COLORS.length;
        setActiveTools((cur) => {
          const copy = new Set(cur);
          if (next === 0) {
            copy.delete("color");
          } else {
            copy.add("color");
          }
          return copy;
        });
        return next;
      });
      return;
    }

    setActiveTools((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleReplay = useCallback(() => {
    setOpen(false);
    setHoveredId(null);
    window.setTimeout(() => {
      setOpen(true);
    }, 320);
  }, []);

  const hoveredTool = TOOLS.find((t) => t.id === hoveredId) ?? null;
  const currentColor = ACCENT_COLORS[colorIndex];

  const isBold = activeTools.has("bold");
  const isItalic = activeTools.has("italic");
  const isUnderline = activeTools.has("underline");
  const isStrike = activeTools.has("strikethrough");
  const isLink = activeTools.has("link");

  const textDecoration =
    [isUnderline || isLink ? "underline" : "", isStrike ? "line-through" : ""]
      .filter(Boolean)
      .join(" ") || "none";

  return (
    <div className="relative flex h-[390px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090a] text-zinc-100 select-none">
      {/* Subtle ambient glow behind wheel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.035) 0%, rgba(9,9,10,0) 60%)",
        }}
      />

      {/* Top bar: understated live formatted sample + replay */}
      <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1">
          <span
            className={cn(
              "truncate text-xs transition-all duration-200",
              isBold ? "font-semibold" : "font-normal",
              isItalic && "italic",
            )}
            style={{
              color: isLink ? "#60a5fa" : currentColor.value,
              textDecoration,
              textUnderlineOffset: "3px",
            }}
          >
            Radial formatting preview
          </span>
          {activeTools.size > 0 && (
            <span className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 tabular-nums">
              {activeTools.size}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleReplay}
          title="重放展开动画"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-zinc-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center radial wheel assembly */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: SVG_SIZE, height: SVG_SIZE }}
        onMouseLeave={() => setHoveredId(null)}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              key="radial-ring"
              initial={{ opacity: 0, scale: 0.56, rotate: -24 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.58, rotate: 18 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 28,
                mass: 0.85,
              }}
              className="absolute inset-0"
            >
              <svg
                width={SVG_SIZE}
                height={SVG_SIZE}
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                className="overflow-visible drop-shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
                role="menu"
                aria-label="Formatting radial toolbar"
              >
                {/* Outer subtle hairline ring */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={OUTER_RADIUS + 0.5}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={1}
                />

                {WEDGE_GEOMETRY.map(({ tool, index, path, iconPos, dotPos }) => {
                  const Icon = tool.icon;
                  const isHovered = hoveredId === tool.id;
                  const isActive = activeTools.has(tool.id);

                  const fill = isActive
                    ? isHovered
                      ? "#2f2f34"
                      : "#26262a"
                    : isHovered
                      ? "#222225"
                      : "#161618";

                  const stroke = isActive
                    ? "rgba(255, 255, 255, 0.18)"
                    : isHovered
                      ? "rgba(255, 255, 255, 0.14)"
                      : "rgba(255, 255, 255, 0.065)";

                  const iconColor =
                    tool.id === "color" && isActive
                      ? currentColor.value
                      : isActive
                        ? "#fafafa"
                        : isHovered
                          ? "#e4e4e7"
                          : "#8c8c93";

                  return (
                    <motion.g
                      key={tool.id}
                      role="menuitemcheckbox"
                      aria-checked={isActive}
                      aria-label={tool.label}
                      tabIndex={0}
                      initial={{ opacity: 0, scale: 0.84 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.84 }}
                      transition={{
                        delay: index * 0.022,
                        type: "spring",
                        stiffness: 420,
                        damping: 26,
                      }}
                      style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
                      className="cursor-pointer outline-none"
                      onMouseEnter={() => setHoveredId(tool.id)}
                      onFocus={() => setHoveredId(tool.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => toggleTool(tool.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleTool(tool.id);
                        }
                      }}
                    >
                      <path
                        d={path}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={1}
                        className="transition-[fill,stroke] duration-150"
                      />

                      {/* Active subtle indicator dot near outer rim */}
                      {isActive && (
                        <circle
                          cx={dotPos.x}
                          cy={dotPos.y}
                          r={2.5}
                          fill={
                            tool.id === "color" ? currentColor.value : "#e4e4e7"
                          }
                          opacity={0.9}
                        />
                      )}

                      {/* Icon centered inside wedge */}
                      <g
                        transform={`translate(${(iconPos.x - 9).toFixed(2)}, ${(iconPos.y - 9).toFixed(2)})`}
                        className="pointer-events-none"
                      >
                        <Icon
                          width={18}
                          height={18}
                          strokeWidth={1.65}
                          color={iconColor}
                          className="transition-colors duration-150"
                        />
                      </g>
                    </motion.g>
                  );
                })}
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center EDIT / Close trigger button */}
        <motion.button
          type="button"
          onClick={() => {
            setOpen((prev) => !prev);
            setHoveredId(null);
          }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 460, damping: 28 }}
          aria-expanded={open}
          aria-label={open ? "Close radial toolbar" : "Open radial toolbar"}
          className={cn(
            "relative z-10 flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full",
            "bg-gradient-to-b from-[#232326] to-[#171719]",
            "border border-white/25",
            "shadow-[0_0_0_4px_rgba(9,9,10,0.85),0_0_0_5px_rgba(255,255,255,0.08),0_10px_28px_rgba(0,0,0,0.65)]",
            "transition-colors duration-200 hover:border-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/40",
          )}
        >
          {/* Inner subtle top highlight ring */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] rounded-full border border-white/[0.06]"
          />

          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center text-zinc-300"
              >
                <X className="h-[19px] w-[19px]" strokeWidth={1.6} />
              </motion.span>
            ) : (
              <motion.span
                key="edit"
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.72 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="text-[11px] font-medium tracking-[0.14em] text-zinc-200"
              >
                EDIT
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Animated floating label pill below the wheel */}
      <div className="pointer-events-none absolute bottom-4 flex h-8 items-center justify-center">
        <AnimatePresence mode="wait">
          {open && hoveredTool ? (
            <motion.div
              key={hoveredTool.id}
              initial={{ opacity: 0, y: 5, scale: 0.95 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                opacity: 0,
                y: 3,
                scale: 0.96,
                transition: { duration: 0.09, ease: "easeOut" },
              }}
              className="flex items-center gap-2 rounded-full border border-white/[0.11] bg-[#161618]/95 px-3 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md"
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors",
                  activeTools.has(hoveredTool.id)
                    ? "bg-emerald-400"
                    : "bg-zinc-600",
                )}
                style={
                  hoveredTool.id === "color" && activeTools.has("color")
                    ? { backgroundColor: currentColor.value }
                    : undefined
                }
              />
              <span className="text-xs font-medium text-zinc-100">
                {hoveredTool.id === "color" && activeTools.has("color")
                  ? `Color · ${currentColor.name}`
                  : hoveredTool.label}
              </span>
              <span className="text-[10px] font-medium text-zinc-500">
                {hoveredTool.shortcut}
              </span>
            </motion.div>
          ) : (
            <motion.span
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55, transition: { duration: 0.16 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="text-[11px] text-zinc-500"
            >
              {open ? "悬停或点击扇区切换格式" : "点击 EDIT 展开 6 扇区工具盘"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
