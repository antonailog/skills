// 来源：https://smoothui.dev/r/siri-orb.json、ai-core.json（educlopez/smoothui，MIT）——文档演示里当头像用的 SiriOrb
// 移植：只留演示用到的部分。音量 amplitude（useAmplitudeValue / useTransform）去掉，按 0 音量算出静态的模糊和缩放；
// ai-core 的状态参数只搬 streaming、done 两档；内联 <style> 挪进 smoothui-ai-message.css 并加前缀。尺寸档位、颜色、计算公式照原作
import type { CSSProperties } from "react"
import { motion, type MotionStyle, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

type OrbState = "streaming" | "done"

// ai-core.tsx AI_STATE_MOTION 里这两档用到的字段
const STATE_MOTION: Record<OrbState, { glow: number; hueRotate: number; saturation: number; scale: number; speed: number }> = {
  done: { glow: 0.7, hueRotate: 0, saturation: 1, scale: 1.1, speed: 0.8 },
  streaming: { glow: 0.45, hueRotate: -10, saturation: 1, scale: 1.02, speed: 1.4 },
}

const SIZE_THRESHOLD_SMALL = 50
const SIZE_THRESHOLD_TINY = 30
const SIZE_THRESHOLD_MEDIUM = 100
const GLOW_BLUR_RATIO = 0.28
const GLOW_MAX_OPACITY = 0.7
const RIM_RATIO = 0.06
const RIM_MIN = 1.5
const DRIFT_BASE_SECONDS = 12
const SPRING_DEFAULT = { bounce: 0.1, duration: 0.25, type: "spring" } as const

const COLORS = {
  bg: "oklch(92% 0.03 300)",
  c1: "oklch(68% 0.21 350)", // Pink
  c2: "oklch(70% 0.18 210)", // Blue
  c3: "oklch(66% 0.2 285)", // Violet
  c4: "oklch(72% 0.19 325)", // Magenta
}

export default function SiriOrb({
  size = "192px",
  className,
  animationDuration = 20,
  state = "done",
}: {
  size?: string
  className?: string
  animationDuration?: number
  state?: OrbState
}) {
  const shouldReduceMotion = useReducedMotion()
  const stateMotion = STATE_MOTION[state]
  const sizeValue = Number.parseInt(size.replace("px", ""), 10)
  const small = sizeValue < SIZE_THRESHOLD_SMALL

  const blurAmount = small ? Math.max(sizeValue * 0.008, 1) : Math.max(sizeValue * 0.015, 4)
  const contrastAmount = small ? Math.max(sizeValue * 0.004, 1.2) : Math.max(sizeValue * 0.008, 1.5)
  const dotSize = small ? Math.max(sizeValue * 0.004, 0.05) : Math.max(sizeValue * 0.008, 0.1)
  const shadowSpread = small ? Math.max(sizeValue * 0.004, 0.5) : Math.max(sizeValue * 0.008, 2)
  const maskRadius =
    sizeValue < SIZE_THRESHOLD_TINY ? "0%" : small ? "5%" : sizeValue < SIZE_THRESHOLD_MEDIUM ? "15%" : "25%"
  const finalContrast =
    sizeValue < SIZE_THRESHOLD_TINY ? 1.1 : small ? Math.max(contrastAmount * 1.2, 1.3) : contrastAmount

  const loopDuration = shouldReduceMotion ? animationDuration : animationDuration / stateMotion.speed
  const rim = Math.max(sizeValue * RIM_RATIO, RIM_MIN)
  const driftDuration = (DRIFT_BASE_SECONDS / (1 + stateMotion.speed)) * 2

  return (
    <motion.div
      animate={{ scale: 1, x: 0 }}
      className={cn("relative", className)}
      style={{ "--orb-size": size, height: size, width: size } as MotionStyle}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
    >
      <motion.div
        animate={{ opacity: stateMotion.glow * GLOW_MAX_OPACITY }}
        className="absolute rounded-full"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${COLORS.c2} 0%, transparent 64%)`,
          filter: `blur(calc(var(--orb-size) * ${GLOW_BLUR_RATIO}))`,
          inset: "-12%",
        }}
        transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
      />
      <motion.div
        className="smoothui-ai-message-orb"
        animate={{ scale: stateMotion.scale }}
        transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
        style={
          {
            "--animation-duration": `${loopDuration}s`,
            "--bg": COLORS.bg,
            "--blur-amount": `${blurAmount}px`,
            "--c1": COLORS.c1,
            "--c2": COLORS.c2,
            "--c3": COLORS.c3,
            "--c4": COLORS.c4,
            "--contrast-amount": finalContrast,
            "--dot-size": `${dotSize}px`,
            "--drift-duration": `${driftDuration}s`,
            "--mask-radius": maskRadius,
            "--rim": `${rim}px`,
            "--shadow-spread": `${shadowSpread}px`,
            filter: `saturate(${stateMotion.saturation}) hue-rotate(${stateMotion.hueRotate}deg)`,
            height: "100%",
            width: "100%",
          } as CSSProperties as MotionStyle
        }
      >
        <span aria-hidden="true" className="smoothui-ai-message-orb-layer smoothui-ai-message-orb-sheen" />
        <span aria-hidden="true" className="smoothui-ai-message-orb-layer smoothui-ai-message-orb-rim" />
      </motion.div>
    </motion.div>
  )
}
