// 来源：https://www.boardui.com/zh-hans/components/auth-card (MIT)
// 移植说明：去掉 next/template-copy 依赖，内置 BoardUI 风格原语与 4 张离线 SVG 艺术画作驱动原作 3D 滚筒轮播，适配 1500x560 迷你应用框。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AuthCard, AuthMediaCarousel, type AuthLayout, type AuthMode, type AuthMediaSlide } from "./auth-card";
import type { SocialProvider } from "./social-providers";

function svgUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ARTWORK_SLIDES: AuthMediaSlide[] = [
  {
    alt: "Warm editorial sunrise composition",
    src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="48%" stop-color="#9d174d"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <radialGradient id="s1" cx="62%" cy="38%" r="42%">
          <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#fb7185" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="900" fill="url(#g1)"/>
      <circle cx="495" cy="340" r="270" fill="url(#s1)"/>
      <path d="M0 570 Q220 470 430 580 T800 545 L800 900 L0 900 Z" fill="#0f172a" fill-opacity="0.52"/>
      <path d="M0 670 Q260 595 520 700 T800 660 L800 900 L0 900 Z" fill="#090d16" fill-opacity="0.76"/>
    </svg>`),
  },
  {
    alt: "Botanical studio emerald composition",
    src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#022c22"/>
          <stop offset="55%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#34d399"/>
        </linearGradient>
      </defs>
      <rect width="800" height="900" fill="url(#g2)"/>
      <circle cx="240" cy="300" r="210" fill="#a7f3d0" fill-opacity="0.18"/>
      <circle cx="560" cy="490" r="260" fill="#064e3b" fill-opacity="0.45"/>
      <rect x="115" y="210" width="570" height="360" rx="32" fill="#ffffff" fill-opacity="0.09" stroke="#ffffff" stroke-opacity="0.22"/>
      <circle cx="225" cy="330" r="58" fill="#6ee7b7" fill-opacity="0.7"/>
      <rect x="315" y="298" width="265" height="22" rx="11" fill="#ffffff" fill-opacity="0.85"/>
      <rect x="315" y="338" width="185" height="16" rx="8" fill="#ffffff" fill-opacity="0.45"/>
      <rect x="165" y="438" width="470" height="82" rx="18" fill="#022c22" fill-opacity="0.35"/>
    </svg>`),
  },
  {
    alt: "Cobalt architectural depth composition",
    src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#09090b"/>
          <stop offset="50%" stop-color="#1d4ed8"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
      <rect width="800" height="900" fill="url(#g3)"/>
      <g stroke="#ffffff" stroke-opacity="0.14" fill="none">
        <circle cx="400" cy="430" r="140"/>
        <circle cx="400" cy="430" r="240"/>
        <circle cx="400" cy="430" r="340"/>
      </g>
      <rect x="210" y="270" width="380" height="320" rx="36" fill="#0f172a" fill-opacity="0.52" stroke="#93c5fd" stroke-opacity="0.35"/>
      <path d="M270 465 L355 375 L430 430 L530 330" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="530" cy="330" r="12" fill="#e0f2fe"/>
    </svg>`),
  },
  {
    alt: "Violet dusk gradient gallery",
    src: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900">
      <defs>
        <linearGradient id="g4" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="52%" stop-color="#5b21b6"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
      </defs>
      <rect width="800" height="900" fill="url(#g4)"/>
      <polygon points="400,150 660,590 140,590" fill="#ffffff" fill-opacity="0.1" stroke="#f5d0fe" stroke-opacity="0.3"/>
      <circle cx="400" cy="435" r="115" fill="#f472b6" fill-opacity="0.55"/>
    </svg>`),
  },
];

const MODE_VARIANTS = [
  { key: "signin", label: "登录（Sign in）" },
  { key: "signup", label: "注册（Sign up）" },
  { key: "verify", label: "邮箱验证码（Verify OTP）" },
] as const;

const LAYOUT_VARIANTS = [
  { key: "grid", label: "图标均分 Grid" },
  { key: "stacked", label: "全宽堆叠 Stacked" },
  { key: "inline", label: "紧凑横排 Inline" },
] as const;

function BrandMark() {
  return (
    <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
        <circle cx="17" cy="17" r="3.5" />
      </svg>
    </div>
  );
}

export default function BoardUiAuthSplitDemo() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [layout, setLayout] = useState<AuthLayout>("grid");
  const [email, setEmail] = useState("mertcan@boardui.com");
  const [status, setStatus] = useState<string | null>(null);

  const providers: SocialProvider[] =
    layout === "inline"
      ? ["google", "apple", "github", "x", "figma", "slack"]
      : ["google", "apple", "github"];

  const flash = (msg: string) => {
    setStatus(msg);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODE_VARIANTS} value={mode} onChange={(v) => { setMode(v); setStatus(null); }} />
        {mode !== "verify" ? (
          <VariantTabs items={LAYOUT_VARIANTS} value={layout} onChange={setLayout} />
        ) : null}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-muted/30">
        {status ? (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>{status}</span>
            <button
              type="button"
              onClick={() => setStatus(null)}
              className="ml-1 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </div>
        ) : null}

        <div className="h-full w-full overflow-y-auto p-3 sm:p-4">
          <div className="flex min-h-full w-full items-center justify-center">
            <AuthCard
              key={`${mode}-${layout}`}
              mode={mode}
              email={email}
              layout={layout}
              providers={providers}
              logo={mode === "verify" ? undefined : <BrandMark />}
              media={<AuthMediaCarousel slides={ARTWORK_SLIDES} interval={3200} />}
              footnote="By clicking continue, you agree to our Terms of Service and Privacy Policy."
              onSubmit={(data) => {
                if (mode === "verify") {
                  const code = String(data.get("code") || "");
                  flash(code.length === 6 ? `验证码 ${code} 校验通过` : "请输入完整的 6 位验证码");
                } else {
                  const submittedEmail = String(data.get("email") || email);
                  setEmail(submittedEmail);
                  setMode("verify");
                  flash(`已向 ${submittedEmail} 发送 6 位验证码`);
                }
              }}
              onComplete={(code) => flash(`已自动提交验证码 ${code}，验证通过`)}
              onResend={() => flash(`已重新发送验证码至 ${email}`)}
              onProvider={(provider) => flash(`触发 ${provider.toUpperCase()} OAuth 登录流程`)}
              onForgotPassword={() => flash("已发送密码重置链接到您的邮箱")}
              onSwitchMode={() => {
                setMode((prev) => (prev === "signin" ? "signup" : "signin"));
                setStatus(null);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
