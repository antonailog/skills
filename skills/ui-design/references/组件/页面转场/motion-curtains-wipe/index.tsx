// 自建仿制：参考 https://motion.dev/examples/react-curtains-wipe，不是原作代码
// 建筑感高对比度斜切色块幕布擦除转场：点击底部 WIPE / STUDIO / ARCHIVE 路由条时，与目标页主题色呼应的斜切色块幕布以凌厉缓动横扫视口、在全遮蔽帧无缝切换页面并滑出揭示新页；另附同系列 Blinds / Doors 变体与慢放重放开关。

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type PageKey = "wipe" | "studio" | "archive";
type CurtainMode = "wipe" | "blinds" | "doors";

interface CurtainPage {
  key: PageKey;
  navLabel: string;
  eyebrow: string;
  title: string;
  indexLabel: string;
  accent: string;
  tabBg: string;
  tabBorder: string;
  tabText: string;
  activeTabText: string;
}

const PAGES: CurtainPage[] = [
  {
    key: "wipe",
    navLabel: "WIPE",
    eyebrow: "> PAGE 01",
    title: "Wipe",
    indexLabel: "01 / 03",
    accent: "#a3b3ff",
    tabBg: "#1b2038",
    tabBorder: "#394473",
    tabText: "#a3b3ff",
    activeTabText: "#090b14",
  },
  {
    key: "studio",
    navLabel: "STUDIO",
    eyebrow: "> PAGE 02",
    title: "Studio",
    indexLabel: "02 / 03",
    accent: "#ffb400",
    tabBg: "#302306",
    tabBorder: "#66490a",
    tabText: "#ffb400",
    activeTabText: "#120c00",
  },
  {
    key: "archive",
    navLabel: "ARCHIVE",
    eyebrow: "> PAGE 03",
    title: "Archive",
    indexLabel: "03 / 03",
    accent: "#f26478",
    tabBg: "#36161d",
    tabBorder: "#6b2b38",
    tabText: "#f28c9b",
    activeTabText: "#190609",
  },
];

const CURTAIN_MODES: { key: CurtainMode; label: string }[] = [
  { key: "wipe", label: "Wipe" },
  { key: "blinds", label: "Blinds" },
  { key: "doors", label: "Doors" },
];

type CurtainPhase = "idle" | "covering" | "revealing";

export default function MotionCurtainsWipeDemo() {
  const [activeKey, setActiveKey] = useState<PageKey>("studio");
  const [pendingKey, setPendingKey] = useState<PageKey>("studio");
  const [curtainColor, setCurtainColor] = useState<string>(PAGES[1].accent);
  const [phase, setPhase] = useState<CurtainPhase>("idle");
  const [runId, setRunId] = useState(0);
  const [mode, setMode] = useState<CurtainMode>("wipe");
  const [slowMo, setSlowMo] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const activePage = PAGES.find((p) => p.key === activeKey) ?? PAGES[0];

  const triggerTransition = useCallback(
    (targetKey: PageKey, force = false) => {
      if (!force && targetKey === pendingKey && phase !== "idle") return;
      if (!force && targetKey === activeKey && phase === "idle") return;

      clearTimers();

      const targetPage = PAGES.find((p) => p.key === targetKey) ?? PAGES[0];
      const coverMs = slowMo ? 620 : 310;
      const holdMs = slowMo ? 90 : 40;
      const revealMs = slowMo ? 660 : 340;

      setPendingKey(targetKey);
      setCurtainColor(targetPage.accent);
      setRunId((n) => n + 1);
      setPhase("covering");

      const t1 = window.setTimeout(() => {
        setActiveKey(targetKey);
      }, coverMs);

      const t2 = window.setTimeout(() => {
        setPhase("revealing");
      }, coverMs + holdMs);

      const t3 = window.setTimeout(() => {
        setPhase("idle");
      }, coverMs + holdMs + revealMs + 40);

      timersRef.current.push(t1, t2, t3);
    },
    [activeKey, pendingKey, phase, slowMo, clearTimers],
  );

  const coverDuration = slowMo ? 0.62 : 0.31;
  const revealDuration = slowMo ? 0.66 : 0.34;
  const easeCurve: [number, number, number, number] = [0.76, 0, 0.24, 1];

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-800 bg-black text-white select-none">
      {/* Subtle architectural controls (top-right) */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5">
        <div className="flex items-center rounded-md border border-white/10 bg-black/75 p-0.5 font-mono text-[10px] backdrop-blur-md">
          {CURTAIN_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key)}
              className={cn(
                "cursor-pointer rounded px-2 py-1 tracking-wider uppercase transition-colors",
                mode === m.key
                  ? "bg-white/16 text-white"
                  : "text-white/45 hover:text-white/80",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSlowMo((v) => !v)}
          className={cn(
            "cursor-pointer rounded-md border px-2 py-1 font-mono text-[10px] tracking-wider uppercase backdrop-blur-md transition-colors",
            slowMo
              ? "border-amber-400/60 bg-black/85 text-amber-300"
              : "border-white/10 bg-black/80 text-white/55 hover:text-white/90",
          )}
        >
          {slowMo ? "0.5x" : "1.0x"}
        </button>

        <button
          type="button"
          onClick={() => triggerTransition(activeKey, true)}
          aria-label="Replay curtain wipe"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-black/75 px-2 py-1 font-mono text-[10px] tracking-wider text-white/65 uppercase backdrop-blur-md transition-colors hover:text-white"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>
      </div>

      {/* Main Page Stage */}
      <div className="relative z-10 flex h-full w-full flex-col justify-center px-[7.5%] pb-8">
        <div className="flex flex-col items-start">
          <div
            className="mb-3 font-mono text-[11px] font-medium tracking-[0.22em] uppercase"
            style={{ color: activePage.accent, opacity: 0.72 }}
          >
            {activePage.eyebrow}
          </div>

          <h2
            className="font-sans text-[clamp(68px,11vw,146px)] leading-[0.94] font-bold tracking-[-0.045em]"
            style={{ color: activePage.accent }}
          >
            {activePage.title}
          </h2>

          <div
            className="mt-6 font-mono text-[11px] font-medium tracking-[0.26em]"
            style={{ color: activePage.accent, opacity: 0.62 }}
          >
            {activePage.indexLabel}
          </div>
        </div>
      </div>

      {/* Curtain Overlay Layer */}
      {phase !== "idle" && mode === "wipe" && (
        <motion.div
          key={`wipe-${runId}`}
          aria-hidden="true"
          className="pointer-events-none absolute -top-[12%] -bottom-[12%] left-[-20%] z-20 w-[140%]"
          style={{
            backgroundColor: curtainColor,
            transformOrigin: "center center",
          }}
          initial={{ x: "-108%", skewX: -11 }}
          animate={
            phase === "covering"
              ? { x: "0%", skewX: -11 }
              : { x: "108%", skewX: -11 }
          }
          transition={{
            duration: phase === "covering" ? coverDuration : revealDuration,
            ease: easeCurve,
          }}
        />
      )}

      {phase !== "idle" && mode === "blinds" && (
        <div
          key={`blinds-${runId}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 grid grid-cols-5"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              style={{
                backgroundColor: curtainColor,
                transformOrigin: phase === "covering" ? "left center" : "right center",
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: phase === "covering" ? 1.02 : 0 }}
              transition={{
                duration: (phase === "covering" ? coverDuration : revealDuration) * 0.88,
                delay: i * (slowMo ? 0.045 : 0.025),
                ease: easeCurve,
              }}
            />
          ))}
        </div>
      )}

      {phase !== "idle" && mode === "doors" && (
        <div
          key={`doors-${runId}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex"
        >
          <motion.div
            className="h-full w-1/2"
            style={{ backgroundColor: curtainColor }}
            initial={{ x: "-100%" }}
            animate={{ x: phase === "covering" ? "0%" : "-100%" }}
            transition={{
              duration: phase === "covering" ? coverDuration : revealDuration,
              ease: easeCurve,
            }}
          />
          <motion.div
            className="h-full w-1/2"
            style={{ backgroundColor: curtainColor }}
            initial={{ x: "100%" }}
            animate={{ x: phase === "covering" ? "0%" : "100%" }}
            transition={{
              duration: phase === "covering" ? coverDuration : revealDuration,
              ease: easeCurve,
            }}
          />
        </div>
      )}

      {/* Bottom Route Switcher (WIPE / STUDIO / ARCHIVE) */}
      <nav
        aria-label="Route switcher"
        className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2"
      >
        {PAGES.map((p) => {
          const isSelected = p.key === pendingKey;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => triggerTransition(p.key)}
              className="cursor-pointer rounded-[2px] border px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase transition-all duration-150 active:scale-[0.97]"
              style={
                isSelected
                  ? {
                      backgroundColor: p.accent,
                      borderColor: p.accent,
                      color: p.activeTabText,
                    }
                  : {
                      backgroundColor: p.tabBg,
                      borderColor: p.tabBorder,
                      color: p.tabText,
                    }
              }
            >
              {p.navLabel}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
