// 来源：https://number-flow.barvian.me/（barvian/number-flow，npm @number-flow/react 0.6.2） · 许可证：MIT
// 移植：组件直接用已安装的官方包 @number-flow/react，不改源码。
// Demo 照官网的几个示例原样搬：首页 Hero（Shuffle 轮换数字、格式、语言，进来 750ms 后自动换一次）、
// Suffix（$/mo 价格）、ColoredTrends（涨绿跌红闪一下）、Group（价格 + 涨跌百分比同步）、Input（加减计数 0-99，可直接打字）、Countdown（倒计时）。
// 官网外框「点任意处换数字」照搬；官网用 nanostores / useCycle 管状态，这里换成本地 state；Countdown 加了「重置」。
import { useEffect, useRef, useState, type InputEventHandler, type PointerEvent, type ReactNode } from "react";
import NumberFlow, { NumberFlowGroup, type Format, type NumberFlowElement } from "@number-flow/react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./numberflow-number.css";

function useCycle<T>(options: T[]) {
  const [i, setI] = useState(0);
  return [options[i], () => setI((n) => (n + 1) % options.length)] as const;
}

/** 官网 components/Demo.tsx 的预览框：点任意处换数字，点过一次提示淡出 */
function ClickBox({ onClick, children, className }: { onClick?: () => void; children: ReactNode; className?: string }) {
  const [knows, setKnows] = useState(false);
  return (
    <div className={cn("relative isolate overflow-clip rounded-lg border border-border text-foreground", className)}>
      <div
        className="flex min-h-[20rem] flex-col items-center justify-center p-5 pb-6 select-none [&_button]:cursor-pointer"
        onClick={
          onClick &&
          (() => {
            setKnows(true);
            onClick();
          })
        }
        onMouseDown={(e) => {
          if (onClick && e.detail > 1) e.preventDefault();
        }}
      >
        {children}
        {onClick && (
          <span
            className={cn(
              "absolute bottom-5 left-0 w-full text-center text-sm text-muted-foreground transition-opacity duration-200 ease-out",
              knows && "opacity-0",
            )}
          >
            Click anywhere to change numbers
          </span>
        )}
      </div>
    </div>
  );
}

/* ── 首页 Hero（_Hero.tsx） ─────────────────────────────── */
const HERO_NUMBERS = [431.1, -3243.6, 42, 398.43, -3243.5, 1435237.2, 12348.43, -3243.6, 54231.2];
const HERO_LOCALES = ["en-US", "en-US", "fr-FR", "en-US", "en-US", "zh-CN", "en-US", "en-US", "fr-FR"];
const HERO_FORMATS = [
  { minimumFractionDigits: 2 },
  { style: "currency", currency: "USD", currencySign: "accounting", signDisplay: "always" },
  {},
  { style: "percent", signDisplay: "always" },
  {},
  {
    style: "unit",
    unit: "meter",
    notation: "compact",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "never",
  },
  { style: "currency", currency: "USD" },
  {},
  { signDisplay: "always" },
] as Format[];

function Hero() {
  const [value, cycleValue] = useCycle(HERO_NUMBERS);
  const [locale, cycleLocale] = useCycle(HERO_LOCALES);
  const [format, cycleFormat] = useCycle(HERO_FORMATS);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shuffle = () => {
    cycleValue();
    cycleLocale();
    cycleFormat();
  };
  useEffect(() => {
    timeoutRef.current = setTimeout(shuffle, 750);
    return () => {
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ClickBox>
      <NumberFlow className="mt-3.5 mb-4 text-6xl font-[550]" trend={0} value={value} locales={locale} format={format} willChange />
      <p className="max-w-md text-center text-base text-balance text-muted-foreground">
        An animated number component. Dependency-free. Accessible. Customizable.
      </p>
      <button
        type="button"
        className="mt-7 inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90 active:opacity-80"
        onClick={() => {
          if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
          shuffle();
        }}
      >
        <svg className="size-4" strokeLinejoin="round" viewBox="0 0 16 16">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.72876 6.42462C3.40596 4.15488 5.51032 2.5 8.00002 2.5C10.0902 2.5 11.9092 3.66566 12.8405 5.38592L13.1975 6.04548L14.5166 5.33138L14.1596 4.67183C12.9767 2.48677 10.6625 1 8.00002 1C5.05453 1 2.53485 2.81872 1.50122 5.39447V3.75V3H0.0012207V3.75V7.17462C0.0012207 7.58883 0.337007 7.92462 0.751221 7.92462H4.17584H4.92584V6.42462H4.17584H2.72876ZM13.2713 9.57538H11.8243H11.0743V8.07538H11.8243H15.2489C15.6631 8.07538 15.9989 8.41117 15.9989 8.82538V12.25V13H14.4989V12.25V10.6053C13.4653 13.1812 10.9456 15 8.00002 15C5.35065 15 3.04619 13.5279 1.85809 11.3605L1.49757 10.7029L2.8129 9.98181L3.17342 10.6395C4.10882 12.3458 5.92017 13.5 8.00002 13.5C10.4897 13.5 12.5941 11.8451 13.2713 9.57538Z"
            fill="currentColor"
          />
        </svg>
        Shuffle
      </button>
    </ClickBox>
  );
}

/* ── 价格：Suffix（_demos/Suffix.tsx）+ ColoredTrends ───────── */
function Suffix() {
  const [value, cycle] = useCycle([3, 15, 50]);
  return (
    <ClickBox onClick={cycle}>
      <NumberFlow
        locales="en-US"
        value={value}
        // 官网原样；本工程 TS 的 lib 版本里 Intl 还没有 trailingZeroDisplay 类型
        format={{ style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" } as Format}
        suffix="/mo"
        className="text-4xl font-semibold"
      />
    </ClickBox>
  );
}

function ColoredTrends() {
  const [value, cycle] = useCycle([12398.432, -3243.6, 543.2]);
  const ref = useRef<NumberFlowElement>(null);
  const prevValue = useRef(value);
  useEffect(() => {
    if (value > prevValue.current)
      ref.current?.animate({ color: ["unset", "#34d399", "unset"] }, { easing: "ease", duration: 300 });
    else if (value < prevValue.current)
      ref.current?.animate({ color: ["unset", "#f87171", "unset"] }, { easing: "ease", duration: 300 });
    return () => {
      prevValue.current = value;
    };
  }, [value]);
  return (
    <ClickBox onClick={cycle}>
      <NumberFlow
        ref={ref}
        value={value}
        locales="en-US"
        format={{ style: "currency", currency: "USD" }}
        className="text-4xl font-semibold"
      />
    </ClickBox>
  );
}

/* ── 百分比：Group（examples/_Group） ──────────────────────── */
function PriceWithDiff() {
  const [value, cycleValue] = useCycle([124.23, 41.75, 2125.95]);
  const [diff, cycleDiff] = useCycle([0.0564, -0.3912, 0.0029]);
  return (
    <ClickBox
      onClick={() => {
        cycleValue();
        cycleDiff();
      }}
    >
      <NumberFlowGroup>
        <div className="flex items-center gap-4 font-semibold">
          <NumberFlow value={value} locales="en-US" format={{ style: "currency", currency: "USD" }} className="text-4xl" />
          <NumberFlow
            value={diff}
            locales="en-US"
            format={{ style: "percent", maximumFractionDigits: 2, signDisplay: "always" }}
            className={cn("text-2xl transition-colors duration-300", diff < 0 ? "text-red-500" : "text-emerald-500")}
          />
        </div>
      </NumberFlowGroup>
    </ClickBox>
  );
}

/* ── 计数加减：Input（examples/_Input） ────────────────────── */
function Input({
  value = 0,
  min = -Infinity,
  max = Infinity,
  onChange,
}: {
  value?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
}) {
  const defaultValue = useRef(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const [animated, setAnimated] = useState(true);
  // Hide the caret during transitions so you can't see it shifting around:
  const [showCaret, setShowCaret] = useState(true);

  const handleInput: InputEventHandler<HTMLInputElement> = ({ currentTarget: el }) => {
    setAnimated(false);
    let next = value;
    if (el.value === "") {
      next = defaultValue.current;
    } else {
      const num = el.valueAsNumber;
      if (!isNaN(num) && min <= num && num <= max) next = num;
    }
    // Manually update the input.value in case the number stays the same e.g. 09 == 9
    el.value = String(next);
    onChange?.(next);
  };

  const handlePointerDown = (diff: number) => (event: PointerEvent<HTMLButtonElement>) => {
    setAnimated(true);
    if (event.pointerType === "mouse") {
      event?.preventDefault();
      inputRef.current?.focus();
    }
    const newVal = Math.min(Math.max(value + diff, min), max);
    onChange?.(newVal);
  };

  return (
    <div className="group flex items-stretch rounded-md text-3xl font-semibold ring-1 ring-zinc-200 transition-[box-shadow] focus-within:ring-2 focus-within:ring-blue-500 dark:ring-zinc-800">
      <button
        aria-hidden="true"
        tabIndex={-1}
        className="flex items-center pr-[.325em] pl-[.5em] disabled:opacity-40"
        disabled={min != null && value <= min}
        onPointerDown={handlePointerDown(-1)}
      >
        <Minus className="size-4" absoluteStrokeWidth strokeWidth={3.5} />
      </button>
      <div className="relative grid items-center justify-items-center text-center [grid-template-areas:'overlap'] *:[grid-area:overlap]">
        <input
          ref={inputRef}
          className={cn(
            showCaret ? "caret-current" : "caret-transparent",
            "numberflow-number-spin-hide w-[1.5em] bg-transparent py-2 text-center font-[inherit] text-transparent outline-none",
          )}
          // Make sure to disable kerning, to match NumberFlow:
          style={{ fontKerning: "none" }}
          type="number"
          min={min}
          step={1}
          autoComplete="off"
          inputMode="numeric"
          max={max}
          value={value}
          onInput={handleInput}
          onChange={() => {}}
        />
        <NumberFlow
          value={value}
          locales="en-US"
          format={{ useGrouping: false }}
          aria-hidden="true"
          animated={animated}
          onAnimationsStart={() => setShowCaret(false)}
          onAnimationsFinish={() => setShowCaret(true)}
          className="pointer-events-none"
          willChange
        />
      </div>
      <button
        aria-hidden="true"
        tabIndex={-1}
        className="flex items-center pr-[.5em] pl-[.325em] disabled:opacity-40"
        disabled={max != null && value >= max}
        onPointerDown={handlePointerDown(1)}
      >
        <Plus className="size-4" absoluteStrokeWidth strokeWidth={3.5} />
      </button>
    </div>
  );
}

function Counter() {
  const [value, setValue] = useState(0);
  return (
    <ClickBox>
      <Input value={value} min={0} max={99} onChange={setValue} />
    </ClickBox>
  );
}

/* ── 时间：Countdown（examples/_Countdown） ────────────────── */
function Countdown() {
  const [seconds, setSeconds] = useState(3600);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [run]);
  const hh = Math.floor(seconds / 3600);
  const mm = Math.floor((seconds % 3600) / 60);
  const ss = seconds % 60;
  return (
    <ClickBox>
      <NumberFlowGroup>
        <div style={{ fontVariantNumeric: "tabular-nums" }} className="flex items-baseline text-4xl font-semibold">
          <NumberFlow trend={-1} value={hh} format={{ minimumIntegerDigits: 2 }} />
          <NumberFlow prefix=":" trend={-1} value={mm} digits={{ 1: { max: 5 } }} format={{ minimumIntegerDigits: 2 }} />
          <NumberFlow prefix=":" trend={-1} value={ss} digits={{ 1: { max: 5 } }} format={{ minimumIntegerDigits: 2 }} />
        </div>
      </NumberFlowGroup>
      <button
        type="button"
        onClick={() => {
          setSeconds(3600);
          setRun((r) => r + 1);
        }}
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <RotateCcw className="size-3.5" />
        重置
      </button>
    </ClickBox>
  );
}

const TABS = [
  { key: "hero", label: "首页轮换" },
  { key: "price", label: "价格切换" },
  { key: "percent", label: "价格 + 百分比" },
  { key: "input", label: "计数加减" },
  { key: "time", label: "倒计时" },
] as const;
type Tab = (typeof TABS)[number]["key"];

export default function Demo() {
  const [tab, setTab] = useState<Tab>("hero");
  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={TABS} value={tab} onChange={setTab} />
      {tab === "hero" && <Hero />}
      {tab === "price" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Suffix />
          <ColoredTrends />
        </div>
      )}
      {tab === "percent" && <PriceWithDiff />}
      {tab === "input" && <Counter />}
      {tab === "time" && <Countdown />}
    </div>
  );
}
