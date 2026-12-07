// 自建仿制：参考 https://motion.dev/examples/react-context-menu，不是原作代码
// 依据原站实拍截图与演示视频重建暗色右键菜单、滑轨高亮、弹簧子菜单、对角线防误触安全锥（Safe Cone）及 Visualise Safe Cone 可视化开关。

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronRight, Eye, MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildMainMenuEntries, type MainMenuEntry, type MainSubmenuItem, type SubmenuEntry } from "./menu-data";
import {
  buildSafeCone,
  isMovingTowardSubmenu,
  isPointInRect,
  isPointInTriangle,
  type Point,
  type RectBox,
  type SafeConeTriangle,
} from "./safe-cone";
import "./styles.css";

const MAIN_MENU_WIDTH = 216;
const MAIN_MENU_EST_HEIGHT = 356;
const SUB_MENU_WIDTH = 196;
const SUB_MENU_EST_HEIGHT = 148;
const CANVAS_EDGE_PAD = 12;
const SUB_MENU_GAP = 5;
const SAFE_CONE_GRACE_MS = 360;

interface MenuPosition {
  x: number;
  y: number;
  originX: "left" | "right";
  originY: "top" | "bottom";
}

interface SubmenuLayout {
  x: number;
  y: number;
  side: "right" | "left";
}

function clampMenuPosition(clickX: number, clickY: number, canvasW: number, canvasH: number): MenuPosition {
  const fitsRight = clickX + MAIN_MENU_WIDTH + CANVAS_EDGE_PAD <= canvasW;
  const fitsBottom = clickY + MAIN_MENU_EST_HEIGHT + CANVAS_EDGE_PAD <= canvasH;

  let x = fitsRight ? clickX : clickX - MAIN_MENU_WIDTH;
  let y = fitsBottom ? clickY : clickY - MAIN_MENU_EST_HEIGHT;

  x = Math.max(CANVAS_EDGE_PAD, Math.min(x, canvasW - MAIN_MENU_WIDTH - CANVAS_EDGE_PAD));
  y = Math.max(CANVAS_EDGE_PAD, Math.min(y, canvasH - MAIN_MENU_EST_HEIGHT - CANVAS_EDGE_PAD));

  return {
    x,
    y,
    originX: fitsRight ? "left" : "right",
    originY: fitsBottom ? "top" : "bottom",
  };
}

export default function MotionContextMenuDemo() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const mainMenuRef = useRef<HTMLDivElement>(null);
  const submenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const submenuTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition>({
    x: 180,
    y: 44,
    originX: "left",
    originY: "top",
  });
  const [activeMainId, setActiveMainId] = useState<string | null>(null);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const [activeSubId, setActiveSubId] = useState<string | null>(null);
  const [submenuLayout, setSubmenuLayout] = useState<SubmenuLayout>({
    x: 400,
    y: 220,
    side: "right",
  });

  // 菜单业务状态：Redo 默认禁用，点击 Undo 后可解锁 Redo；Visualise Safe Cone 控制安全锥可视化层
  const [canRedo, setCanRedo] = useState(false);
  const [visualiseCone, setVisualiseCone] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  // 安全锥状态（Ref 用于高频 pointermove 实时判定，state 用于 SVG 可视化渲染）
  const safeConeRef = useRef<SafeConeTriangle | null>(null);
  const lastPointerRef = useRef<Point | null>(null);
  const pendingMainIdRef = useRef<string | null>(null);
  const graceTimerRef = useRef<number | null>(null);
  const [coneOverlay, setConeOverlay] = useState<{
    triangle: SafeConeTriangle;
    pointer: Point;
    shielding: boolean;
  } | null>(null);

  const entries = useMemo(() => buildMainMenuEntries(canRedo), [canRedo]);

  const activeSubmenuEntry = useMemo<MainSubmenuItem | null>(() => {
    if (!openSubmenuId) return null;
    const found = entries.find((e): e is MainSubmenuItem => e.type === "submenu" && e.id === openSubmenuId);
    return found ?? null;
  }, [entries, openSubmenuId]);

  const clearGraceTimer = useCallback(() => {
    if (graceTimerRef.current !== null) {
      window.clearTimeout(graceTimerRef.current);
      graceTimerRef.current = null;
    }
  }, []);

  const clearSafeCone = useCallback(() => {
    clearGraceTimer();
    safeConeRef.current = null;
    pendingMainIdRef.current = null;
    setConeOverlay(null);
  }, [clearGraceTimer]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setActiveMainId(null);
    setOpenSubmenuId(null);
    setActiveSubId(null);
    clearSafeCone();
  }, [clearSafeCone]);

  // 仅当菜单打开时监听 Esc 关闭，避免候选页多 Demo 冲突
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    return () => clearGraceTimer();
  }, [clearGraceTimer]);

  // 读取当前打开子菜单在画布坐标系内的矩形（按 id 分存 ref，避免 AnimatePresence 退出动画卸载时把新子菜单 ref 置空）
  const getSubmenuCanvasRect = useCallback(
    (targetId: string | null = openSubmenuId): RectBox | null => {
      const canvas = canvasRef.current;
      const sub = targetId ? submenuRefs.current[targetId] : null;
      if (!canvas || !sub) return null;
      const cRect = canvas.getBoundingClientRect();
      const sRect = sub.getBoundingClientRect();
      return {
        left: sRect.left - cRect.left,
        top: sRect.top - cRect.top,
        right: sRect.right - cRect.left,
        bottom: sRect.bottom - cRect.top,
        width: sRect.width,
        height: sRect.height,
      };
    },
    [openSubmenuId],
  );

  // 打开某个子菜单时，计算子菜单贴紧触发项的精确位置与左右方向
  useLayoutEffect(() => {
    if (!menuOpen || !openSubmenuId) return;
    const canvas = canvasRef.current;
    const mainEl = mainMenuRef.current;
    const triggerEl = submenuTriggerRefs.current[openSubmenuId];
    if (!canvas || !mainEl || !triggerEl) return;

    const cRect = canvas.getBoundingClientRect();
    const mRect = mainEl.getBoundingClientRect();
    const tRect = triggerEl.getBoundingClientRect();

    const mainLeft = mRect.left - cRect.left;
    const mainRight = mRect.right - cRect.left;
    const triggerTop = tRect.top - cRect.top;

    const fitsRight = mainRight + SUB_MENU_GAP + SUB_MENU_WIDTH + CANVAS_EDGE_PAD <= cRect.width;
    const side: "right" | "left" = fitsRight ? "right" : "left";

    const rawX = side === "right" ? mainRight + SUB_MENU_GAP : mainLeft - SUB_MENU_GAP - SUB_MENU_WIDTH;
    const x = Math.max(CANVAS_EDGE_PAD, Math.min(rawX, cRect.width - SUB_MENU_WIDTH - CANVAS_EDGE_PAD));

    // 与触发项文字行水平对齐（减去面板顶部 5px 内边距）
    const rawY = triggerTop - 5;
    const y = Math.max(CANVAS_EDGE_PAD, Math.min(rawY, cRect.height - SUB_MENU_EST_HEIGHT - CANVAS_EDGE_PAD));

    setSubmenuLayout({ x, y, side });

    // 子菜单打开瞬间立刻用最近指针位置预建安全锥，防止快速斜移漏判
    if (lastPointerRef.current) {
      const approxRect: RectBox = {
        left: x,
        top: y,
        right: x + SUB_MENU_WIDTH,
        bottom: y + SUB_MENU_EST_HEIGHT,
        width: SUB_MENU_WIDTH,
        height: SUB_MENU_EST_HEIGHT,
      };
      const cone = buildSafeCone(lastPointerRef.current, approxRect, side);
      safeConeRef.current = cone;
      setConeOverlay({ triangle: cone, pointer: lastPointerRef.current, shielding: false });
    }
  }, [menuOpen, openSubmenuId, menuPos]);

  const openMenuAt = useCallback(
    (relX: number, relY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const pos = clampMenuPosition(relX, relY, rect.width, rect.height);
      clearSafeCone();
      setMenuPos(pos);
      setActiveMainId(null);
      setOpenSubmenuId(null);
      setActiveSubId(null);
      setMenuOpen(true);
    },
    [clearSafeCone],
  );

  const handleCanvasContextMenu = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      openMenuAt(e.clientX - rect.left, e.clientY - rect.top);
    },
    [openMenuAt],
  );

  const handleOpenDemoCenter = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    // 偏左放置，确保右侧有充足空间展开 Arrange / Transform 子菜单
    const targetX = Math.max(24, Math.round(rect.width * 0.24));
    const targetY = Math.max(20, Math.round((rect.height - MAIN_MENU_EST_HEIGHT) / 2));
    openMenuAt(targetX, targetY);
  }, [openMenuAt]);

  // 实际切换主菜单焦点项（解除安全锥后或无安全锥保护时调用）
  const commitMainHover = useCallback(
    (entry: MainMenuEntry) => {
      if (entry.type === "separator") return;
      if (entry.type === "item" && entry.disabled) return;

      setActiveMainId(entry.id);
      if (entry.type === "submenu") {
        if (openSubmenuId !== entry.id) {
          setOpenSubmenuId(entry.id);
          setActiveSubId(null);
          clearSafeCone();
        }
      } else {
        if (openSubmenuId !== null) {
          setOpenSubmenuId(null);
          setActiveSubId(null);
          clearSafeCone();
        }
      }
    },
    [openSubmenuId, clearSafeCone],
  );

  // 画布内实时追踪指针，更新安全锥几何与防误触判定
  const handleCanvasPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!menuOpen) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const cRect = canvas.getBoundingClientRect();
      const pt: Point = { x: e.clientX - cRect.left, y: e.clientY - cRect.top };
      const prevPt = lastPointerRef.current;
      lastPointerRef.current = pt;

      if (!openSubmenuId) {
        if (coneOverlay) setConeOverlay(null);
        return;
      }

      const subRect = getSubmenuCanvasRect();
      if (!subRect) return;

      // 指针已进入子菜单内部：解除保护并隐藏安全锥
      if (isPointInRect(pt, subRect, 2)) {
        clearSafeCone();
        return;
      }

      const currentCone = safeConeRef.current;
      if (currentCone) {
        const inside = isPointInTriangle(pt, currentCone.apex, currentCone.topCorner, currentCone.bottomCorner);
        const movingToward = !prevPt || isMovingTowardSubmenu(prevPt, pt, currentCone.side, 2.5);

        if (inside && movingToward) {
          // 鼠标正在安全锥内朝子菜单移动：实时收缩顶点跟随鼠标，并重置宽限计时器
          const nextCone = buildSafeCone(pt, subRect, currentCone.side);
          safeConeRef.current = nextCone;
          const shielding = pendingMainIdRef.current !== null && pendingMainIdRef.current !== openSubmenuId;
          setConeOverlay({ triangle: nextCone, pointer: pt, shielding });

          clearGraceTimer();
          if (pendingMainIdRef.current) {
            const targetId = pendingMainIdRef.current;
            graceTimerRef.current = window.setTimeout(() => {
              const entry = entries.find((item) => item.id === targetId);
              if (entry) {
                commitMainHover(entry);
              }
            }, SAFE_CONE_GRACE_MS);
          }
          return;
        }

        // 鼠标偏离出安全锥，或明显往反方向退回：立即解除安全锥保护
        const pendingId = pendingMainIdRef.current;
        clearSafeCone();
        if (pendingId) {
          const entry = entries.find((item) => item.id === pendingId);
          if (entry) {
            commitMainHover(entry);
            return;
          }
        }
      }

      // 鼠标还在当前打开的子菜单触发项上，且开启了 Visualise Safe Cone：实时预绘安全锥形态
      if (activeMainId === openSubmenuId) {
        const liveCone = buildSafeCone(pt, subRect, submenuLayout.side);
        safeConeRef.current = liveCone;
        setConeOverlay({ triangle: liveCone, pointer: pt, shielding: false });
      }
    },
    [
      menuOpen,
      openSubmenuId,
      activeMainId,
      submenuLayout.side,
      coneOverlay,
      entries,
      getSubmenuCanvasRect,
      clearSafeCone,
      clearGraceTimer,
      commitMainHover,
    ],
  );

  // 鼠标移入某条主菜单项时的安全锥拦截检查
  const handleMainItemEnter = useCallback(
    (entry: MainMenuEntry, e: React.PointerEvent<HTMLButtonElement>) => {
      if (entry.type === "separator") return;
      if (entry.type === "item" && entry.disabled) return;

      const canvas = canvasRef.current;
      const pt: Point | null = canvas
        ? {
            x: e.clientX - canvas.getBoundingClientRect().left,
            y: e.clientY - canvas.getBoundingClientRect().top,
          }
        : lastPointerRef.current;

      // 如果鼠标回到当前打开的子菜单触发项本身，取消待切换目标
      if (openSubmenuId && entry.id === openSubmenuId) {
        pendingMainIdRef.current = null;
        clearGraceTimer();
        setActiveMainId(entry.id);
        const subRect = getSubmenuCanvasRect();
        if (pt && subRect) {
          const cone = buildSafeCone(pt, subRect, submenuLayout.side);
          safeConeRef.current = cone;
          setConeOverlay({ triangle: cone, pointer: pt, shielding: false });
        }
        return;
      }

      // 当有子菜单打开时，检查是否命中安全锥保护（必须同时满足：落在三角形内 + 正在向子菜单方向移动）
      if (openSubmenuId && pt) {
        const subRect = getSubmenuCanvasRect();
        const existingCone = safeConeRef.current;
        const prevPt = lastPointerRef.current;
        if (subRect && existingCone) {
          const inCone = isPointInTriangle(pt, existingCone.apex, existingCone.topCorner, existingCone.bottomCorner);
          const movingToward = !prevPt || isMovingTowardSubmenu(prevPt, pt, existingCone.side, 1.5);
          if (inCone && movingToward) {
            // 命中安全锥！暂缓切换，保护子菜单不关闭
            pendingMainIdRef.current = entry.id;
            const nextCone = buildSafeCone(pt, subRect, existingCone.side);
            safeConeRef.current = nextCone;
            setConeOverlay({ triangle: nextCone, pointer: pt, shielding: true });

            clearGraceTimer();
            graceTimerRef.current = window.setTimeout(() => {
              commitMainHover(entry);
            }, SAFE_CONE_GRACE_MS);
            return;
          }
        }
      }

      commitMainHover(entry);
    },
    [openSubmenuId, submenuLayout.side, getSubmenuCanvasRect, clearGraceTimer, commitMainHover],
  );

  const handleMainItemClick = useCallback(
    (entry: MainMenuEntry) => {
      if (entry.type === "separator") return;
      if (entry.type === "submenu") {
        setActiveMainId(entry.id);
        setOpenSubmenuId(entry.id);
        return;
      }
      if (entry.disabled) return;

      if (entry.id === "visualise-safe-cone") {
        setVisualiseCone((prev) => {
          const next = !prev;
          setLastAction(`Safe Cone Visualisation: ${next ? "ON" : "OFF"}`);
          return next;
        });
        return;
      }

      if (entry.id === "undo") {
        setCanRedo(true);
      } else if (entry.id === "redo") {
        setCanRedo(false);
      }

      setLastAction(entry.label);
      closeMenu();
    },
    [closeMenu],
  );

  const handleSubItemClick = useCallback(
    (entry: SubmenuEntry) => {
      if (entry.type === "separator" || entry.disabled) return;
      setLastAction(entry.label);
      closeMenu();
    },
    [closeMenu],
  );

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 暗色点阵交互画布（完整对齐原站视觉氛围，所有弹层绝对定位关在画布内部） */}
      <div
        ref={canvasRef}
        onContextMenu={handleCanvasContextMenu}
        onPointerMove={handleCanvasPointerMove}
        onPointerDown={(e) => {
          if (e.button === 0 && menuOpen) {
            const target = e.target as Node;
            const inMain = mainMenuRef.current?.contains(target);
            const inSub = Object.values(submenuRefs.current).some((el) => el?.contains(target));
            if (!inMain && !inSub) {
              closeMenu();
            }
          }
        }}
        className="motion-context-menu-canvas h-[440px] w-full rounded-xl border border-white/[0.08] shadow-inner"
      >
        <div className="motion-context-menu-dots" aria-hidden="true" />

        {/* 中心引导提示 */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-[13.5px] tracking-[-0.01em] text-[#5e7286]">Right-click anywhere</span>
        </div>

        {/* 左上角轻量动作回执（非侵入式） */}
        <AnimatePresence>
          {lastAction && (
            <motion.div
              key={lastAction}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#141820]/90 px-2.5 py-1 text-[11.5px] text-slate-300 shadow-sm"
            >
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span>{lastAction}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 主菜单与二级子菜单 */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="motion-context-menu-main"
              ref={mainMenuRef}
              role="menu"
              aria-label="Context menu"
              initial={{ opacity: 0, scale: 0.94, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 520, damping: 32, mass: 0.7 }}
              style={{
                left: menuPos.x,
                top: menuPos.y,
                width: MAIN_MENU_WIDTH,
                transformOrigin: `${menuPos.originX} ${menuPos.originY}`,
              }}
              onPointerLeave={() => {
                if (!openSubmenuId) {
                  setActiveMainId(null);
                }
              }}
              className="motion-context-menu-panel absolute z-20 rounded-[12px] p-[5px]"
            >
              {entries.map((entry) => {
                if (entry.type === "separator") {
                  return <div key={entry.id} role="separator" className="my-[4px] -mx-[5px] h-px bg-white/[0.07]" />;
                }

                const isHighlighted = activeMainId === entry.id || openSubmenuId === entry.id;
                const isDisabled = entry.type === "item" && !!entry.disabled;
                const isDestructive = entry.type === "item" && !!entry.destructive;
                const isConeToggle = entry.type === "item" && !!entry.isToggle;

                return (
                  <button
                    key={entry.id}
                    ref={(el) => {
                      if (entry.type === "submenu") {
                        submenuTriggerRefs.current[entry.id] = el;
                      }
                    }}
                    type="button"
                    role={isConeToggle ? "menuitemcheckbox" : "menuitem"}
                    aria-checked={isConeToggle ? visualiseCone : undefined}
                    aria-disabled={isDisabled || undefined}
                    aria-haspopup={entry.type === "submenu" ? "menu" : undefined}
                    aria-expanded={entry.type === "submenu" ? openSubmenuId === entry.id : undefined}
                    disabled={isDisabled}
                    onPointerEnter={(e) => handleMainItemEnter(entry, e)}
                    onClick={() => handleMainItemClick(entry)}
                    className={cn(
                      "relative flex h-[30px] w-full items-center justify-between rounded-[7px] px-[10px] text-left text-[13.5px] leading-none outline-none transition-colors",
                      isDisabled
                        ? "cursor-default text-white/[0.24]"
                        : isDestructive
                          ? "cursor-pointer text-[#e5484d]"
                          : "cursor-pointer text-[#eef1f6]",
                    )}
                  >
                    {isHighlighted && !isDisabled && (
                      <motion.span
                        layoutId="motion-context-menu-main-highlight"
                        transition={{ type: "spring", stiffness: 650, damping: 42 }}
                        className={cn(
                          "pointer-events-none absolute inset-0 rounded-[7px]",
                          isDestructive ? "bg-[#e5484d]/[0.14]" : "bg-white/[0.085]",
                        )}
                      />
                    )}

                    <span className="relative z-10 truncate font-[430] tracking-[-0.005em]">{entry.label}</span>

                    <span className="relative z-10 ml-3 flex shrink-0 items-center gap-1.5">
                      {entry.type === "submenu" && (
                        <ChevronRight
                          className={cn(
                            "size-[13px] transition-colors",
                            isHighlighted ? "text-white/70" : "text-white/35",
                          )}
                          strokeWidth={2}
                        />
                      )}

                      {isConeToggle && visualiseCone && (
                        <Check className="size-[13px] text-sky-400" strokeWidth={2.4} />
                      )}

                      {entry.type === "item" && entry.shortcut && (
                        <span
                          className={cn(
                            "text-[12px] tracking-[0.04em]",
                            isDisabled
                              ? "text-white/[0.18]"
                              : isDestructive
                                ? "text-[#e5484d]/60"
                                : isHighlighted
                                  ? "text-white/55"
                                  : "text-white/[0.32]",
                          )}
                        >
                          {entry.shortcut}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 二级子菜单 */}
        <AnimatePresence>
          {menuOpen && activeSubmenuEntry && (
            <motion.div
              key={`motion-context-menu-sub-${activeSubmenuEntry.id}`}
              ref={(el) => {
                submenuRefs.current[activeSubmenuEntry.id] = el;
              }}
              role="menu"
              aria-label={activeSubmenuEntry.label}
              initial={{
                opacity: 0,
                scale: 0.95,
                x: submenuLayout.side === "right" ? -6 : 6,
              }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{
                opacity: 0,
                scale: 0.96,
                x: submenuLayout.side === "right" ? -4 : 4,
                transition: { duration: 0.11, ease: "easeOut" },
              }}
              transition={{ type: "spring", stiffness: 540, damping: 34, mass: 0.65 }}
              style={{
                left: submenuLayout.x,
                top: submenuLayout.y,
                width: SUB_MENU_WIDTH,
                transformOrigin: submenuLayout.side === "right" ? "left top" : "right top",
              }}
              onPointerEnter={() => {
                clearSafeCone();
              }}
              onPointerLeave={() => {
                setActiveSubId(null);
              }}
              className="motion-context-menu-panel absolute z-30 rounded-[12px] p-[5px]"
            >
              {activeSubmenuEntry.children.map((sub) => {
                if (sub.type === "separator") {
                  return <div key={sub.id} role="separator" className="my-[4px] -mx-[5px] h-px bg-white/[0.07]" />;
                }

                const isSubHighlighted = activeSubId === sub.id;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="menuitem"
                    disabled={sub.disabled}
                    onPointerEnter={() => setActiveSubId(sub.id)}
                    onClick={() => handleSubItemClick(sub)}
                    className={cn(
                      "relative flex h-[30px] w-full cursor-pointer items-center justify-between rounded-[7px] px-[10px] text-left text-[13.5px] leading-none text-[#eef1f6] outline-none",
                      sub.disabled && "cursor-default text-white/[0.24]",
                    )}
                  >
                    {isSubHighlighted && !sub.disabled && (
                      <motion.span
                        layoutId="motion-context-menu-sub-highlight"
                        transition={{ type: "spring", stiffness: 650, damping: 42 }}
                        className="pointer-events-none absolute inset-0 rounded-[7px] bg-white/[0.085]"
                      />
                    )}
                    <span className="relative z-10 truncate font-[430] tracking-[-0.005em]">{sub.label}</span>
                    {sub.shortcut && (
                      <span
                        className={cn(
                          "relative z-10 ml-3 shrink-0 text-[12px] tracking-[0.04em]",
                          isSubHighlighted ? "text-white/55" : "text-white/[0.32]",
                        )}
                      >
                        {sub.shortcut}
                      </span>
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Safe Cone 可视化调试覆盖层 */}
        {visualiseCone && menuOpen && coneOverlay && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 h-full w-full overflow-visible"
          >
            <polygon
              points={`${coneOverlay.triangle.apex.x},${coneOverlay.triangle.apex.y} ${coneOverlay.triangle.topCorner.x},${coneOverlay.triangle.topCorner.y} ${coneOverlay.triangle.bottomCorner.x},${coneOverlay.triangle.bottomCorner.y}`}
              fill={coneOverlay.shielding ? "rgba(52, 211, 153, 0.22)" : "rgba(56, 189, 248, 0.14)"}
              stroke={coneOverlay.shielding ? "rgba(52, 211, 153, 0.85)" : "rgba(56, 189, 248, 0.65)"}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              strokeLinejoin="round"
            />
            <circle
              cx={coneOverlay.triangle.apex.x}
              cy={coneOverlay.triangle.apex.y}
              r={3.5}
              fill={coneOverlay.shielding ? "#34d399" : "#38bdf8"}
            />
            <circle
              cx={coneOverlay.triangle.topCorner.x}
              cy={coneOverlay.triangle.topCorner.y}
              r={3}
              fill={coneOverlay.shielding ? "#34d399" : "#38bdf8"}
            />
            <circle
              cx={coneOverlay.triangle.bottomCorner.x}
              cy={coneOverlay.triangle.bottomCorner.y}
              r={3}
              fill={coneOverlay.shielding ? "#34d399" : "#38bdf8"}
            />
          </svg>
        )}
      </div>

      {/* 卡片内画布外极简辅助控制行：方便一键打开菜单与观察安全锥状态 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenDemoCenter}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
          >
            <MousePointerClick className="size-3.5" />
            打开演示菜单
          </button>
          <button
            type="button"
            onClick={() => setVisualiseCone((v) => !v)}
            aria-pressed={visualiseCone}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
              visualiseCone
                ? "border-sky-500/50 bg-sky-500/10 text-sky-700 dark:border-sky-400/50 dark:bg-sky-400/15 dark:text-sky-300"
                : "border-neutral-300 bg-white text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
            )}
          >
            <Eye className="size-3.5" />
            Safe Cone 可视化：{visualiseCone ? "开" : "关"}
          </button>
        </div>
        <span>右键画布任意处弹出，悬停 Arrange / Transform 体验斜向防误触安全锥</span>
      </div>
    </div>
  );
}
