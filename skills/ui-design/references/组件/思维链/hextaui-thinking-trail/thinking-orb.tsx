import { cn } from "@/lib/utils";

interface ThinkingOrbProps {
  active: boolean;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * 仿制 HextaUI ThinkingOrb：
 * - active=true 时为蓝白流体旋转球体（多层柔和渐变叠加模拟着色器流动）
 * - active=false 或 reducedMotion=true 时收敛为静止的柔和蓝白球面渐变
 */
export function ThinkingOrb({
  active,
  reducedMotion = false,
  className,
}: ThinkingOrbProps) {
  const animate = active && !reducedMotion;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block size-[18px] shrink-0 overflow-hidden rounded-full transition-shadow duration-500",
        active
          ? "shadow-[0_0_8px_rgba(37,99,235,0.35)]"
          : "shadow-[inset_0_1px_2px_rgba(255,255,255,0.6)]",
        className,
      )}
      style={{
        background:
          "radial-gradient(circle at 32% 24%, #e0eeff 0%, #7cb0ff 42%, #2563eb 88%, #1d4ed8 100%)",
      }}
    >
      {active && (
        <>
          <span
            className={cn(
              "pointer-events-none absolute -inset-[35%] rounded-full opacity-95",
              animate && "hextaui-thinking-trail-orb-layer-a",
            )}
            style={{
              background:
                "conic-gradient(from 15deg at 52% 48%, #1d4ed8 0deg, #eff6ff 70deg, #3b82f6 145deg, #1e40af 225deg, #bfdbfe 295deg, #1d4ed8 360deg)",
              filter: "blur(2.5px)",
            }}
          />
          <span
            className={cn(
              "pointer-events-none absolute -inset-[25%] rounded-full opacity-80 mix-blend-screen",
              animate && "hextaui-thinking-trail-orb-layer-b",
            )}
            style={{
              background:
                "radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95) 0%, rgba(147,197,253,0.45) 36%, transparent 66%)",
              filter: "blur(1.2px)",
            }}
          />
          <span
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              boxShadow:
                "inset 0 -3px 5px rgba(29, 78, 216, 0.55), inset 0 1.5px 2px rgba(255, 255, 255, 0.65)",
            }}
          />
        </>
      )}
    </span>
  );
}
