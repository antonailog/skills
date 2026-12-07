import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { PaperAvatar } from "./paper-avatar";
import type { AgentConfig } from "./types";

interface ClusterSlot {
  x: number;
  y: number;
  rotate: number;
  z: number;
}

function getClusterSlots(count: number, scale: number): ClusterSlot[] {
  if (count <= 1) {
    return [{ x: 0, y: 0, rotate: -2, z: 2 }];
  }
  if (count === 2) {
    return [
      { x: -24 * scale, y: -4 * scale, rotate: -8, z: 2 },
      { x: 24 * scale, y: 6 * scale, rotate: 7, z: 3 },
    ];
  }
  if (count === 3) {
    // Matches screenshot 1 & live-1-initial: green top-left, star top-right, blue diamond bottom-center
    return [
      { x: -25 * scale, y: -18 * scale, rotate: -7, z: 2 },
      { x: 27 * scale, y: -15 * scale, rotate: 7, z: 1 },
      { x: 0, y: 21 * scale, rotate: -3, z: 3 },
    ];
  }
  return [
    { x: -27 * scale, y: -20 * scale, rotate: -8, z: 2 },
    { x: 27 * scale, y: -18 * scale, rotate: 8, z: 1 },
    { x: -21 * scale, y: 21 * scale, rotate: 5, z: 3 },
    { x: 22 * scale, y: 22 * scale, rotate: -6, z: 4 },
  ];
}

export interface AvatarClusterProps {
  agents: AgentConfig[];
  avatarSize?: number;
  /** Optional map to collect each rendered avatar wrapper element for flight measurement */
  itemRefs?: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  /** Hide specific agent ids while they are in flight */
  hiddenIds?: ReadonlySet<string>;
  className?: string;
}

export function AvatarCluster({
  agents,
  avatarSize = 62,
  itemRefs,
  hiddenIds,
  className,
}: AvatarClusterProps) {
  const reduced = useReducedMotion();
  const visible = agents.slice(0, 4);
  const scale = avatarSize / 62;
  const slots = getClusterSlots(visible.length, scale);
  const boxSize = Math.round(avatarSize * 2.05);

  return (
    <div
      className={cn("relative mx-auto flex items-center justify-center", className)}
      style={{ width: boxSize, height: boxSize * 0.92 }}
    >
      <AnimatePresence mode="popLayout">
        {visible.map((agent, i) => {
          const slot = slots[i] ?? { x: 0, y: 0, rotate: 0, z: 1 };
          const isHidden = hiddenIds?.has(agent.id) ?? false;
          return (
            <motion.div
              key={agent.id}
              ref={(el) => {
                if (itemRefs) itemRefs.current[agent.id] = el;
              }}
              initial={
                reduced
                  ? { opacity: 1, x: slot.x, y: slot.y, scale: 1, rotate: slot.rotate }
                  : { opacity: 0, x: slot.x * 0.4, y: slot.y + 12, scale: 0.5, rotate: slot.rotate * 1.4 }
              }
              animate={{
                opacity: isHidden ? 0 : 1,
                x: slot.x,
                y: slot.y,
                scale: isHidden ? 0.8 : 1,
                rotate: slot.rotate,
              }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.45, transition: { duration: 0.18 } }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 24 }
              }
              style={{ zIndex: slot.z }}
              className="absolute"
            >
              <PaperAvatar
                shape={agent.shape}
                paletteId={agent.paletteId}
                mood={agent.mood}
                size={avatarSize}
                tilt={0}
                seed={i + 1 + agent.id.length}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Compact overlapping mini cluster shown inside the top conversation badge */
export function MiniBadgeCluster({
  agents,
  arrivedIds,
}: {
  agents: AgentConfig[];
  arrivedIds?: ReadonlySet<string>;
}) {
  const visible = agents.slice(0, 3);
  const positions =
    visible.length === 1
      ? [{ x: 4, y: 4, z: 2 }]
      : visible.length === 2
        ? [
            { x: 0, y: 3, z: 2 },
            { x: 10, y: 5, z: 3 },
          ]
        : [
            { x: 0, y: 0, z: 2 },
            { x: 10, y: 1, z: 1 },
            { x: 5, y: 9, z: 3 },
          ];

  return (
    <span className="relative inline-block size-6 shrink-0" aria-hidden="true">
      {visible.map((agent, i) => {
        const pos = positions[i] ?? { x: 4, y: 4, z: 1 };
        const show = !arrivedIds || arrivedIds.has(agent.id);
        return (
          <span
            key={agent.id}
            style={{
              left: pos.x,
              top: pos.y,
              zIndex: pos.z,
              opacity: show ? 1 : 0.18,
              transform: show ? "scale(1)" : "scale(0.65)",
            }}
            className="absolute transition-[opacity,transform] duration-200"
          >
            <PaperAvatar
              shape={agent.shape}
              paletteId={agent.paletteId}
              mood={agent.mood}
              size={14}
              animate={false}
              seed={i + 3}
            />
          </span>
        );
      })}
    </span>
  );
}
