// 来源：https://beamline.io/components/qr-code | 许可证：MIT（dprvda/beamline）
// 移植说明：完整展示渐变圆点扫码态、中心品牌标高纠错态、数值变更中心波纹刷新、loading 骨架光泽态、expired 过期模糊一键刷新，以及 auto/light 底板切换。

import { useEffect, useRef, useState } from "react";
import { RefreshCw, Sparkles, Sun } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { QrCode } from "./qr-code";

const MODES = [
  { key: "default", label: "渐变圆点" },
  { key: "logo", label: "中心 Logo" },
  { key: "loading", label: "加载骨架" },
  { key: "expired", label: "过期刷新" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const SAMPLE_TOKENS = [
  {
    label: "分享文档链接",
    value: "https://beamline.io/share/doc_9f4a2c",
  },
  {
    label: "团队邀请令牌",
    value: "https://beamline.io/invite/ws-prism-2026",
  },
  {
    label: "设备配对码",
    value: "beamline://pair?token=7K9M-2P4X-Q8WN",
  },
];

const CenterMark = () => (
  <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950">
    <Sparkles className="size-4" />
  </span>
);

export default function BeamlineQrCodeDemo() {
  const [mode, setMode] = useState<ModeKey>("default");
  const [tone, setTone] = useState<"auto" | "light">("auto");
  const [tokenIndex, setTokenIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [expiredActive, setExpiredActive] = useState(true);
  const [loadingReplay, setLoadingReplay] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleModeChange = (next: ModeKey) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRefreshing(false);
    setMode(next);
    if (next === "expired") setExpiredActive(true);
    if (next === "loading") setLoadingReplay(true);
  };

  const cycleToken = () => {
    setTokenIndex((i) => (i + 1) % SAMPLE_TOKENS.length);
  };

  const handleRefreshExpired = () => {
    setExpiredActive(false);
    setRefreshing(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setTokenIndex((i) => (i + 1) % SAMPLE_TOKENS.length);
      setRefreshing(false);
    }, 650);
  };

  const handleReplayLoading = () => {
    setLoadingReplay(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setLoadingReplay(false);
    }, 1000);
  };

  const current = SAMPLE_TOKENS[tokenIndex];
  const isLoading =
    refreshing || (mode === "loading" && loadingReplay);
  const isExpired = mode === "expired" && expiredActive && !refreshing;

  return (
    <div className="beamline-qr-code-scope flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="二维码状态"
          items={MODES}
          onChange={handleModeChange}
          value={mode}
        />

        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={() => setTone((t) => (t === "auto" ? "light" : "auto"))}
            size="sm"
            type="button"
            variant="outline"
          >
            <Sun className="size-3.5" />
            底板：{tone === "auto" ? "auto" : "light"}
          </Button>
          {mode === "loading" ? (
            <Button
              className="h-8 text-xs"
              onClick={handleReplayLoading}
              size="sm"
              type="button"
              variant="outline"
            >
              <RefreshCw className="size-3.5" />
              {loadingReplay ? "加载完成波纹" : "重放加载"}
            </Button>
          ) : (
            <Button
              className="h-8 text-xs"
              onClick={() => {
                if (mode === "expired") setExpiredActive(false);
                cycleToken();
              }}
              size="sm"
              type="button"
              variant="outline"
            >
              <RefreshCw className="size-3.5" />
              换值波纹刷新
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 py-2">
        <QrCode
          expired={isExpired}
          label={current.label}
          loading={isLoading}
          logo={mode === "logo" ? <CenterMark /> : undefined}
          onRefresh={handleRefreshExpired}
          refreshLabel="Refresh code"
          size={216}
          tone={tone}
          value={current.value}
        />

        <div className="flex flex-col items-center gap-1 text-center">
          <span className="font-mono text-xs text-muted-foreground">
            {current.value}
          </span>
          {mode === "expired" && !expiredActive && !refreshing && (
            <button
              type="button"
              onClick={() => setExpiredActive(true)}
              className="cursor-pointer text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              重新置为过期态
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
