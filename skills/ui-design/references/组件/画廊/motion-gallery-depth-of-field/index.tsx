// 自建仿制：参考 https://motion.dev/examples/react-gallery-depth-of-field，不是原作代码
// 观察与实现说明：原站为 Motion+ 付费闭源示例（未登录时仅展示动态预览）；按原站实拍截图与预览行为自建：
// 深黑画布上的 14 张暗调静物卡片在 SPHERE / BARREL / HELIX 三种 3D 阵型间平滑弹簧变形，
// 卡片始终面向镜头（billboard），依据 Z 轴景深距焦平面的距离施加相机大光圈渐进虚化（lensBlur）与压暗层次；
// 支持拖拽 3D 惯性旋转、点击任意卡片拉焦转至前排、点击前排聚焦卡片打开框内放大检视，以及 NEAR/FAR 拉焦平面与光圈档位切换。

import "./gallery-dof.css";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { STUDIO_ARTWORKS, type StudioArtwork } from "./artwork";

export type GalleryFormation = "sphere" | "barrel" | "helix";
export type ApertureMode = "f1.4" | "f2.8" | "f8";
export type FocusPlaneMode = "near" | "far";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const FORMATIONS: { key: GalleryFormation; label: string }[] = [
  { key: "sphere", label: "SPHERE" },
  { key: "barrel", label: "BARREL" },
  { key: "helix", label: "HELIX" },
];

const APERTURE_CONFIG: Record<
  ApertureMode,
  { label: string; maxBlur: number; sharpBand: number; dimAmount: number }
> = {
  "f1.4": { label: "f/1.4", maxBlur: 11.5, sharpBand: 0.2, dimAmount: 0.6 },
  "f2.8": { label: "f/2.8", maxBlur: 5.5, sharpBand: 0.34, dimAmount: 0.38 },
  f8: { label: "f/8", maxBlur: 0.8, sharpBand: 0.72, dimAmount: 0.14 },
};

const CARD_W = 104;
const CARD_H = 142;
const CAMERA_DIST = 760;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function normalizeAngleDelta(target: number, current: number): number {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Computes target 3D positions for each card in SPHERE, BARREL, or HELIX mode.
 */
function computeFormationPoints(
  count: number,
  formation: GalleryFormation,
): Vec3[] {
  const pts: Vec3[] = [];

  if (formation === "sphere") {
    const radius = 162;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      // Distribute evenly across sphere latitude while keeping poles breathable
      const t = (i + 0.5) / count;
      const yNorm = (1 - 2 * t) * 0.84;
      const ringR = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * goldenAngle;
      pts.push({
        x: Math.cos(theta) * ringR * radius,
        y: yNorm * radius * 0.94,
        z: Math.sin(theta) * ringR * radius,
      });
    }
    return pts;
  }

  if (formation === "barrel") {
    // 2 staggered cylindrical rings with subtle convex barrel profile
    const radius = 238;
    const half = Math.ceil(count / 2);
    for (let i = 0; i < count; i++) {
      const row = i < half ? 0 : 1;
      const col = row === 0 ? i : i - half;
      const rowCount = row === 0 ? half : count - half;
      const theta =
        (col / rowCount) * Math.PI * 2 + (row === 1 ? Math.PI / rowCount : 0);
      const y = row === 0 ? -78 : 78;
      pts.push({
        x: Math.sin(theta) * radius,
        y,
        z: Math.cos(theta) * radius,
      });
    }
    return pts;
  }

  // HELIX: 1.6-turn ascending 3D spiral kept cleanly inside frame
  const radius = 232;
  const turns = 1.6;
  const totalHeight = 224;
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const theta = u * Math.PI * 2 * turns - Math.PI * 0.65;
    const y = (u - 0.5) * totalHeight;
    pts.push({
      x: Math.sin(theta) * radius,
      y,
      z: Math.cos(theta) * radius,
    });
  }
  return pts;
}

/**
 * Given a card's 3D coordinates, computes the (rotX, rotY) camera orbit angles
 * that bring that card straight to the front focal plane (0, 0, +dist).
 */
function anglesToFocusPoint(p: Vec3, formation: GalleryFormation): {
  rotX: number;
  rotY: number;
} {
  // After Y-rotation by rotY:
  // x1 = x * cos(rotY) + z * sin(rotY)
  // z1 = -x * sin(rotY) + z * cos(rotY)
  // We want x1 = 0 and z1 > 0 => rotY = -atan2(x, z)
  const rotY = -Math.atan2(p.x, p.z);
  const horiz = Math.hypot(p.x, p.z);
  // After X-rotation by rotX:
  // y2 = y * cos(rotX) - z1 * sin(rotX)
  // We want y2 = 0 => rotX = atan2(y, horiz)
  const rawRotX = Math.atan2(p.y, Math.max(horiz, 1));
  const maxTilt = formation === "sphere" ? 0.92 : 0.42;
  return {
    rotX: clamp(rawRotX, -maxTilt, maxTilt),
    rotY,
  };
}

export interface DepthOfFieldGalleryProps {
  items?: StudioArtwork[];
  initialFormation?: GalleryFormation;
}

export function DepthOfFieldGallery({
  items = STUDIO_ARTWORKS,
  initialFormation = "sphere",
}: DepthOfFieldGalleryProps) {
  const [formation, setFormation] =
    useState<GalleryFormation>(initialFormation);
  const [aperture, setAperture] = useState<ApertureMode>("f1.4");
  const [focusPlane, setFocusPlane] = useState<FocusPlaneMode>("near");
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  });
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [inspectIndex, setInspectIndex] = useState<number | null>(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Precompute all three formations
  const formationMap = useMemo(
    () => ({
      sphere: computeFormationPoints(items.length, "sphere"),
      barrel: computeFormationPoints(items.length, "barrel"),
      helix: computeFormationPoints(items.length, "helix"),
    }),
    [items.length],
  );

  // Mutable simulation state (updated at 60fps with zero React re-renders)
  const simRef = useRef({
    // Current morphed 3D positions & velocities per card
    pos: computeFormationPoints(items.length, initialFormation).map((p) => ({
      ...p,
    })),
    vel: items.map(() => ({ x: 0, y: 0, z: 0 })),
    targetPos: computeFormationPoints(items.length, initialFormation),

    // Camera Euler orbit angles (radians)
    rotY: 0.35,
    rotX: -0.14,
    velRotY: 0,
    velRotX: 0,

    // Target angles when rack-focusing a clicked card
    lockedIndex: null as number | null,
    targetRotY: 0.35,
    targetRotX: -0.14,

    // Smooth focal plane Z offset (+1 = near front, -1 = far back)
    focalSign: 1,
    targetFocalSign: 1,

    // Interaction flags
    dragging: false,
    captured: false,
    dragStartX: 0,
    dragStartY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    dragDistance: 0,
    hoveredIndex: null as number | null,

    // Live config mirrors
    formation: initialFormation as GalleryFormation,
    aperture: "f1.4" as ApertureMode,
    isPlaying: true,
    inspectOpen: false,
    time: 0,
  });

  // Sync React controls to simRef
  useEffect(() => {
    const sim = simRef.current;
    sim.formation = formation;
    sim.targetPos = formationMap[formation];
    // Re-orient locked card if one was selected
    if (sim.lockedIndex !== null) {
      const targetPt = sim.targetPos[sim.lockedIndex];
      if (targetPt) {
        const { rotX, rotY } = anglesToFocusPoint(targetPt, formation);
        sim.targetRotX = rotX;
        sim.targetRotY = sim.rotY + normalizeAngleDelta(rotY, sim.rotY);
      }
    } else if (formation !== "sphere") {
      // Gently level pitch when entering barrel or helix
      sim.targetRotX = formation === "helix" ? -0.1 : -0.06;
    }
  }, [formation, formationMap]);

  useEffect(() => {
    simRef.current.aperture = aperture;
  }, [aperture]);

  useEffect(() => {
    simRef.current.targetFocalSign = focusPlane === "near" ? 1 : -1;
  }, [focusPlane]);

  useEffect(() => {
    simRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simRef.current.inspectOpen = inspectIndex !== null;
  }, [inspectIndex]);

  // Main 3D projection + Depth-of-Field animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const sim = simRef.current;
      sim.time += dt;

      // 1. Spring-morph each card's 3D position toward active formation
      const stiffness = 62;
      const damping = 12.5;
      let maxRadius = 180;

      for (let i = 0; i < sim.pos.length; i++) {
        const p = sim.pos[i];
        const v = sim.vel[i];
        const t = sim.targetPos[i];

        const ax = (t.x - p.x) * stiffness - v.x * damping;
        const ay = (t.y - p.y) * stiffness - v.y * damping;
        const az = (t.z - p.z) * stiffness - v.z * damping;

        v.x += ax * dt;
        v.y += ay * dt;
        v.z += az * dt;

        p.x += v.x * dt;
        p.y += v.y * dt;
        p.z += v.z * dt;

        const r = Math.hypot(p.x, p.y, p.z);
        if (r > maxRadius) maxRadius = r;
      }

      // 2. Smooth focal plane rack-focus transition
      sim.focalSign += (sim.targetFocalSign - sim.focalSign) * Math.min(1, dt * 6.5);

      // 3. Camera orbit physics
      if (!sim.dragging && !sim.inspectOpen) {
        if (sim.lockedIndex !== null) {
          // Spring toward the locked focused card
          const dy = normalizeAngleDelta(sim.targetRotY, sim.rotY);
          const dx = sim.targetRotX - sim.rotX;
          sim.rotY += dy * Math.min(1, dt * 6.2);
          sim.rotX += dx * Math.min(1, dt * 6.2);
          sim.velRotY *= 0.82;
          sim.velRotX *= 0.82;
        } else {
          // Apply inertial coast from drag
          sim.rotY += sim.velRotY * dt;
          sim.rotX += sim.velRotX * dt;
          const friction = Math.pow(0.05, dt);
          sim.velRotY *= friction;
          sim.velRotX *= friction;

          // Gentle ambient rotation when playing
          if (sim.isPlaying) {
            const hoverSlowdown = sim.hoveredIndex !== null ? 0.25 : 1;
            const baseSpin =
              sim.formation === "sphere"
                ? 0.22
                : sim.formation === "barrel"
                  ? 0.28
                  : 0.32;
            sim.rotY += baseSpin * hoverSlowdown * dt;

            // Subtle breathing tilt on sphere; settle pitch gently on barrel/helix
            const desiredPitch =
              sim.formation === "sphere"
                ? Math.sin(sim.time * 0.42) * 0.22 - 0.06
                : sim.formation === "barrel"
                  ? -0.05
                  : -0.08;
            if (Math.abs(sim.velRotX) < 0.08) {
              sim.rotX += (desiredPitch - sim.rotX) * Math.min(1, dt * 1.15);
            }
          }
          sim.rotX = clamp(sim.rotX, -1.08, 1.08);
        }
      }

      // 4. Project all cards & compute optical Depth-of-Field blur/luminance
      const cosY = Math.cos(sim.rotY);
      const sinY = Math.sin(sim.rotY);
      const cosX = Math.cos(sim.rotX);
      const sinX = Math.sin(sim.rotX);

      const dofCfg = APERTURE_CONFIG[sim.aperture];
      // Focal plane depth along camera Z axis
      const zSpan = sim.formation === "sphere" ? 182 : 246;
      const focalZ = zSpan * 0.84 * sim.focalSign;

      for (let i = 0; i < sim.pos.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const p = sim.pos[i];

        // Rotate around Y (yaw)
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;

        // Rotate around X (pitch)
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        // Perspective projection (cards stay billboarded upright facing viewer)
        const scale = CAMERA_DIST / (CAMERA_DIST - z2);
        const screenX = x1 * scale;
        const screenY = y2 * scale - 22; // Centered cleanly above bottom switcher

        // Distance from optical focal plane (normalized 0 = razor sharp, 1 = max bokeh)
        const rawDist = Math.abs(z2 - focalZ) / (zSpan * 1.85);
        const isHovered = sim.hoveredIndex === i;
        const isLocked = sim.lockedIndex === i;

        // Slightly sharpen hovered/locked card so interaction feels responsive
        const effectiveDist = isLocked
          ? rawDist * 0.25
          : isHovered
            ? Math.max(0, rawDist - 0.14)
            : rawDist;

        const coc = clamp(
          (effectiveDist - dofCfg.sharpBand) / (1 - dofCfg.sharpBand),
          0,
          1,
        );

        const blurPx = Math.pow(coc, 1.32) * dofCfg.maxBlur;
        const brightness = 1 - Math.pow(coc, 1.12) * dofCfg.dimAmount;
        const opacity = clamp(1 - Math.pow(coc, 1.85) * 0.36, 0.56, 1);
        const hoverScale = isLocked ? 1.06 : isHovered ? 1.035 : 1;

        el.style.transform = `translate3d(calc(-50% + ${screenX.toFixed(2)}px), calc(-50% + ${screenY.toFixed(2)}px), 0) scale(${(scale * hoverScale).toFixed(4)})`;
        el.style.zIndex = String(Math.round(z2 + 500));
        el.style.opacity = opacity.toFixed(3);
        el.style.filter =
          blurPx < 0.12
            ? `brightness(${brightness.toFixed(3)})`
            : `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer drag handlers on the 3D stage
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (inspectIndex !== null) return;
      // Ignore drags starting on bottom HUD controls
      if ((e.target as HTMLElement).closest("[data-dof-hud='true']")) return;

      const sim = simRef.current;
      sim.dragging = true;
      sim.captured = false;
      sim.dragStartX = e.clientX;
      sim.dragStartY = e.clientY;
      sim.lastPointerX = e.clientX;
      sim.lastPointerY = e.clientY;
      sim.dragDistance = 0;
      sim.velRotY = 0;
      sim.velRotX = 0;
    },
    [inspectIndex],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const sim = simRef.current;
      if (!sim.dragging) return;

      const dx = e.clientX - sim.lastPointerX;
      const dy = e.clientY - sim.lastPointerY;
      sim.lastPointerX = e.clientX;
      sim.lastPointerY = e.clientY;
      sim.dragDistance += Math.hypot(dx, dy);

      if (sim.dragDistance > 5) {
        if (!sim.captured) {
          sim.captured = true;
          setIsDraggingUI(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (sim.lockedIndex !== null) {
          sim.lockedIndex = null;
          setFocusedIndex(null);
        }
      }

      const sensitivity = 0.0056;
      sim.rotY += dx * sensitivity;
      sim.rotX = clamp(sim.rotX - dy * sensitivity, -1.08, 1.08);
      sim.velRotY = dx * sensitivity * 24;
      sim.velRotX = -dy * sensitivity * 24;
    },
    [],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const sim = simRef.current;
      if (!sim.dragging) return;
      sim.dragging = false;
      const wasCaptured = sim.captured;
      sim.captured = false;
      setIsDraggingUI(false);
      if (wasCaptured && e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      // Clicking empty dark stage clears locked focus
      if (
        sim.dragDistance < 6 &&
        !(e.target as HTMLElement).closest("[data-dof-card='true']")
      ) {
        if (sim.lockedIndex !== null) {
          sim.lockedIndex = null;
          setFocusedIndex(null);
        }
      }
    },
    [],
  );

  const handleCardClick = useCallback(
    (index: number) => {
      const sim = simRef.current;
      if (sim.dragDistance >= 6) return;

      // Clicking the already-focused front card opens in-frame inspection view
      if (sim.lockedIndex === index) {
        setInspectIndex(index);
        return;
      }

      // Otherwise rack-focus and smoothly swing this card to the front focal plane
      if (focusPlane !== "near") {
        setFocusPlane("near");
      }
      const pt = sim.targetPos[index];
      if (!pt) return;
      const { rotX, rotY } = anglesToFocusPoint(pt, sim.formation);
      sim.lockedIndex = index;
      sim.targetRotX = rotX;
      sim.targetRotY = sim.rotY + normalizeAngleDelta(rotY, sim.rotY);
      setFocusedIndex(index);
    },
    [focusPlane],
  );

  const handleFormationChange = useCallback((next: GalleryFormation) => {
    setFormation(next);
  }, []);

  const cycleAperture = useCallback(() => {
    setAperture((prev) =>
      prev === "f1.4" ? "f2.8" : prev === "f2.8" ? "f8" : "f1.4",
    );
  }, []);

  const toggleFocusPlane = useCallback(() => {
    const sim = simRef.current;
    sim.lockedIndex = null;
    setFocusedIndex(null);
    setFocusPlane((prev) => (prev === "near" ? "far" : "near"));
  }, []);

  const focusedItem = focusedIndex !== null ? items[focusedIndex] : null;
  const inspectedItem = inspectIndex !== null ? items[inspectIndex] : null;

  const stepInspect = useCallback(
    (delta: number) => {
      setInspectIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`motion-gallery-depth-of-field-stage relative h-[560px] w-full overflow-hidden rounded-xl border border-white/10 text-white select-none ${
        isDraggingUI ? "cursor-grabbing" : "cursor-grab"
      }`}
      aria-label="3D Depth of Field Gallery"
    >
      {/* 3D Billboard Card Stage */}
      <div className="pointer-events-none absolute inset-0">
        {items.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            data-dof-card="true"
            data-focused={focusedIndex === idx ? "true" : "false"}
            onMouseEnter={() => {
              simRef.current.hoveredIndex = idx;
            }}
            onMouseLeave={() => {
              if (simRef.current.hoveredIndex === idx) {
                simRef.current.hoveredIndex = null;
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick(idx);
            }}
            className="motion-gallery-depth-of-field-card pointer-events-auto cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{ width: CARD_W, height: CARD_H }}
            aria-label={`${item.title} — ${item.subtitle}`}
          >
            <div className="motion-gallery-depth-of-field-card-inner relative h-full w-full overflow-hidden rounded-[8px] bg-[#101116] shadow-[0_18px_38px_rgba(0,0,0,0.68)]">
              <img
                src={item.src}
                alt={item.title}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
          </button>
        ))}
      </div>

      {/* Subtle caption pill when a specific card is rack-focused */}
      <AnimatePresence>
        {focusedItem && inspectIndex === null && (
          <motion.div
            data-dof-hud="true"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[68px] left-1/2 z-[1200] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/12 bg-[#0e0f14]/85 px-3.5 py-1.5 text-[11px] backdrop-blur-md"
          >
            <span className="font-mono text-white/45">{focusedItem.code}</span>
            <span className="font-medium tracking-wide text-white/92">
              {focusedItem.title}
            </span>
            <span className="hidden text-white/40 sm:inline">·</span>
            <button
              type="button"
              onClick={() => setInspectIndex(focusedIndex)}
              className="cursor-pointer font-mono text-[10px] tracking-wider text-white/75 uppercase transition-colors hover:text-white"
            >
              Inspect
            </button>
            <button
              type="button"
              onClick={() => {
                simRef.current.lockedIndex = null;
                setFocusedIndex(null);
              }}
              className="cursor-pointer text-white/45 transition-colors hover:text-white"
              aria-label="Release focus"
            >
              <X className="size-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Bottom Center Mode Switcher: SPHERE | BARREL | HELIX */}
      <div
        data-dof-hud="true"
        role="tablist"
        aria-label="Gallery 3D formation"
        className="absolute bottom-5 left-1/2 z-[1200] flex -translate-x-1/2 items-center gap-0.5 rounded-[8px] border border-white/12 bg-[#0d0d12]/88 p-[3px] shadow-[0_10px_30px_rgba(0,0,0,0.72)] backdrop-blur-md"
      >
        {FORMATIONS.map((f) => {
          const active = formation === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleFormationChange(f.key)}
              className={`relative cursor-pointer rounded-[5px] px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.09em] transition-colors ${
                active ? "text-[#09090d]" : "text-white/55 hover:text-white/90"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="motion-gallery-depth-of-field-mode-pill"
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-[5px] bg-white shadow-xs"
                />
              )}
              <span className="relative z-10">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Discreet optical camera controls in bottom-right */}
      <div
        data-dof-hud="true"
        className="absolute right-4 bottom-5 z-[1200] flex items-center gap-1 rounded-[8px] border border-white/10 bg-[#0d0d12]/72 p-[3px] font-mono text-[10px] tracking-wider text-white/55 opacity-70 backdrop-blur-md transition-opacity hover:opacity-100"
      >
        <button
          type="button"
          onClick={toggleFocusPlane}
          title="Toggle focal plane (Front vs Back rack focus)"
          className="cursor-pointer rounded-[5px] px-2 py-1 uppercase transition-colors hover:bg-white/10 hover:text-white"
        >
          {focusPlane === "near" ? "FOCUS: NEAR" : "FOCUS: FAR"}
        </button>
        <span className="h-3 w-px bg-white/10" />
        <button
          type="button"
          onClick={cycleAperture}
          title="Cycle lens aperture depth of field"
          className="cursor-pointer rounded-[5px] px-2 py-1 transition-colors hover:bg-white/10 hover:text-white"
        >
          {APERTURE_CONFIG[aperture].label}
        </button>
        <span className="h-3 w-px bg-white/10" />
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          title={isPlaying ? "Pause auto orbit" : "Resume auto orbit"}
          aria-label={isPlaying ? "Pause auto orbit" : "Resume auto orbit"}
          className="flex cursor-pointer items-center justify-center rounded-[5px] p-1 transition-colors hover:bg-white/10 hover:text-white"
        >
          {isPlaying ? <Pause className="size-3" /> : <Play className="size-3" />}
        </button>
      </div>

      {/* In-frame inspection overlay (absolute inside 560px box, never fixed) */}
      <AnimatePresence>
        {inspectedItem && (
          <motion.div
            data-dof-hud="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setInspectIndex(null)}
            className="absolute inset-0 z-[1300] flex items-center justify-center bg-[#07070b]/86 p-6 backdrop-blur-lg"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[640px] flex-col items-center gap-6 rounded-2xl border border-white/12 bg-[#0e0f15]/95 p-6 shadow-2xl sm:flex-row"
            >
              <div className="h-[340px] w-[248px] shrink-0 overflow-hidden rounded-xl border border-white/12 bg-[#09090d] shadow-2xl">
                <img
                  src={inspectedItem.src}
                  alt={inspectedItem.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-2 text-left">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-white/45 uppercase">
                    <span>ARCHIVE {inspectedItem.code}</span>
                    <span>/</span>
                    <span>{APERTURE_CONFIG[aperture].label} · 85MM</span>
                  </div>
                  <h3 className="mt-2 text-xl font-medium tracking-tight text-white">
                    {inspectedItem.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">
                    {inspectedItem.subtitle}
                  </p>
                  <div className="mt-5 inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/75">
                    {inspectedItem.material}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepInspect(-1)}
                      aria-label="Previous item"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-white/75 transition-colors hover:bg-white/12 hover:text-white"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepInspect(1)}
                      aria-label="Next item"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-white/75 transition-colors hover:bg-white/12 hover:text-white"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectIndex(null)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/12 bg-white px-3 py-1.5 font-mono text-[11px] font-medium tracking-wider text-[#09090d] uppercase transition-opacity hover:opacity-90"
                  >
                    <X className="size-3.5" />
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MotionGalleryDepthOfFieldDemo() {
  return <DepthOfFieldGallery />;
}
