// https://eased.dev/components/otp-field | MIT (easedui/ui)
// 移植改动：按原作移植基于 @base-ui/react/otp-field + motion/react 的 OtpField、Field（含 AutoHeight 高度弹簧与错误文案交换）及完整邮箱验证 Demo 闭环；将 Eased 主题色/环变量映射至局部作用域 CSS 与 shadcn 变量，并补充尺寸/掩码/禁用变体页。
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Field } from "./field";
import { exitFast, reducedFade, swap, swapIn, swapOut, swapShown, useSafeReducedMotion } from "./motion";
import { OtpField, type OtpFieldSize } from "./otp-field";

const CODE = "314159";
const RESEND_AFTER = 30;

type Status = "idle" | "checking" | "wrong" | "verified";

const VARIANTS = [
  { key: "demo", label: "邮箱验证闭环" },
  { key: "variants", label: "尺寸·掩码·禁用" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

export default function EasedOtpFieldDemo() {
  const [demoVariant, setDemoVariant] = useState<DemoVariant>("demo");
  const reduced = useSafeReducedMotion();

  // Official demo state
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [wait, setWait] = useState(RESEND_AFTER);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Variant playground state
  const [size, setSize] = useState<OtpFieldSize>("md");
  const [grouped, setGrouped] = useState(true);
  const [mask, setMask] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [playgroundCode, setPlaygroundCode] = useState("482");

  useEffect(() => {
    if (wait <= 0 || status === "verified") return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait, status]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const verify = (value: string) => {
    if (value.length < CODE.length || status === "checking") return;
    setStatus("checking");
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setStatus(value === CODE ? "verified" : "wrong"),
      700,
    );
  };

  const reset = () => {
    clearTimeout(timer.current);
    setCode("");
    setStatus("idle");
    setWait(RESEND_AFTER);
  };

  const verified = status === "verified";

  return (
    <div className="eased-otp-field-scope mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={demoVariant}
        onChange={setDemoVariant}
      />

      {demoVariant === "demo" && (
        <div className="flex w-full flex-col items-center gap-3">
          {/* Eased DemoFrame */}
          <div className="w-full overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-medium text-foreground">
                Verify your email
              </span>
              <span className="text-xs text-muted-foreground">Step 2 of 3</span>
            </div>

            <div className="flex flex-col gap-5 p-4">
              <p className="text-sm leading-5 text-pretty text-muted-foreground">
                We sent a 6-digit code to{" "}
                <span className="font-medium text-foreground">
                  maya@northwind.com
                </span>
                . It expires in 10 minutes.
              </p>

              <Field
                label="Verification code"
                description={
                  verified
                    ? "Email verified."
                    : `For this demo, the code is ${CODE.slice(0, 3)} ${CODE.slice(3)}.`
                }
                error={
                  status === "wrong"
                    ? "That code doesn’t match. Check the latest email from us."
                    : undefined
                }
              >
                <OtpField
                  value={code}
                  onValueChange={(v) => {
                    setCode(v);
                    if (status === "wrong") setStatus("idle");
                  }}
                  onValueComplete={verify}
                  success={verified}
                  readOnly={verified || status === "checking"}
                />
              </Field>

              <p className="text-[13px] leading-[18px] text-pretty text-muted-foreground/80">
                Can’t find it? Check your spam folder, or resend below.
              </p>

              <div className="flex items-center justify-between gap-3 pt-1">
                {verified ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-ml-2.5"
                    onClick={reset}
                  >
                    Start over
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-ml-2.5"
                    disabled={wait > 0}
                    onClick={reset}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={wait > 0 ? "wait" : "ready"}
                        initial={reduced ? { opacity: 0 } : swapIn}
                        animate={reduced ? { opacity: 1 } : swapShown}
                        exit={
                          reduced
                            ? { opacity: 0, transition: reducedFade }
                            : { ...swapOut, transition: exitFast }
                        }
                        transition={reduced ? reducedFade : swap}
                        className="inline-block tabular-nums"
                      >
                        {wait > 0
                          ? `Resend in 0:${String(wait).padStart(2, "0")}`
                          : "Resend code"}
                      </motion.span>
                    </AnimatePresence>
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  disabled={
                    code.length < CODE.length ||
                    verified ||
                    status === "checking"
                  }
                  onClick={() => verify(code)}
                >
                  {status === "checking" && (
                    <LoaderCircle className="size-3.5 animate-spin" />
                  )}
                  {verified ? "Verified" : "Verify"}
                </Button>
              </div>
            </div>
          </div>

          {/* Quick test actions */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={status === "checking"}
              onClick={() => {
                setCode(CODE);
                verify(CODE);
              }}
            >
              填入正确 314159
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={status === "checking"}
              onClick={() => {
                setCode("000000");
                verify("000000");
              }}
            >
              填入错码 000000
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
            >
              重置
            </Button>
          </div>
        </div>
      )}

      {demoVariant === "variants" && (
        <div className="flex flex-col items-center gap-4">
          <OtpField
            length={6}
            groups={grouped ? [3, 3] : [6]}
            size={size}
            mask={mask}
            disabled={disabled}
            value={playgroundCode}
            onValueChange={setPlaygroundCode}
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSize((s) => (s === "md" ? "lg" : "md"))}
            >
              尺寸：{size}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setGrouped((g) => !g)}
            >
              分组：{grouped ? "3-3" : "连续 6 格"}
            </Button>
            <Button
              type="button"
              variant={mask ? "secondary" : "outline"}
              size="sm"
              onClick={() => setMask((m) => !m)}
            >
              掩码：{mask ? "开" : "关"}
            </Button>
            <Button
              type="button"
              variant={disabled ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDisabled((d) => !d)}
            >
              禁用：{disabled ? "开" : "关"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
