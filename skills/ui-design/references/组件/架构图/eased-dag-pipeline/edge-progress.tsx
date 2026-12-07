import { animate, motion, useMotionValue, type MotionValue } from "motion/react";
import { useEffect } from "react";
import {
  ease,
  edgeProgressTarget,
  useSafeReducedMotion,
  type StepStatus,
} from "./flow-core";

export type EdgeProgressOptions = {
  duration?: number;
  delay?: number;
  reduced?: boolean;
};

export function useEdgeProgress(
  status: StepStatus,
  { duration = 0.5, delay = 0, reduced: reducedProp }: EdgeProgressOptions = {},
): MotionValue<number> {
  const reducedRead = useSafeReducedMotion();
  const reduced = reducedProp ?? reducedRead;
  const target = edgeProgressTarget(status);
  const progress = useMotionValue(status === "complete" ? 1 : 0);

  useEffect(() => {
    if (progress.get() === target) return;
    if (reduced) {
      progress.jump(target);
      return;
    }
    const rewinding = target < progress.get();
    const controls = animate(progress, target, {
      duration: rewinding ? duration * 0.6 : duration,
      delay: rewinding ? 0 : delay,
      ease: rewinding ? ease.exit : ease.inOut,
    });
    return () => controls.stop();
  }, [target, reduced, duration, delay, progress]);

  return progress;
}

export type FlowEdgePathProps = EdgeProgressOptions & {
  d: string;
  status: StepStatus;
  strokeColor?: string;
  trackColor?: string;
  strokeWidth?: number;
  dimmed?: boolean;
};

export function FlowEdgePath({
  d,
  status,
  strokeColor = "var(--eased-text-secondary)",
  trackColor = "var(--eased-line)",
  strokeWidth = 1.75,
  dimmed = false,
  ...options
}: FlowEdgePathProps) {
  const progress = useEdgeProgress(status, options);
  return (
    <g
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-status={status}
      style={{ opacity: dimmed ? 0.22 : 1, transition: "opacity 160ms ease" }}
    >
      <path
        d={d}
        stroke={trackColor}
        strokeWidth={strokeWidth}
        strokeDasharray={status === "skipped" ? "3 4" : undefined}
      />
      <motion.path
        d={d}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        style={{
          pathLength: progress,
          opacity: status === "skipped" ? 0 : 1,
        }}
      />
    </g>
  );
}
