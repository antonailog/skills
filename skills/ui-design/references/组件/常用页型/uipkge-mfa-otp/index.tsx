// 来源：https://uipkge.dev/blocks/auth-mfa (MIT)
// 移植说明：本地提供 Card 与 6 格 PinInput（支持输入/粘贴/退格/方向键，满位自动提交），success 语义色用 emerald，min-h-svh 适配 1500x560 迷你应用框并附快捷状态演示。

import * as React from "react";
import { RotateCw, ShieldCheck } from "lucide-react";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("grid auto-rows-min items-start gap-1.5 px-6", className)}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("leading-none font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-6", className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6", className)}
      {...props}
    />
  );
}

function PinInput({
  value,
  onChange,
  disabled,
  length = 6,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  length?: number;
}) {
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const applyDigits = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    const nextArr = [...digits];
    if (!clean) {
      nextArr[idx] = "";
      onChange(nextArr.join(""));
      return;
    }
    let cursor = idx;
    for (const ch of clean) {
      if (cursor >= length) break;
      nextArr[cursor] = ch;
      cursor += 1;
    }
    onChange(nextArr.join(""));
    if (cursor < length) {
      refs.current[cursor]?.focus();
    } else {
      refs.current[length - 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      e.preventDefault();
      refs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (idx: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    applyDigits(idx, pasted);
  };

  return (
    <div role="group" aria-label="6-digit verification code" className="inline-flex items-center gap-2">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={length}
          value={digit}
          disabled={disabled}
          aria-label={`Code digit ${idx + 1}`}
          onChange={(e) => applyDigits(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          className={cn(
            "border-input bg-background text-foreground size-11 rounded-md border text-center font-mono text-base font-semibold shadow-xs transition-[border-color,box-shadow] outline-none",
            "focus:border-ring focus:ring-[3px] focus:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
      ))}
    </div>
  );
}

interface AuthMfaProps {
  title?: string;
  description?: string;
  demoCode?: string;
  externalTrigger?: { id: number; action: "reset" | "success" | "error" | "resend" } | null;
  onVerify?: (code: string) => void;
  onResend?: () => void;
  onContinue?: () => void;
  onRecovery?: () => void;
}

function AuthMfa({
  title = "Two-step verification",
  description = "Enter the 6-digit code from your authenticator app.",
  demoCode = "123456",
  externalTrigger,
  onVerify,
  onResend,
  onContinue,
  onRecovery,
}: AuthMfaProps) {
  const [code, setCode] = React.useState("");
  const [verifying, setVerifying] = React.useState(false);
  const [verified, setVerified] = React.useState(false);
  const [error, setError] = React.useState("");
  const [resendIn, setResendIn] = React.useState(0);
  const cooldownRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (cooldownRef.current !== null) {
        window.clearInterval(cooldownRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!externalTrigger) return;
    if (externalTrigger.action === "reset") {
      setVerified(false);
      setVerifying(false);
      setError("");
      setCode("");
    } else if (externalTrigger.action === "success") {
      setVerified(false);
      setError("");
      setCode(demoCode);
    } else if (externalTrigger.action === "error") {
      setVerified(false);
      setError("");
      setCode("000000");
    } else if (externalTrigger.action === "resend") {
      setVerified(false);
      startResendCooldown();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTrigger]);

  React.useEffect(() => {
    if (code.length === 6) {
      setError("");
      setVerifying(true);
      onVerify?.(code);
      const timer = window.setTimeout(() => {
        setVerifying(false);
        if (code === demoCode) {
          setVerified(true);
        } else {
          setError(`Invalid code. Try ${demoCode} for the demo.`);
          setCode("");
        }
      }, 700);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  function startResendCooldown() {
    if (cooldownRef.current !== null) {
      window.clearInterval(cooldownRef.current);
    }
    setResendIn(30);
    onResend?.();
    cooldownRef.current = window.setInterval(() => {
      setResendIn((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current !== null) {
            window.clearInterval(cooldownRef.current);
            cooldownRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  return (
    <div data-slot="auth-mfa" className="bg-background flex h-full items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        {!verified ? (
          <>
            <CardHeader className="text-center">
              <div className="bg-primary/10 text-primary mx-auto mb-2 flex size-12 items-center justify-center rounded-full">
                <ShieldCheck className="size-6" />
              </div>
              <CardTitle className="text-2xl">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <PinInput value={code} onChange={setCode} disabled={verifying} />
              </div>
              {verifying ? (
                <p className="text-muted-foreground text-center text-sm">Verifying…</p>
              ) : null}
              {error ? <p className="text-destructive text-center text-sm">{error}</p> : null}
              <div className="text-center">
                {resendIn === 0 ? (
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-1 text-xs underline-offset-4 hover:underline"
                    onClick={startResendCooldown}
                  >
                    <RotateCw className="size-3" />
                    Resend code
                  </button>
                ) : (
                  <p className="text-muted-foreground text-xs">Resend available in {resendIn}s</p>
                )}
              </div>
            </CardContent>
            <CardFooter className="justify-center">
              <p className="text-muted-foreground text-xs">
                Lost your device?{" "}
                <button
                  type="button"
                  onClick={onRecovery}
                  className="text-foreground cursor-pointer underline-offset-4 hover:underline"
                >
                  Use a recovery code
                </button>
              </p>
            </CardFooter>
          </>
        ) : (
          <CardContent className="space-y-4 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">Verified</h3>
              <p className="text-muted-foreground text-sm">
                You&apos;re all set. Continuing to your dashboard…
              </p>
            </div>
            <Button
              className="w-full"
              onClick={() => {
                onContinue?.();
                setVerified(false);
                setCode("");
                setError("");
              }}
            >
              Continue
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

const DEMO_MODES = [
  { key: "interactive", label: "初始输入（正确码 123456）" },
  { key: "success", label: "演示验证通过" },
  { key: "error", label: "演示错误重试" },
  { key: "resend", label: "演示重发倒计时" },
] as const;

type DemoModeKey = (typeof DEMO_MODES)[number]["key"];

export default function UipkgeMfaOtpDemo() {
  const [activeTab, setActiveTab] = React.useState<DemoModeKey>("interactive");
  const [trigger, setTrigger] = React.useState<{
    id: number;
    action: "reset" | "success" | "error" | "resend";
  } | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const handleTab = (next: DemoModeKey) => {
    setActiveTab(next);
    setNotice(null);
    setTrigger({
      id: Date.now(),
      action: next === "interactive" ? "reset" : next,
    });
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={DEMO_MODES} value={activeTab} onChange={handleTab} />

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {notice ? (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="ml-1 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </div>
        ) : null}

        <AuthMfa
          externalTrigger={trigger}
          onContinue={() => setNotice("验证完成，已重置卡片以便再次试用")}
          onRecovery={() => setNotice("已切换到 16 位备用恢复码验证入口")}
        />
      </div>
    </div>
  );
}
