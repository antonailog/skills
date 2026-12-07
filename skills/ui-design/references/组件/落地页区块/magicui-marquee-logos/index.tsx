// 来源：https://magicui.design/docs/components/marquee （https://magicui.design/r/marquee.json & https://magicui.design/r/marquee-logos.json），许可证 MIT（magicuidesign/magicui）
// 移植：将 marquee / marquee-vertical 关键帧加 id 前缀抽离到 style.css；将原示例的 cdn.simpleicons.org 外链图片替换为本地内联单色 currentColor SVG 图标（自适配明暗主题）；按布局类 560px 迷你落地页框展示，并通过 VariantTabs 切换单行悬停暂停、双行反向错动与纵向滚动三种原生形态。

import { useState, type SVGProps } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Marquee } from "./marquee";
import "./style.css";

type LogoItem = {
  name: string;
  Icon: React.ComponentType<SVGProps<SVGSVGElement>>;
};

function MicrosoftLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11.4 2H2v9.4h9.4V2zm10.6 0h-9.4v9.4H22V2zM11.4 12.6H2V22h9.4v-9.4zm10.6 0h-9.4V22H22v-9.4z" />
    </svg>
  );
}

function AppleLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

function GoogleLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
    </svg>
  );
}

function FacebookLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function LinkedInLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function TwitterLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

const LOGOS: LogoItem[] = [
  { name: "Microsoft", Icon: MicrosoftLogo },
  { name: "Apple", Icon: AppleLogo },
  { name: "Google", Icon: GoogleLogo },
  { name: "Facebook", Icon: FacebookLogo },
  { name: "LinkedIn", Icon: LinkedInLogo },
  { name: "Twitter", Icon: TwitterLogo },
];

function LogoBadge({
  name,
  Icon,
  showLabel = false,
}: LogoItem & { showLabel?: boolean }) {
  if (showLabel) {
    return (
      <div
        title={name}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-xl border border-border/70 bg-card/80 px-5 py-3 text-foreground/80 transition-colors hover:border-border hover:text-foreground"
        )}
      >
        <Icon className="size-6 shrink-0" />
        <span className="text-sm font-medium tracking-tight">{name}</span>
      </div>
    );
  }
  return (
    <div
      title={name}
      aria-label={name}
      className={cn(
        "flex size-12 cursor-pointer items-center justify-center text-foreground/85 transition-opacity hover:opacity-100"
      )}
    >
      <Icon className="size-10" />
    </div>
  );
}

const VARIANTS = [
  { key: "single", label: "单行默认（悬停暂停）" },
  { key: "dual", label: "双行反向错动" },
  { key: "vertical", label: "纵向滚动" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function MagicUiMarqueeLogosDemo() {
  const [variant, setVariant] = useState<Variant>("single");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative flex h-[560px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-background">
        {/* Minimal landing page top header hint */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-border/60 px-6 text-xs text-muted-foreground">
          <span className="font-semibold tracking-tight text-foreground">
            Acme Cloud
          </span>
          <div className="flex items-center gap-5">
            <span>Product</span>
            <span>Customers</span>
            <span>Pricing</span>
          </div>
        </header>

        {/* Main logo cloud section */}
        <section className="flex flex-1 flex-col items-center justify-center px-6 py-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Trusted by teams at
          </p>
          <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight text-foreground">
            Powering engineering workflows worldwide
          </h2>

          {variant === "single" && (
            <div className="relative flex w-full max-w-5xl flex-col items-center justify-center overflow-hidden rounded-lg border bg-background py-14 shadow-sm">
              <Marquee pauseOnHover className="[--duration:22s] [--gap:3.5rem]">
                {LOGOS.map((logo) => (
                  <LogoBadge key={logo.name} {...logo} />
                ))}
              </Marquee>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-background" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-background" />
            </div>
          )}

          {variant === "dual" && (
            <div className="relative flex w-full max-w-5xl flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border bg-background py-10 shadow-sm">
              <Marquee pauseOnHover className="[--duration:24s] [--gap:1.5rem]">
                {LOGOS.map((logo) => (
                  <LogoBadge key={logo.name} {...logo} showLabel />
                ))}
              </Marquee>
              <Marquee
                reverse
                pauseOnHover
                className="[--duration:24s] [--gap:1.5rem]"
              >
                {[...LOGOS].reverse().map((logo) => (
                  <LogoBadge key={logo.name} {...logo} showLabel />
                ))}
              </Marquee>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-background" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-background" />
            </div>
          )}

          {variant === "vertical" && (
            <div className="relative flex h-[310px] w-full max-w-3xl flex-row items-center justify-center gap-6 overflow-hidden rounded-lg border bg-background px-6 shadow-sm">
              <Marquee
                vertical
                pauseOnHover
                className="h-full [--duration:18s] [--gap:1rem]"
              >
                {LOGOS.map((logo) => (
                  <LogoBadge key={logo.name} {...logo} showLabel />
                ))}
              </Marquee>
              <Marquee
                vertical
                reverse
                pauseOnHover
                className="h-full [--duration:18s] [--gap:1rem]"
              >
                {[...LOGOS].reverse().map((logo) => (
                  <LogoBadge key={logo.name} {...logo} showLabel />
                ))}
              </Marquee>
              <Marquee
                vertical
                pauseOnHover
                className="hidden h-full [--duration:20s] [--gap:1rem] md:flex"
              >
                {LOGOS.slice(2).concat(LOGOS.slice(0, 2)).map((logo) => (
                  <LogoBadge key={logo.name} {...logo} showLabel />
                ))}
              </Marquee>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-background" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background" />
            </div>
          )}

          <p className="mt-5 text-xs text-muted-foreground">
            鼠标悬停在轨道上可随时暂停滚动
          </p>
        </section>
      </div>
    </div>
  );
}
