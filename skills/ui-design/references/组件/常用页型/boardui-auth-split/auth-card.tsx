// 来源：https://www.boardui.com/zh-hans/components/auth-card (MIT)
// 保留原作 AuthCard 结构、signin/signup/verify 三态与 stacked/inline/grid 社交登录布局

import type { ClipboardEvent, FormEvent, KeyboardEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { RiEyeLine, RiEyeOffLine, RiMailCheckLine } from "@remixicon/react";
import { Checkbox } from "@/ui/checkbox";
import { cn } from "@/lib/utils";
import { SOCIAL_PROVIDERS, type SocialProvider } from "./social-providers";

export { AuthMediaCarousel, type AuthMediaSlide } from "./auth-media-carousel";

export type AuthLayout = "stacked" | "inline" | "grid";
export type AuthMode = "signin" | "signup" | "verify";

export interface AuthCardProps {
  mode?: AuthMode;
  email?: string;
  codeLength?: number;
  onComplete?: (code: string) => void;
  onResend?: () => void;
  layout?: AuthLayout;
  providers?: SocialProvider[];
  title?: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  logo?: ReactNode;
  centered?: boolean;
  confirmPassword?: boolean;
  footnote?: ReactNode;
  onSubmit?: (data: FormData) => void;
  onProvider?: (provider: SocialProvider) => void;
  onSwitchMode?: () => void;
  onForgotPassword?: () => void;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

const COPY = {
  signin: {
    title: "Welcome back",
    description: "Sign in to pick up where you left off.",
    cta: "Sign in",
    switchLead: "New here?",
    switchAction: "Create an account",
  },
  signup: {
    title: "Create your account",
    description: "Start building with BoardUI in a couple of minutes.",
    cta: "Create account",
    switchLead: "Already have an account?",
    switchAction: "Sign in",
  },
  verify: {
    title: "Check your inbox",
    description: "Enter the code we sent to finish signing in.",
    cta: "Verify and continue",
    switchLead: "Code not arriving?",
    switchAction: "Send a new one",
  },
} as const;

function GoogleColorGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function SocialButton({
  brand,
  iconOnly,
  fullWidth,
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
}: {
  brand: SocialProvider;
  iconOnly?: boolean;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  "aria-label"?: string;
}) {
  const provider = SOCIAL_PROVIDERS[brand];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-border bg-background text-sm font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/70 active:scale-[0.99]",
        iconOnly ? "w-9 px-0" : "px-3.5",
        fullWidth && "w-full",
        className,
      )}
    >
      {brand === "google" ? (
        <GoogleColorGlyph className="size-4 shrink-0" />
      ) : (
        <svg
          viewBox={provider.viewBox}
          fill="currentColor"
          className="size-4 shrink-0"
          aria-hidden="true"
        >
          <path d={provider.path} />
        </svg>
      )}
      {!iconOnly ? <span>{children}</span> : null}
    </button>
  );
}

function BoardInput({
  name,
  type = "text",
  label,
  placeholder,
  autoComplete,
  hint,
  isRequired,
  defaultValue,
}: {
  name: string;
  type?: "text" | "email" | "password";
  label: string;
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
  isRequired?: boolean;
  defaultValue?: string;
}) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (shown ? "text" : "password") : type;

  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px] font-medium text-foreground/85">
        {label}
        {isRequired ? <span className="ml-0.5 text-muted-foreground">*</span> : null}
      </span>
      <div className="relative">
        <input
          name={name}
          type={resolvedType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={isRequired}
          defaultValue={defaultValue}
          className={cn(
            "h-9 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground shadow-2xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-foreground/40 focus:ring-3 focus:ring-ring/25",
            isPassword && "pr-9",
          )}
        />
        {isPassword ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown((prev) => !prev)}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
          >
            {shown ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
          </button>
        ) : null}
      </div>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function BoardInputOtp({
  value,
  onChange,
  onComplete,
  length = 6,
  groupEvery,
  "aria-label": ariaLabel,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  groupEvery?: number;
  "aria-label"?: string;
  className?: string;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateAt = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const nextArr = [...digits];
      nextArr[idx] = "";
      onChange(nextArr.join(""));
      return;
    }
    const nextArr = [...digits];
    let cursor = idx;
    for (const ch of clean) {
      if (cursor >= length) break;
      nextArr[cursor] = ch;
      cursor += 1;
    }
    const nextVal = nextArr.join("");
    onChange(nextVal);
    if (cursor < length) {
      refs.current[cursor]?.focus();
    } else {
      refs.current[length - 1]?.focus();
    }
    if (nextVal.length === length) {
      onComplete?.(nextVal);
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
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

  const handlePaste = (idx: number, e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    updateAt(idx, pasted);
  };

  return (
    <div role="group" aria-label={ariaLabel} className={cn("flex items-center gap-1.5", className)}>
      {digits.map((digit, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          {groupEvery && idx > 0 && idx % groupEvery === 0 ? (
            <span className="px-0.5 text-sm text-muted-foreground" aria-hidden="true">
              –
            </span>
          ) : null}
          <input
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={length}
            value={digit}
            aria-label={`Digit ${idx + 1}`}
            onChange={(e) => updateAt(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={(e) => handlePaste(idx, e)}
            className="size-10 rounded-xl border border-border bg-background text-center font-mono text-base font-semibold text-foreground shadow-2xs outline-none transition-[border-color,box-shadow] focus:border-foreground/50 focus:ring-3 focus:ring-ring/25"
          />
        </div>
      ))}
    </div>
  );
}

export function AuthCard({
  mode = "signin",
  email,
  codeLength = 6,
  onComplete,
  onResend,
  layout = "stacked",
  providers = ["google", "apple", "github"],
  title,
  description,
  media,
  logo,
  centered = false,
  confirmPassword = false,
  footnote,
  onSubmit,
  onProvider,
  onSwitchMode,
  onForgotPassword,
  headingLevel = 2,
  className,
}: AuthCardProps) {
  const TitleHeading = `h${headingLevel}` as const;
  const [remember, setRemember] = useState(true);
  const [code, setCode] = useState("");
  const copy = COPY[mode];
  const signup = mode === "signup";
  const verify = mode === "verify";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (verify) {
      data.set("code", code);
    }
    onSubmit?.(data);
  };

  const social = (
    <div
      className={cn(
        layout === "stacked" && "flex flex-col gap-2",
        layout === "inline" && "flex flex-wrap justify-center gap-2",
        layout === "grid" && "grid grid-flow-col auto-cols-fr gap-2.5",
      )}
    >
      {providers.map((provider) => (
        <SocialButton
          key={provider}
          brand={provider}
          iconOnly={layout !== "stacked"}
          fullWidth={layout === "stacked"}
          className={layout === "grid" ? "w-full" : undefined}
          aria-label={layout !== "stacked" ? `Continue with ${SOCIAL_PROVIDERS[provider].label}` : undefined}
          onClick={() => onProvider?.(provider)}
        >
          {`Continue with ${SOCIAL_PROVIDERS[provider].label}`}
        </SocialButton>
      ))}
    </div>
  );

  const centerContent = centered;
  const mark =
    logo ??
    (verify ? <RiMailCheckLine className="size-8 text-foreground" aria-hidden="true" /> : null);

  const body = (
    <>
      {mark ? (
        <div className={cn("mb-3 flex", centerContent ? "justify-center" : "justify-start")}>
          {mark}
        </div>
      ) : null}

      <div className={cn("flex flex-col gap-0.5", centerContent && "text-center")}>
        <TitleHeading className="text-xl font-semibold tracking-tight text-foreground">
          {title ?? copy.title}
        </TitleHeading>
        <p className="text-[13px] leading-snug text-muted-foreground">
          {description ??
            (verify && email ? (
              <>
                Enter the code we sent to{" "}
                <span className="font-medium text-foreground">{email}</span> to finish signing in.
              </>
            ) : (
              copy.description
            ))}
        </p>
      </div>

      <form onSubmit={submit} className="mt-3.5 flex flex-col gap-2.5">
        {verify ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-muted-foreground">Verification code</span>
            <BoardInputOtp
              value={code}
              onChange={setCode}
              onComplete={onComplete}
              length={codeLength}
              groupEvery={codeLength % 2 === 0 ? codeLength / 2 : undefined}
              aria-label="Verification code"
              className={centerContent ? "justify-center" : "justify-start"}
            />
          </div>
        ) : null}

        {signup && !confirmPassword ? (
          <BoardInput name="name" label="Full name" placeholder="Ada Lovelace" isRequired />
        ) : null}

        {verify ? null : (
          <BoardInput
            name="email"
            type="email"
            label="Email"
            placeholder="you@company.com"
            autoComplete="email"
            defaultValue={email}
            hint={signup ? "We use this to contact you, and never share it." : undefined}
            isRequired
          />
        )}

        {verify ? null : signup && confirmPassword ? (
          <>
            <BoardInput
              name="password"
              type="password"
              label="Password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              isRequired
            />
            <BoardInput
              name="confirmPassword"
              type="password"
              label="Confirm password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              isRequired
            />
          </>
        ) : (
          <BoardInput
            name="password"
            type="password"
            label="Password"
            placeholder={signup ? "At least 8 characters" : "Enter your password"}
            autoComplete={signup ? "new-password" : "current-password"}
            isRequired
          />
        )}

        {signup || verify ? null : (
          <div className="flex items-center justify-between pt-0.5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground select-none">
              <Checkbox
                checked={remember}
                onCheckedChange={(checked) => setRemember(checked === true)}
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={onForgotPassword}
              className="cursor-pointer text-[13px] font-medium text-foreground underline-offset-4 hover:underline"
            >
              Forgot password?
            </button>
          </div>
        )}

        <button
          type="submit"
          className="mt-0.5 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-opacity hover:opacity-92 active:scale-[0.99]"
        >
          {copy.cta}
        </button>

        {signup && !footnote ? (
          <p className="text-xs text-muted-foreground">
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </p>
        ) : null}
      </form>

      {!verify && providers.length > 0 ? (
        <>
          <div className="my-3 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          {social}
        </>
      ) : null}

      {verify ? (
        <p className="mt-4 text-center text-[13px] text-muted-foreground">
          {copy.switchLead}{" "}
          <button
            type="button"
            onClick={onResend}
            className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
          >
            {copy.switchAction}
          </button>
        </p>
      ) : (
        <p className="mt-3.5 text-center text-[13px] text-muted-foreground">
          {copy.switchLead}{" "}
          <button
            type="button"
            onClick={onSwitchMode}
            className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
          >
            {copy.switchAction}
          </button>
        </p>
      )}
    </>
  );

  const card = media ? (
    <div
      className={cn(
        "grid w-full max-w-[880px] overflow-hidden rounded-3xl border border-border bg-card shadow-xs md:grid-cols-2",
        className,
      )}
    >
      <div className="flex flex-col justify-center p-5 sm:p-6">{body}</div>
      <div className="relative hidden min-h-[380px] bg-muted/40 md:block">{media}</div>
    </div>
  ) : (
    <div
      className={cn(
        "flex w-full max-w-[400px] flex-col rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6",
        className,
      )}
    >
      {body}
    </div>
  );

  if (!footnote) return card;

  return (
    <div className="flex w-full flex-col items-center gap-2">
      {card}
      <p className="max-w-[520px] text-center text-xs text-muted-foreground">{footnote}</p>
    </div>
  );
}
