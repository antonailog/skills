// 来源：https://design.helpmarq.com/components/not-found-postmark （MIT，nikolas-sapa/ns-ui）
// 移植说明：去掉修改 document.title 副作用；将 min-h-screen 改为迷你框内 h-full；CSS 变量与 keyframes 加 nsui-not-found-postmark 前缀隔离；顶部增加路由切换与重放按钮方便反复体验逐跳邮戳与盖章动效。

import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./postmark.css";

export interface DeadLetterHop {
  label: string;
  detail?: string;
}

export interface DeadLetterLink {
  label: string;
  href?: string;
}

export interface DeadLetterProps {
  path?: string;
  hops?: DeadLetterHop[];
  recentPages?: DeadLetterLink[];
  homeHref?: string;
  onSearch?: (query: string) => void;
  onNavigate?: (label: string) => void;
  className?: string;
}

const DEFAULT_HOPS: DeadLetterHop[] = [
  { label: "Edge", detail: "edge-04" },
  { label: "Origin", detail: "origin-gw" },
  { label: "Router", detail: "svc-router" },
];

const DEFAULT_RECENT: DeadLetterLink[] = [
  { label: "Dashboard" },
  { label: "Settings" },
  { label: "Docs" },
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

function scatter(label: string, index: number): number {
  return (Math.abs(hash(label + index)) % 13) - 6;
}

export function DeadLetter({
  path: pathProp,
  hops = DEFAULT_HOPS,
  recentPages = DEFAULT_RECENT,
  homeHref = "/",
  onSearch,
  onNavigate,
  className = "",
}: DeadLetterProps) {
  const uid = useId();
  const grainId = `nsui-postmark-grain-${uid.replace(/:/g, "")}`;
  const [reduced, setReduced] = useState(false);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const path = pathProp ?? "/unknown";

  const slideDur = 150;
  const hopStagger = 250;
  const hopDelayBase = 40;
  const hopDur = 150;
  const lastHopDelay = hopDelayBase + (hops.length - 1) * hopStagger;
  const finalDelay = lastHopDelay + hopDur + 20;
  const finalDur = 140;
  const peelDelay = finalDelay;
  const peelDur = 160;

  const envelopeStyle: CSSProperties | undefined = reduced
    ? undefined
    : {
        opacity: 0,
        animation: `nsui-not-found-postmark-slide ${slideDur}ms cubic-bezier(.16,1,.3,1) both, nsui-not-found-postmark-shake 160ms linear ${finalDelay}ms both`,
      };

  const hopStyle = (i: number): CSSProperties =>
    (reduced
      ? {
          transformBox: "fill-box",
          transformOrigin: "center",
          "--nsui-postmark-rot": `${scatter(hops[i]?.label ?? "", i)}deg`,
        }
      : {
          opacity: 0,
          transformBox: "fill-box",
          transformOrigin: "center",
          "--nsui-postmark-rot": `${scatter(hops[i]?.label ?? "", i)}deg`,
          animation: `nsui-not-found-postmark-stamp ${hopDur}ms cubic-bezier(.16,1,.3,1) ${hopDelayBase + i * hopStagger}ms both`,
        }) as unknown as CSSProperties;

  const finalStyle: CSSProperties = (reduced
    ? {
        transformBox: "fill-box",
        transformOrigin: "center",
        "--nsui-postmark-rot": "-8deg",
      }
    : {
        opacity: 0,
        transformBox: "fill-box",
        transformOrigin: "center",
        "--nsui-postmark-rot": "-8deg",
        animation: `nsui-not-found-postmark-final ${finalDur}ms cubic-bezier(.16,1,.3,1) ${finalDelay}ms both`,
      }) as unknown as CSSProperties;

  const peelStyle: CSSProperties | undefined = reduced
    ? undefined
    : {
        opacity: 0,
        animation: `nsui-not-found-postmark-peel ${peelDur}ms cubic-bezier(.16,1,.3,1) ${peelDelay}ms both`,
      };

  const hopSummary = useMemo(
    () => hops.map((h) => h.label).join(" → "),
    [hops],
  );

  return (
    <div
      className={[
        "nsui-not-found-postmark-root flex min-h-full flex-col items-center justify-center bg-background px-6 py-7 md:px-10",
        className,
      ].join(" ")}
    >
      {/* shared grain filter — geometric-only turbulence, no baked color */}
      <svg width={0} height={0} aria-hidden style={{ position: "absolute" }}>
        <defs>
          <filter id={grainId} x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves={2}
              seed={3}
              result="ns-dl-noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="ns-dl-noise"
              scale={1.6}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="w-full max-w-2xl">
        <span className="font-mono text-xs tracking-[0.3em] text-(--nsui-postmark-muted)">
          UNDELIVERABLE MAIL
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          404 — page not found
        </h1>
        <p className="mt-2 max-w-[60ch] font-mono text-xs leading-relaxed text-(--nsui-postmark-muted)">
          Route attempted:{" "}
          <span className="break-all text-foreground">{path}</span> — failed at
          every hop ({hopSummary}) with no such address.
        </p>

        {/* theatrical envelope — pure decoration, zero focusable elements */}
        <div
          aria-hidden="true"
          className="mt-5 rounded-md border border-border bg-background p-5 md:p-6"
          style={envelopeStyle}
        >
          <div className="border-b border-border pb-3.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-(--nsui-postmark-muted)">
              To
            </span>
            <div className="mt-1 break-all font-mono text-sm text-foreground md:text-base">
              {path}
            </div>
          </div>

          <div className="relative mt-5 flex items-end gap-2 sm:gap-4">
            {hops.map((hop, i) => (
              <Fragment key={`${hop.label}-${i}`}>
                {i > 0 && (
                  <span
                    className="mb-4 hidden h-0 flex-1 border-t border-dashed border-border sm:block"
                    aria-hidden
                  />
                )}
                <div className="flex flex-col items-center gap-1">
                  <svg
                    width={40}
                    height={40}
                    viewBox="0 0 40 40"
                    style={hopStyle(i)}
                    className="overflow-visible"
                  >
                    <g filter={`url(#${grainId})`}>
                      <circle
                        cx={20}
                        cy={20}
                        r={16.5}
                        fill="none"
                        stroke="var(--foreground)"
                        strokeWidth={1.3}
                      />
                      <circle
                        cx={20}
                        cy={20}
                        r={11}
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth={1}
                      />
                      <path
                        d="M4,15 Q11,10 18,15 T32,15"
                        fill="none"
                        stroke="var(--nsui-postmark-muted)"
                        strokeWidth={1}
                        strokeLinecap="round"
                      />
                      <path
                        d="M4,25 Q11,20 18,25 T32,25"
                        fill="none"
                        stroke="var(--nsui-postmark-muted)"
                        strokeWidth={1}
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                  <span className="whitespace-nowrap font-mono text-[9px] uppercase tracking-wide text-(--nsui-postmark-muted)">
                    {hop.label}
                  </span>
                  {hop.detail && (
                    <span className="whitespace-nowrap font-mono text-[8px] text-[color-mix(in_srgb,var(--nsui-postmark-muted)_70%,transparent)]">
                      {hop.detail}
                    </span>
                  )}
                </div>
              </Fragment>
            ))}

            <svg
              width={128}
              height={44}
              viewBox="0 0 128 44"
              className="pointer-events-none absolute -top-7 right-0 overflow-visible"
              style={finalStyle}
            >
              <g filter={`url(#${grainId})`}>
                <rect
                  x={2}
                  y={2}
                  width={124}
                  height={40}
                  rx={4}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={2}
                />
                <rect
                  x={6}
                  y={6}
                  width={116}
                  height={32}
                  rx={3}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1}
                />
                <text
                  x={64}
                  y={19}
                  textAnchor="middle"
                  className="font-mono"
                  fontWeight={700}
                  fontSize={9.5}
                  letterSpacing={0.5}
                  fill="var(--foreground)"
                >
                  NO SUCH
                </text>
                <text
                  x={64}
                  y={31}
                  textAnchor="middle"
                  className="font-mono"
                  fontWeight={700}
                  fontSize={9.5}
                  letterSpacing={0.5}
                  fill="var(--foreground)"
                >
                  ADDRESS
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* forwarding-address label — the real 404 page, first in tab order */}
        <nav
          aria-label="Recovery"
          className="mt-5 rounded-md border border-border bg-background p-5"
          style={peelStyle}
        >
          <span className="font-mono text-[10px] uppercase tracking-widest text-(--nsui-postmark-muted)">
            Forwarding address
          </span>

          <form
            role="search"
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = query.trim();
              onSearch?.(trimmed);
              setFeedback(
                trimmed
                  ? `Forwarded search: "${trimmed}"`
                  : "Enter a keyword to search.",
              );
            }}
          >
            <label htmlFor={`${uid}-search`} className="sr-only">
              Search
            </label>
            <input
              id={`${uid}-search`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-9 flex-1 rounded-sm border border-border bg-background px-3 font-mono text-sm text-foreground placeholder:text-(--nsui-postmark-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-postmark-accent)"
            />
            <button
              type="submit"
              className="h-9 cursor-pointer rounded-sm border border-border px-3 font-mono text-xs text-foreground transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-postmark-accent)"
            >
              Search
            </button>
          </form>

          <ul className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <a
                href={homeHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.("Home");
                  setFeedback("Navigated to Home (/)");
                }}
                className="rounded-sm px-1 py-0.5 font-mono text-xs text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-postmark-accent)"
              >
                Home
              </a>
            </li>
            {recentPages.map((page) => (
              <li key={page.label}>
                <a
                  href={page.href || "#"}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate?.(page.label);
                    setFeedback(`Navigated to ${page.label}`);
                  }}
                  className="rounded-sm px-1 py-0.5 font-mono text-xs text-(--nsui-postmark-muted) underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nsui-postmark-accent)"
                >
                  {page.label}
                </a>
              </li>
            ))}
          </ul>

          {feedback && (
            <p
              role="status"
              className="mt-3 font-mono text-[11px] text-(--nsui-postmark-muted)"
            >
              {feedback}
            </p>
          )}
        </nav>
      </div>
    </div>
  );
}

const ROUTES = [
  { key: "default", label: "3 跳默认路线", path: "/workspace/archive/q4-report" },
  { key: "deep", label: "4 跳跨区路由", path: "/api/v2/eu-west/billing/receipt-409" },
] as const;

type RouteKey = (typeof ROUTES)[number]["key"];

export default function NsuiNotFoundPostmarkDemo() {
  const [route, setRoute] = useState<RouteKey>("default");
  const [replayKey, setReplayKey] = useState(0);

  const active = ROUTES.find((r) => r.key === route) ?? ROUTES[0];
  const hops: DeadLetterHop[] =
    route === "deep"
      ? [
          { label: "Edge", detail: "fra-02" },
          { label: "Mesh", detail: "envoy-gw" },
          { label: "Origin", detail: "eu-west-1" },
          { label: "Router", detail: "svc-billing" },
        ]
      : DEFAULT_HOPS;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={ROUTES.map(({ key, label }) => ({ key, label }))}
          value={route}
          onChange={(k) => {
            setRoute(k);
            setReplayKey((n) => n + 1);
          }}
        />
        <button
          type="button"
          onClick={() => setReplayKey((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          重放邮戳动画
        </button>
      </div>
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="h-full w-full overflow-y-auto">
          <DeadLetter
            key={`${route}-${replayKey}`}
            path={active.path}
            hops={hops}
          />
        </div>
      </div>
    </div>
  );
}
