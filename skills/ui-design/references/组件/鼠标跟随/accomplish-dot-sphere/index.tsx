// 自建仿制：参考 https://www.accomplish.ai/，不是原作代码
// 实现说明：以 Canvas 2D 构建 3,300 颗斐波那契 3D 球面点阵与薄荷绿经纬线球，仅在容器内监听 pointermove 驱动圆形点阵排斥场（dotRepel）与 3D 视差倾斜，并还原官网 Hero 的浅米白画布、滚词标题与薄荷绿 Early Access 表单。

import { useEffect, useState, type FormEvent } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AccomplishDotSphere } from "./dot-sphere";

const VARIANTS = [
  { key: "hero", label: "官网 Hero 构图" },
  { key: "sphere", label: "纯 3D 点阵球" },
  { key: "strong", label: "强排斥力场" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const ROTATING_WORDS = ["model", "cloud", "agent", "stack"] as const;

export default function AccomplishDotSphereDemo() {
  const [variant, setVariant] = useState<Variant>("hero");
  const [wordIndex, setWordIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // 还原原站标题中的垂直滚词切换（尊重 prefers-reduced-motion）
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  const repelRadius = variant === "strong" ? 135 : 96;
  const repelStrength = variant === "strong" ? 58 : 38;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          setSubmitted(false);
        }}
      />

      <div
        className="relative h-[380px] w-full max-w-[600px] overflow-hidden rounded-2xl border border-[#e6eae3] bg-[#fafaf6] text-[#111315] shadow-sm select-none"
        aria-label="Accomplish 3D 点阵球光标排斥画布"
      >
        {/* 3D 斐波那契点阵球 + 薄荷绿经纬线 */}
        <AccomplishDotSphere
          dotCount={3300}
          repelRadius={repelRadius}
          repelStrength={repelStrength}
          showMeridians
        />

        {/* 顶部极简导航呼应原站氛围 */}
        {variant === "hero" && (
          <div className="pointer-events-none relative z-10 flex items-center justify-between px-6 pt-5">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-[#111315]">
              <span
                aria-hidden="true"
                className="inline-flex size-4 items-center justify-center rounded-full border border-[#111315]/20 text-[10px]"
              >
                ✦
              </span>
              <span>Accomplish</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-medium text-[#4b524d]">
              <span>Boundary-Bench</span>
              <span>Blog</span>
            </div>
          </div>
        )}

        {/* 前景 Hero 内容 */}
        {variant === "hero" ? (
          <div className="relative z-10 flex h-[calc(100%-44px)] flex-col justify-center px-6 pb-6">
            <h2 className="flex flex-wrap items-baseline gap-x-1.5 text-[30px] leading-[1.12] font-medium tracking-[-0.03em] text-[#111315] sm:text-[34px]">
              <span>Any</span>
              <span className="relative inline-flex h-[1.14em] overflow-hidden align-bottom">
                <span
                  className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateY(-${wordIndex * 100}%)` }}
                >
                  {ROTATING_WORDS.map((word) => (
                    <span key={word} className="inline-block h-[1.14em] leading-[1.14em]">
                      {word}.
                    </span>
                  ))}
                </span>
              </span>
              <span>One environment.</span>
            </h2>

            {submitted ? (
              <div className="mt-5 flex items-center gap-2.5">
                <span className="inline-flex items-center rounded-md border border-[#96e3b3] bg-[#e9fbf0]/90 px-3 py-1.5 text-xs font-medium text-[#124529]">
                  You&apos;re on the early access list ({email})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmail("");
                  }}
                  className="cursor-pointer rounded-md border border-[#d6ddd6] bg-white/80 px-2.5 py-1.5 text-xs text-[#4b524d] transition-colors hover:border-[#9eb0a2] hover:text-[#111315]"
                >
                  重置
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-5 flex max-w-[360px] items-center gap-2"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your company email"
                  aria-label="Your company email"
                  className="h-9 min-w-0 flex-1 rounded-md border border-[#cfd8cf] bg-[#f4f8f3]/80 px-3 text-xs text-[#111315] backdrop-blur-[2px] outline-none placeholder:text-[#667068] focus:border-[#6fd39b] focus:ring-2 focus:ring-[#9eeeb8]/40"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 cursor-pointer rounded-md bg-[#a6f0be] px-3.5 text-xs font-medium text-[#0e1a12] transition-colors hover:bg-[#91e8ae] active:scale-[0.98]"
                >
                  Get Early Access
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between text-[11px] font-medium tracking-wide text-[#5a645d]">
              <span>FIBONACCI SPHERE · 3,300 PTS</span>
              <span>{variant === "strong" ? "REPEL R=135px" : "REPEL R=96px"}</span>
            </div>
            <p className="self-end rounded-full border border-[#dce4dc] bg-[#fafaf6]/85 px-3 py-1 text-[11px] text-[#4b554e] backdrop-blur-xs">
              移动光标穿过球面，体验点阵排斥与经纬线视差
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
