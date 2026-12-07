// 来源：https://beamline.io/components/qr-code | 许可证：MIT（dprvda/beamline）
// 移植说明：完整保留原作 qrcode-generator 矩阵生成、圆点渐变着色、圆角定位环、中心 Logo 挖空与高纠错自动切换、中心向外波纹刷新动效、加载骨架态及过期模糊刷新层；去除外部 runtime/localization 耦合与 CSS Modules composes，改用带 id 前缀的独立样式表。

"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import qrcode from "qrcode-generator";
import { RefreshCw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import "./beamline-qr-code.css";

export interface QrCodeClassNames {
  root?: string;
  svg?: string;
  modules?: string;
  dot?: string;
  finder?: string;
  logo?: string;
  placeholder?: string;
  expired?: string;
}

export interface QrCodeProps extends Omit<ComponentProps<"div">, "children"> {
  classNames?: QrCodeClassNames;
  /** What the code encodes: an address, a URL, a pairing token. */
  value: string;
  /** Rendered width and height in px, quiet zone included; "fill" takes the container's whole width. */
  size?: number | "fill";
  /** A mark in the centre (coin, app icon). The code switches to high error correction so it still scans. */
  logo?: ReactNode;
  /** Two colours the dots run between, top-left to bottom-right. */
  colors?: [string, string];
  /** Accessible name. Defaults to the value. */
  label?: string;
  /** `auto` draws in the theme's colours; `light` puts dark dots on a white plate. */
  tone?: "auto" | "light";
  /** Loading placeholder with finder rings and breathing dot field. */
  loading?: boolean;
  /** Blurs the code so nobody scans a dead token, and overlays `onRefresh` button if provided. */
  expired?: boolean;
  onRefresh?: () => void;
  /** The refresh button's words. Default "Refresh code". */
  refreshLabel?: string;
}

type Cell = { x: number; y: number; d: number };

function inFinder(x: number, y: number, n: number) {
  return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
}

function encode(value: string, withLogo: boolean) {
  const qr = qrcode(0, withLogo ? "H" : "M");
  qr.addData(value || " ");
  qr.make();
  const n = qr.getModuleCount();
  const mid = (n - 1) / 2;
  const clear = withLogo ? Math.ceil(n * 0.22) / 2 : 0;
  const cells: Cell[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!qr.isDark(y, x) || inFinder(x, y, n)) continue;
      if (clear && Math.abs(x - mid) <= clear && Math.abs(y - mid) <= clear)
        continue;
      cells.push({ x, y, d: Math.hypot(x - mid, y - mid) });
    }
  }
  return { n, cells };
}

export function QrCode({
  value,
  size = 200,
  logo,
  colors,
  label,
  tone = "auto",
  loading = false,
  expired = false,
  onRefresh,
  refreshLabel = "Refresh code",
  className,
  classNames,
  style,
  ...props
}: QrCodeProps) {
  const id = useId().replace(/:/g, "");
  const reduce = Boolean(useReducedMotion());
  const { n, cells } = useMemo(() => encode(value, !!logo), [value, logo]);

  const [ripple, setRipple] = useState(0);
  const first = useRef(value);
  const wasLoading = useRef(loading);
  useEffect(() => {
    const landed = wasLoading.current && !loading;
    wasLoading.current = loading;
    if (value !== first.current || landed) {
      first.current = value;
      setRipple((r) => r + 1);
    }
  }, [value, loading]);

  const quiet = 2;
  const box = n + quiet * 2;
  const finders: [number, number][] = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];

  const [from, to] =
    colors ??
    (tone === "light"
      ? ["oklch(0.2 0.01 260)", "oklch(0.2 0.01 260)"]
      : [
          "var(--beamline-qr-code-accent)",
          "oklch(from var(--beamline-qr-code-accent) 0.78 0.13 calc(h - 55 * var(--beamline-qr-code-hue-unit, 1)))",
        ]);

  return (
    <div
      role={expired && onRefresh ? "group" : "img"}
      aria-label={
        loading
          ? `Loading ${label ?? "code"}`
          : expired
            ? `${label ?? value}, expired`
            : (label ?? value)
      }
      aria-busy={loading || undefined}
      data-slot="qr-code"
      data-tone={tone}
      data-state={loading ? "loading" : expired ? "expired" : undefined}
      className={cn("beamline-qr-code-root", classNames?.root, className)}
      style={{ width: size === "fill" ? "100%" : size, ...style }}
      {...props}
    >
      <svg
        data-slot="qr-code-svg"
        className={classNames?.svg}
        viewBox={`${-quiet} ${-quiet} ${box} ${box}`}
        width="100%"
        height="100%"
        aria-hidden
      >
        <defs>
          <linearGradient id={`beamline-qr-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: from }} />
            <stop offset="1" style={{ stopColor: to }} />
          </linearGradient>
        </defs>
        {loading ? (
          <g
            data-slot="qr-code-placeholder"
            className={cn("beamline-qr-code-placeholder", classNames?.placeholder)}
          >
            {Array.from({ length: n * n }, (_, k) => [k % n, Math.floor(k / n)])
              .filter(([x, y]) => !inFinder(x, y, n) && speckle(x, y))
              .map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.32} />
              ))}
            {finders.map(([x, y]) => (
              <path
                key={`${x}-${y}`}
                fillRule="evenodd"
                d={`${ring(x, y, 7, 2.2)} ${ring(x + 1, y + 1, 5, 1.5)}`}
              />
            ))}
          </g>
        ) : (
          <g
            key={ripple}
            fill={`url(#beamline-qr-${id})`}
            data-slot="qr-code-modules"
            className={cn(
              ripple && !reduce && "beamline-qr-code-ripple",
              classNames?.modules
            )}
          >
            {cells.map((c) => (
              <circle
                data-slot="qr-code-dot"
                className={classNames?.dot}
                key={`${c.x}-${c.y}`}
                cx={c.x + 0.5}
                cy={c.y + 0.5}
                r={0.4}
                style={{ "--_d": c.d.toFixed(1) } as CSSProperties}
              />
            ))}
            {finders.map(([x, y]) => (
              <g
                key={`${x}-${y}`}
                data-slot="qr-finder"
                className={classNames?.finder}
                style={
                  {
                    "--_d": Math.hypot(
                      x + 3 - (n - 1) / 2,
                      y + 3 - (n - 1) / 2
                    ).toFixed(1),
                  } as CSSProperties
                }
              >
                <path
                  fillRule="evenodd"
                  d={`${ring(x, y, 7, 2.2)} ${ring(x + 1, y + 1, 5, 1.5)}`}
                />
                <rect x={x + 2} y={y + 2} width={3} height={3} rx={1} />
              </g>
            ))}
          </g>
        )}
      </svg>
      {logo && !loading && (
        <div
          data-slot="qr-logo"
          className={cn("beamline-qr-code-logo", classNames?.logo)}
          style={{ width: `${(Math.ceil(n * 0.22) / box) * 100}%` }}
        >
          {logo}
        </div>
      )}
      {expired && (
        <div
          data-slot="qr-code-expired"
          className={cn("beamline-qr-code-expired", classNames?.expired)}
        >
          {onRefresh ? (
            <button
              type="button"
              className="beamline-qr-code-refresh-btn"
              onClick={onRefresh}
            >
              <RefreshCw className="size-3.5" />
              {refreshLabel}
            </button>
          ) : (
            <span className="beamline-qr-code-expired-label">Expired</span>
          )}
        </div>
      )}
    </div>
  );
}

function speckle(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 100 < 45;
}

function ring(x: number, y: number, s: number, r: number) {
  return `M${x + r},${y}h${s - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${s - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${s - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${s - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
}

export default QrCode;
