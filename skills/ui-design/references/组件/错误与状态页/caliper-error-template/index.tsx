// 来源：https://caliperui.site/docs/components/error-template （MIT，Caliper UI）
// 移植说明：完整移植 ErrorTemplate 6 态整页系统与 Caliper UI 原语（BlockNav/FooterBlock/Button/CopyButton/Field/Input/Textarea）；@radix-ui/react-slot 改用统一包 radix-ui；全部 CSS 变量、样式与 keyframes 作用域化至 .caliper-error-template-root 防全局污染；顶部提供 6 态 VariantTabs 与离线恢复模拟开关。

import { useMemo, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ErrorTemplate, type ErrorKind } from "./error-template";
import "./caliper.css";

const KINDS: readonly { key: ErrorKind; label: string }[] = [
  { key: "404", label: "404 未找到" },
  { key: "403", label: "403 无权限" },
  { key: "500", label: "500 故障" },
  { key: "503", label: "503 维护" },
  { key: "offline", label: "Offline 离线" },
  { key: "expired", label: "Expired 过期" },
];

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Docs", href: "#docs" },
  { label: "Changelog", href: "#changelog" },
  { label: "Pricing", href: "#pricing" },
];

const SUGGESTIONS_404 = [
  {
    label: "Workspace overview",
    href: "#workspace",
    description: "Active projects, recent deployments and team metrics.",
  },
  {
    label: "Documentation",
    href: "#docs",
    description: "Guides, API references and migration notes.",
  },
  {
    label: "System status",
    href: "#status",
    description: "Live uptime and incident history across all regions.",
  },
];

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "#overview" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "Status", href: "#status" },
      { label: "Support", href: "#support" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Security", href: "#security" },
      { label: "Privacy", href: "#privacy" },
    ],
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function CaliperErrorTemplateDemo() {
  const [kind, setKind] = useState<ErrorKind>("404");
  const [simOnline, setSimOnline] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const maintenanceUntil = useMemo(
    () => new Date(Date.now() + 42 * 60_000).toISOString(),
    [],
  );

  const flash = (msg: string) => setToast(msg);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={KINDS}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setToast(null);
            if (k === "offline") setSimOnline(false);
            scrollerRef.current?.scrollTo({ top: 0 });
          }}
        />
        {kind === "offline" && (
          <button
            type="button"
            onClick={() => setSimOnline((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {simOnline ? (
              <>
                <WifiOff className="size-3.5" />
                模拟再次断网
              </>
            ) : (
              <>
                <Wifi className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                模拟联网恢复
              </>
            )}
          </button>
        )}
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          ref={scrollerRef}
          className="caliper-error-template-root h-full w-full overflow-y-auto"
        >
          <ErrorTemplate
            key={kind}
            kind={kind}
            brand="Halden"
            nav={NAV_LINKS}
            signIn={{
              label: "Sign in",
              onClick: () => flash("Opened Sign in dialog"),
            }}
            primary={{
              label: "Start free",
              onClick: () => flash("Started free trial flow"),
            }}
            actions={
              kind === "404" || kind === "403"
                ? {
                    primary: {
                      label: "Go home",
                      onClick: () => flash("Navigated to /"),
                    },
                    secondary: {
                      label: kind === "403" ? "Switch account" : "Go back",
                      onClick: () =>
                        flash(
                          kind === "403"
                            ? "Opened account switcher"
                            : "Navigated back",
                        ),
                    },
                  }
                : undefined
            }
            suggestions={kind === "404" ? SUGGESTIONS_404 : []}
            onSearch={(q) => flash(`Searched site for "${q}"`)}
            signedInAs="dana@forma.studio"
            onRequestAccess={async (note) => {
              await sleep(550);
              flash(
                note
                  ? `Access request sent with note: "${note}"`
                  : "Access request sent to workspace owner",
              );
            }}
            reference="err_9f4k2d71_eu"
            onRetry={async () => {
              await sleep(550);
              if (kind === "500") {
                throw new Error("Upstream still unavailable");
              }
              if (kind === "offline") {
                setSimOnline(true);
                flash("Connection restored");
                return;
              }
              flash("Maintenance still in progress — checked just now");
            }}
            statusHref="#status"
            until={maintenanceUntil}
            onResend={async () => {
              await sleep(500);
              flash("Fresh sign-in link sent to dana@forma.studio");
            }}
            isOnline={kind === "offline" ? simOnline : undefined}
            footer={{
              tagline:
                "Operational infrastructure for distributed engineering teams.",
              columns: FOOTER_COLUMNS,
              newsletter: {
                label: "Release notes",
                note: "Monthly changelog, zero marketing noise.",
                onSubmit: async () => {
                  await sleep(300);
                },
              },
              legal: "© 2026 Halden Ltd · Privacy · Terms",
              status: { label: "All systems normal", href: "#status" },
            }}
            onNavigate={(label, href) => flash(`Clicked "${label}" (${href})`)}
          />
        </div>

        {toast && (
          <div
            role="status"
            className="absolute right-4 bottom-4 z-30 flex items-center gap-2 rounded-full border border-border bg-card/95 px-3.5 py-1.5 text-xs text-foreground shadow-md backdrop-blur-xs"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
