// 来源：https://smoothui.dev/docs/blocks/pricing （https://smoothui.dev/r/pricing-2.json），许可证 MIT
// 移植：保留三栏卡片、月付/年付切换、PriceFlow 数字上下翻滚动画与 SmoothButton candy/outline 样式；
// 修正：原作 bg-primary 在 SmoothUI 中为浅色卡片面，映射到带前缀的 --smoothui-pricing-toggle-featured-bg 避免在 shadcn 主题下黑底黑字；
// 补齐原作全局 CSS 中的 slide-out/slide-in 关键帧（加 id 前缀），并修正 PriceFlow 在动画结束前就覆盖 prevValue 的时序。

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import SmoothButton from "./smooth-button";
import { ToggleGroupItem, ToggleGroupRoot } from "./toggle-group";

const CARD_ANIMATION_DELAY = 0.08;

interface PriceFlowProps {
  className?: string;
  value: number;
}

function PriceFlow({ value, className = "" }: PriceFlowProps) {
  const [prevValue, setPrevValue] = useState(value);
  const prevTensRef = useRef<HTMLSpanElement>(null);
  const nextTensRef = useRef<HTMLSpanElement>(null);
  const prevOnesRef = useRef<HTMLSpanElement>(null);
  const nextOnesRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (value === prevValue) {
      return;
    }

    const prevTens = prevTensRef.current;
    const nextTens = nextTensRef.current;
    const prevOnes = prevOnesRef.current;
    const nextOnes = nextOnesRef.current;

    const cleanups: (() => void)[] = [];
    const timers: number[] = [];

    if (
      prevTens &&
      nextTens &&
      Math.floor(value / 10) !== Math.floor(prevValue / 10)
    ) {
      const up = Math.floor(value / 10) > Math.floor(prevValue / 10);
      const outCls = up
        ? "smoothui-pricing-toggle-slide-out-up"
        : "smoothui-pricing-toggle-slide-out-down";
      const inCls = up
        ? "smoothui-pricing-toggle-slide-in-up"
        : "smoothui-pricing-toggle-slide-in-down";

      prevTens.classList.remove(
        "smoothui-pricing-toggle-slide-out-up",
        "smoothui-pricing-toggle-slide-out-down"
      );
      nextTens.classList.remove(
        "smoothui-pricing-toggle-slide-in-up",
        "smoothui-pricing-toggle-slide-in-down"
      );
      void prevTens.offsetWidth;
      prevTens.classList.add(outCls);
      nextTens.classList.add(inCls);

      const onEnd = () => {
        prevTens.classList.remove(outCls);
        nextTens.classList.remove(inCls);
      };
      prevTens.addEventListener("animationend", onEnd, { once: true });
      cleanups.push(() => prevTens.removeEventListener("animationend", onEnd));
    }

    if (prevOnes && nextOnes && value % 10 !== prevValue % 10) {
      const t = window.setTimeout(() => {
        const up = value % 10 > prevValue % 10;
        const outCls = up
          ? "smoothui-pricing-toggle-slide-out-up"
          : "smoothui-pricing-toggle-slide-out-down";
        const inCls = up
          ? "smoothui-pricing-toggle-slide-in-up"
          : "smoothui-pricing-toggle-slide-in-down";

        prevOnes.classList.remove(
          "smoothui-pricing-toggle-slide-out-up",
          "smoothui-pricing-toggle-slide-out-down"
        );
        nextOnes.classList.remove(
          "smoothui-pricing-toggle-slide-in-up",
          "smoothui-pricing-toggle-slide-in-down"
        );
        void prevOnes.offsetWidth;
        prevOnes.classList.add(outCls);
        nextOnes.classList.add(inCls);

        const onEnd = () => {
          prevOnes.classList.remove(outCls);
          nextOnes.classList.remove(inCls);
        };
        prevOnes.addEventListener("animationend", onEnd, { once: true });
        cleanups.push(() =>
          prevOnes.removeEventListener("animationend", onEnd)
        );
      }, 50);
      timers.push(t);
    }

    const settle = window.setTimeout(() => {
      setPrevValue(value);
    }, 360);
    timers.push(settle);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      cleanups.forEach((fn) => fn());
    };
  }, [value, prevValue]);

  const formatValue = (val: number) => val.toString().padStart(2, "0");
  const prevFormatted = formatValue(prevValue);
  const currentFormatted = formatValue(value);

  return (
    <span
      className={cn("relative inline-flex items-center tabular-nums", className)}
    >
      <span className="relative inline-block overflow-hidden">
        <span
          className="absolute inset-0 flex items-center justify-center"
          ref={prevTensRef}
          style={{ transform: "translateY(-100%)" }}
        >
          {prevFormatted[0]}
        </span>
        <span
          className="flex items-center justify-center"
          ref={nextTensRef}
          style={{ transform: "translateY(0%)" }}
        >
          {currentFormatted[0]}
        </span>
      </span>
      <span className="relative inline-block overflow-hidden">
        <span
          className="absolute inset-0 flex items-center justify-center"
          ref={prevOnesRef}
          style={{ transform: "translateY(-100%)" }}
        >
          {prevFormatted[1]}
        </span>
        <span
          className="flex items-center justify-center"
          ref={nextOnesRef}
          style={{ transform: "translateY(0%)" }}
        >
          {currentFormatted[1]}
        </span>
      </span>
    </span>
  );
}

const CheckIcon = () => (
  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-foreground">
    <svg
      aria-hidden="true"
      className="h-2 w-2 text-background"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path
        clipRule="evenodd"
        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
        fillRule="evenodd"
      />
    </svg>
  </div>
);

export function PricingModern() {
  const shouldReduceMotion = useReducedMotion();
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <section className="smoothui-pricing-toggle-root">
      <div className="relative bg-muted/40 py-7 md:py-9">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance font-bold text-2xl text-foreground md:text-4xl lg:tracking-tight">
              Choose your perfect plan
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-balance text-foreground/70 text-sm md:text-base">
              Modern pricing plans designed for teams of all sizes. Scale your
              business with confidence.
            </p>
            <div className="my-5 flex flex-col items-center gap-2">
              <ToggleGroupRoot
                aria-label="Billing period"
                className="mx-auto rounded-full border border-border bg-background p-1"
                onValueChange={(next) => {
                  if (next[0] === "annually") {
                    setIsAnnual(true);
                  } else if (next[0] === "monthly") {
                    setIsAnnual(false);
                  }
                }}
                type="single"
                value={[isAnnual ? "annually" : "monthly"]}
              >
                <ToggleGroupItem
                  className="w-24 rounded-full data-pressed:bg-(--smoothui-pricing-toggle-brand) data-pressed:text-white dark:data-pressed:bg-(--smoothui-pricing-toggle-brand)"
                  value="monthly"
                >
                  Monthly
                </ToggleGroupItem>
                <ToggleGroupItem
                  className="w-24 rounded-full data-pressed:bg-(--smoothui-pricing-toggle-brand) data-pressed:text-white dark:data-pressed:bg-(--smoothui-pricing-toggle-brand)"
                  value="annually"
                >
                  Annually
                </ToggleGroupItem>
              </ToggleGroupRoot>
              {selectedPlan ? (
                <p className="text-xs text-muted-foreground" role="status">
                  Selected{" "}
                  <span className="font-medium text-foreground">
                    {selectedPlan}
                  </span>{" "}
                  ({isAnnual ? "Annually" : "Monthly"})
                </p>
              ) : null}
            </div>
          </div>
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Basic Plan */}
              <motion.div
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-2xl border border-border bg-background p-6"
                data-animate-card
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <div className="card-content relative z-10 flex h-full flex-col">
                  <h3 className="mb-3 font-bold text-2xl text-foreground">
                    Basic
                  </h3>
                  <div className="mb-5">
                    <span className="font-semibold text-3xl text-foreground">
                      <PriceFlow value={isAnnual ? 10 : 15} />€
                    </span>
                    <span className="mx-2 text-foreground/70">•</span>
                    <span className="text-foreground/70 text-sm">
                      Perfect for startups
                    </span>
                  </div>
                  <SmoothButton
                    className="mb-5 w-full"
                    onClick={() => setSelectedPlan("Basic")}
                    variant="outline"
                  >
                    {selectedPlan === "Basic" ? "Selected" : "Get Started"}
                  </SmoothButton>
                  <p className="mb-5 flex-grow text-foreground/70 text-sm leading-relaxed">
                    Essential features for growing businesses. Get started with
                    everything you need to launch your project.
                  </p>
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground/70 text-xs uppercase tracking-wider">
                      What&apos;s included:
                    </h4>
                    <ul className="space-y-2.5">
                      {[
                        "1 Project",
                        "Email Support",
                        "Core Features",
                        "Basic Analytics",
                        "Standard Security",
                        "Community Access",
                      ].map((item) => (
                        <li
                          className="flex items-center gap-3 text-foreground text-sm"
                          key={item}
                        >
                          <CheckIcon />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>

              {/* Pro Plan (Featured) */}
              <motion.div
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-2xl border border-(--smoothui-pricing-toggle-featured-border) bg-(--smoothui-pricing-toggle-featured-bg) p-6 shadow-sm"
                data-animate-card
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        delay: CARD_ANIMATION_DELAY,
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
              >
                <div className="gradient-accent absolute top-0 right-0 h-4 w-32 rounded-bl-2xl bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400" />
                <div className="card-content relative z-10 flex h-full flex-col">
                  <h3 className="mb-3 flex items-center gap-2 font-bold text-2xl text-foreground">
                    Pro{" "}
                    <span className="rounded-full bg-(--smoothui-pricing-toggle-brand) px-2.5 py-0.5 font-bold text-white text-xs">
                      Most Popular
                    </span>
                  </h3>
                  <div className="mb-5">
                    <span className="font-semibold text-3xl text-foreground">
                      <PriceFlow value={isAnnual ? 25 : 35} />€
                    </span>
                    <span className="mx-2 text-foreground/70">•</span>
                    <span className="text-foreground/70 text-sm">
                      Best for teams
                    </span>
                  </div>
                  <SmoothButton
                    className="mb-5 w-full"
                    onClick={() => setSelectedPlan("Pro")}
                    variant="candy"
                  >
                    {selectedPlan === "Pro" ? "Selected" : "Get Started"}
                  </SmoothButton>
                  <p className="mb-5 flex-grow text-foreground/70 text-sm leading-relaxed">
                    Advanced features for professional teams. Everything you
                    need to scale your business with confidence.
                  </p>
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground/70 text-xs uppercase tracking-wider">
                      What&apos;s included:
                    </h4>
                    <ul className="space-y-2.5">
                      {[
                        "Unlimited Projects",
                        "Priority Support",
                        "Team Collaboration",
                        "Advanced Analytics",
                        "Custom Integrations",
                        "API Access",
                        "White-label Options",
                        "Priority Updates",
                      ].map((item) => (
                        <li
                          className="flex items-center gap-3 text-foreground text-sm"
                          key={item}
                        >
                          <CheckIcon />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>

              {/* Enterprise Plan */}
              <motion.div
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                className="group relative flex min-h-[500px] flex-col overflow-hidden rounded-2xl border border-border bg-background p-6"
                data-animate-card
                initial={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        delay: CARD_ANIMATION_DELAY * 2,
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
              >
                <div className="card-content relative z-10 flex h-full flex-col">
                  <h3 className="mb-3 font-bold text-2xl text-foreground">
                    Enterprise
                  </h3>
                  <div className="mb-5">
                    <span className="font-semibold text-3xl text-foreground">
                      Custom
                    </span>
                    <span className="mx-2 text-foreground/70">•</span>
                    <span className="text-foreground/70 text-sm">
                      Tailored solutions
                    </span>
                  </div>
                  <SmoothButton
                    className="mb-5 w-full"
                    onClick={() => setSelectedPlan("Enterprise")}
                    variant="outline"
                  >
                    {selectedPlan === "Enterprise"
                      ? "Sales Notified"
                      : "Contact Sales"}
                  </SmoothButton>
                  <p className="mb-5 flex-grow text-foreground/70 text-sm leading-relaxed">
                    Custom solutions for large organizations. Get dedicated
                    support and tailored features for your enterprise needs.
                  </p>
                  <div className="space-y-3">
                    <h4 className="font-medium text-foreground/70 text-xs uppercase tracking-wider">
                      What&apos;s included:
                    </h4>
                    <ul className="space-y-2.5">
                      {[
                        "Everything in Pro",
                        "Dedicated Manager",
                        "Custom Integrations",
                        "SLA & Support",
                        "On-premise Options",
                        "Advanced Security",
                        "Training & Onboarding",
                        "24/7 Phone Support",
                      ].map((item) => (
                        <li
                          className="flex items-center gap-3 text-foreground text-sm"
                          key={item}
                        >
                          <CheckIcon />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PricingModern;
