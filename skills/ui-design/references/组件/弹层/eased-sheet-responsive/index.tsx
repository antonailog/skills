// 来源：https://eased.dev/components/sheet（easedui/ui）| 许可证：MIT
// 移植说明：通过 Base UI Drawer Portal container 关在预览卡片内，将 Backdrop/Viewport 的 fixed 改为 absolute；将 Eased CSS tokens 与运动变量加 --esr- 前缀隔离；保留完整 Orders 演示（Filters 侧栏 + 滚动渐隐边缘 + Ship to 嵌套子 Sheet 推叠 + 订单行点击底部 Sheet + 桌面/窄屏响应切换 + SheetIndent 背景微缩）。

import { useId, useState, type ReactNode } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Switch } from "@base-ui/react/switch";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetIndent,
  SheetProvider,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

type Status = "paid" | "pending" | "refunded";
type Range = "today" | "7d" | "30d" | "all";
type Sort = "newest" | "oldest" | "total";
type Line = { name: string; qty: number; price: number };
type Order = {
  id: number;
  customer: string;
  placed: Date;
  status: Status;
  fulfilled: boolean;
  country: string;
  lines: Line[];
};

const NOW = Date.UTC(2026, 9, 18, 16);
const ago = (days: number, hour = 10) =>
  new Date(NOW - days * 86_400_000 - (16 - hour) * 3_600_000);

const ORDERS: Order[] = [
  { id: 1048, customer: "Maya Chen", placed: ago(0, 14), status: "paid", fulfilled: false, country: "DE", lines: [{ name: "Linen overshirt", qty: 1, price: 148 }, { name: "Canvas tote", qty: 2, price: 34 }] },
  { id: 1047, customer: "Jonas Weber", placed: ago(0, 9), status: "pending", fulfilled: false, country: "DE", lines: [{ name: "Merino crew", qty: 1, price: 120 }] },
  { id: 1046, customer: "Amara Okafor", placed: ago(2), status: "paid", fulfilled: true, country: "GB", lines: [{ name: "Selvedge denim", qty: 1, price: 210 }, { name: "Wool socks", qty: 3, price: 18 }] },
  { id: 1045, customer: "Lucas Moreau", placed: ago(3), status: "refunded", fulfilled: true, country: "FR", lines: [{ name: "Field jacket", qty: 1, price: 295 }] },
  { id: 1044, customer: "Priya Natarajan", placed: ago(5), status: "paid", fulfilled: false, country: "US", lines: [{ name: "Oxford shirt", qty: 2, price: 98 }] },
  { id: 1043, customer: "Sofia Lindgren", placed: ago(8), status: "paid", fulfilled: true, country: "US", lines: [{ name: "Chore coat", qty: 1, price: 245 }, { name: "Canvas tote", qty: 1, price: 34 }] },
  { id: 1042, customer: "Mateo García", placed: ago(12), status: "pending", fulfilled: false, country: "CA", lines: [{ name: "Merino crew", qty: 2, price: 120 }] },
  { id: 1041, customer: "Hana Sato", placed: ago(19), status: "paid", fulfilled: true, country: "GB", lines: [{ name: "Linen trousers", qty: 1, price: 135 }] },
  { id: 1040, customer: "Ethan Brooks", placed: ago(26), status: "refunded", fulfilled: false, country: "US", lines: [{ name: "Wool socks", qty: 4, price: 18 }] },
  { id: 1039, customer: "Léa Dubois", placed: ago(41), status: "paid", fulfilled: true, country: "FR", lines: [{ name: "Field jacket", qty: 1, price: 295 }, { name: "Oxford shirt", qty: 1, price: 98 }] },
];

const COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "CA", name: "Canada" },
];
const countryName = (code: string) =>
  COUNTRIES.find((c) => c.code === code)?.name ?? code;

const STATUS_LABEL: Record<Status, string> = {
  paid: "Paid",
  pending: "Pending",
  refunded: "Refunded",
};
const RANGE_DAYS: Record<Range, number> = {
  today: 1,
  "7d": 7,
  "30d": 30,
  all: Infinity,
};
const RANGES = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "all", label: "All" },
] as const;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const SHIPPING = 12;
const totalOf = (o: Order) =>
  o.lines.reduce((sum, l) => sum + l.qty * l.price, 0) + SHIPPING;

type Filters = {
  statuses: Status[];
  range: Range;
  unfulfilled: boolean;
  sort: Sort;
  countries: string[];
};
const NONE: Filters = {
  statuses: [],
  range: "all",
  unfulfilled: false,
  sort: "newest",
  countries: [],
};

function apply(orders: Order[], f: Filters) {
  const list = orders.filter(
    (o) =>
      (f.statuses.length === 0 || f.statuses.includes(o.status)) &&
      NOW - o.placed.getTime() < RANGE_DAYS[f.range] * 86_400_000 &&
      (!f.unfulfilled || !o.fulfilled) &&
      (f.countries.length === 0 || f.countries.includes(o.country)),
  );
  const by = {
    newest: (a: Order, b: Order) => b.placed.getTime() - a.placed.getTime(),
    oldest: (a: Order, b: Order) => a.placed.getTime() - b.placed.getTime(),
    total: (a: Order, b: Order) => totalOf(b) - totalOf(a),
  };
  return list.sort(by[f.sort]);
}

const MODES = [
  { key: "desktop", label: "桌面 · 右侧滑出 + 嵌套" },
  { key: "mobile", label: "窄屏 · 自动转底抽屉" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

export default function EasedSheetResponsiveDemo() {
  const [mode, setMode] = useState<ModeKey>("desktop");
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [orders, setOrders] = useState(ORDERS);
  const [filters, setFilters] = useState(NONE);
  const [orderOpen, setOrderOpen] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  const shown = apply(orders, filters);
  const active =
    Number(filters.statuses.length > 0) +
    Number(filters.range !== "all") +
    Number(filters.unfulfilled) +
    Number(filters.countries.length > 0);
  const current = selected && orders.find((o) => o.id === selected.id);
  const forceMobile = mode === "mobile";

  return (
    <div className="esr-root flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
      </div>

      <div
        ref={setContainer}
        className={cn(
          "relative mx-auto h-[460px] w-full overflow-hidden rounded-2xl border border-(--esr-line) bg-(--esr-surface-sunken) text-(--esr-text) shadow-xs transition-[max-width] duration-300",
          forceMobile && "max-w-[380px]",
        )}
      >
        <SheetProvider>
          <SheetIndent>
            {/* Header matching Eased DemoFrame */}
            <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-(--esr-line-subtle) px-4">
              <div className="flex items-baseline gap-2">
                <span className="text-[14px] font-medium text-(--esr-text)">
                  Orders
                </span>
                <span className="text-[12px] text-(--esr-text-muted) tabular-nums">
                  {shown.length} of {orders.length}
                </span>
              </div>

              <Sheet container={container} forceMobile={forceMobile}>
                <SheetTrigger>
                  <FilterIcon />
                  Filters
                  {active > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-(--esr-brand) px-1 text-[11px] font-medium text-(--esr-text-on-brand) tabular-nums">
                      {active}
                    </span>
                  )}
                </SheetTrigger>
                <SheetContent>
                  <FiltersPanel
                    filters={filters}
                    onChange={setFilters}
                    results={shown.length}
                    container={container}
                    forceMobile={forceMobile}
                  />
                </SheetContent>
              </Sheet>
            </header>

            {shown.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center">
                <p className="text-[14px] text-(--esr-text-secondary)">
                  No orders match these filters.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(NONE)}
                  className="inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) bg-(--esr-brand) px-3 text-[13px] font-medium text-(--esr-text-on-brand) hover:bg-(--esr-brand-hover)"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <ul
                className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain px-2 py-2"
                aria-label="Orders"
              >
                {shown.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(o);
                        setOrderOpen(true);
                      }}
                      className="grid h-12 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-(--esr-radius-control-sm) px-2 text-left transition-colors duration-150 hover:bg-(--esr-surface-hover) active:bg-(--esr-surface-active)"
                    >
                      <InitialsAvatar name={o.customer} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-[13px] font-medium text-(--esr-text)">
                          {o.customer}
                        </span>
                        <span className="truncate text-[12px] text-(--esr-text-muted) tabular-nums">
                          #{o.id} · {dateFmt.format(o.placed)} ·{" "}
                          {STATUS_LABEL[o.status]}
                          {o.fulfilled ? "" : " · Unfulfilled"}
                        </span>
                      </span>
                      <span className="text-right text-[13px] text-(--esr-text) tabular-nums">
                        {money.format(totalOf(o))}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Clicking any order row opens a bottom sheet at any width */}
            <Sheet
              open={orderOpen}
              onOpenChange={setOrderOpen}
              container={container}
              forceMobile={forceMobile}
            >
              <SheetContent side="bottom" className="sm:max-w-lg">
                {current && (
                  <OrderPanel
                    order={current}
                    onFulfil={() =>
                      setOrders((list) =>
                        list.map((o) =>
                          o.id === current.id ? { ...o, fulfilled: true } : o,
                        ),
                      )
                    }
                  />
                )}
              </SheetContent>
            </Sheet>
          </SheetIndent>
        </SheetProvider>
      </div>
    </div>
  );
}

function FiltersPanel({
  filters,
  onChange,
  results,
  container,
  forceMobile,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  results: number;
  container: HTMLElement | null;
  forceMobile: boolean;
}) {
  const id = useId();
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const shipTo =
    filters.countries.length === 0
      ? "All countries"
      : filters.countries.length <= 2
        ? filters.countries.map(countryName).join(", ")
        : `${countryName(filters.countries[0])} and ${filters.countries.length - 1} more`;

  const toggleStatus = (s: Status) => {
    const next = filters.statuses.includes(s)
      ? filters.statuses.filter((x) => x !== s)
      : [...filters.statuses, s];
    set({ statuses: next });
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Filters</SheetTitle>
        <SheetDescription>
          Narrow the orders list. Changes apply as you go.
        </SheetDescription>
      </SheetHeader>
      <SheetBody>
        <Section label="Payment" id={`${id}-status`}>
          <div
            role="group"
            aria-labelledby={`${id}-status`}
            className="flex flex-wrap gap-1.5"
          >
            {(Object.keys(STATUS_LABEL) as Status[]).map((s) => {
              const on = filters.statuses.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleStatus(s)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-[13px] font-medium transition-colors duration-150",
                    on
                      ? "border-(--esr-brand) bg-(--esr-brand) text-(--esr-text-on-brand)"
                      : "border-(--esr-line) bg-(--esr-surface) text-(--esr-text-secondary) hover:bg-(--esr-surface-hover)",
                  )}
                >
                  {STATUS_LABEL[s]}
                </button>
              );
            })}
          </div>
        </Section>

        <Section label="Placed" id={`${id}-range`}>
          <div
            role="radiogroup"
            aria-labelledby={`${id}-range`}
            className="grid grid-cols-4 gap-0.5 rounded-(--esr-radius-control) bg-(--esr-surface-hover) p-0.5"
          >
            {RANGES.map((r) => {
              const on = filters.range === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ range: r.value })}
                  className={cn(
                    "h-7 cursor-pointer rounded-(--esr-radius-control-sm) text-[12px] font-medium transition-all duration-150",
                    on
                      ? "bg-(--esr-surface-raised) text-(--esr-text) shadow-xs"
                      : "text-(--esr-text-secondary) hover:text-(--esr-text)",
                  )}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </Section>

        <Section label="Ship to" id={`${id}-ship`}>
          <Sheet container={container} forceMobile={forceMobile}>
            <SheetTrigger
              aria-describedby={`${id}-ship`}
              render={
                <button
                  type="button"
                  className="flex h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-(--esr-radius-control) border border-(--esr-line) bg-(--esr-surface) px-3 text-left text-[13px] transition-colors duration-150 hover:bg-(--esr-surface-hover)"
                />
              }
            >
              <span className="truncate text-(--esr-text)">{shipTo}</span>
              <ChevronIcon />
            </SheetTrigger>
            <SheetContent size="md">
              <CountriesPanel
                value={filters.countries}
                onChange={(countries) => set({ countries })}
              />
            </SheetContent>
          </Sheet>
        </Section>

        <Section label="Fulfilment" id={`${id}-fulfil`}>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="flex flex-col">
              <span className="text-[13px] font-medium text-(--esr-text)">
                Unfulfilled only
              </span>
              <span className="text-[12px] text-(--esr-text-muted)">
                Hide orders that have shipped.
              </span>
            </span>
            <Switch.Root
              checked={filters.unfulfilled}
              onCheckedChange={(unfulfilled) => set({ unfulfilled })}
              className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-(--esr-line) p-0.5 transition-colors duration-150 data-checked:bg-(--esr-brand)"
            >
              <Switch.Thumb className="block size-4 rounded-full bg-white shadow-(--esr-shadow-thumb) transition-transform duration-150 data-checked:translate-x-4 dark:bg-neutral-900" />
            </Switch.Root>
          </label>
        </Section>

        <Section label="Sort by" id={`${id}-sort`}>
          <RadioGroup
            value={filters.sort}
            onValueChange={(sort) => set({ sort: sort as Sort })}
            aria-labelledby={`${id}-sort`}
            className="flex flex-col gap-1.5"
          >
            {[
              { value: "newest", label: "Newest first" },
              { value: "oldest", label: "Oldest first" },
              { value: "total", label: "Highest total" },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 text-[13px] text-(--esr-text)"
              >
                <Radio.Root
                  value={opt.value}
                  className="flex size-4 items-center justify-center rounded-full border border-(--esr-line-strong) bg-(--esr-surface) data-checked:border-(--esr-brand) data-checked:bg-(--esr-brand)"
                >
                  <Radio.Indicator className="size-1.5 rounded-full bg-(--esr-text-on-brand)" />
                </Radio.Root>
                {opt.label}
              </label>
            ))}
          </RadioGroup>
        </Section>
      </SheetBody>
      <SheetFooter>
        <button
          type="button"
          className="me-auto inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) px-2 text-[13px] font-medium text-(--esr-text-secondary) hover:bg-(--esr-surface-hover) hover:text-(--esr-text)"
          onClick={() => onChange(NONE)}
        >
          Clear all
        </button>
        <SheetClose
          render={
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) bg-(--esr-brand) px-3 text-[13px] font-medium text-(--esr-text-on-brand) hover:bg-(--esr-brand-hover)"
            />
          }
        >
          {results === 1 ? "Show 1 order" : `Show ${results} orders`}
        </SheetClose>
      </SheetFooter>
    </>
  );
}

function CountriesPanel({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <>
      <SheetHeader>
        <SheetTitle>Ship to</SheetTitle>
        <SheetDescription>
          Only show orders going to these countries.
        </SheetDescription>
      </SheetHeader>
      <SheetBody>
        <CheckboxGroup
          value={value}
          onValueChange={onChange}
          allValues={COUNTRIES.map((c) => c.code)}
          aria-label="Countries"
          className="flex flex-col gap-2.5"
        >
          {COUNTRIES.map((c) => (
            <label
              key={c.code}
              className="flex cursor-pointer items-center gap-2.5 text-[13px] text-(--esr-text)"
            >
              <Checkbox.Root
                value={c.code}
                className="flex size-4 items-center justify-center rounded-[5px] border border-(--esr-line-strong) bg-(--esr-surface) text-(--esr-text-on-brand) data-checked:border-(--esr-brand) data-checked:bg-(--esr-brand)"
              >
                <Checkbox.Indicator>
                  <Check className="size-3" strokeWidth={2.5} />
                </Checkbox.Indicator>
              </Checkbox.Root>
              {c.name}
            </label>
          ))}
        </CheckboxGroup>
      </SheetBody>
      <SheetFooter>
        <button
          type="button"
          disabled={value.length === 0}
          onClick={() => onChange([])}
          className="me-auto inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) px-2 text-[13px] font-medium text-(--esr-text-secondary) hover:bg-(--esr-surface-hover) disabled:pointer-events-none disabled:opacity-40"
        >
          Any country
        </button>
        <SheetClose
          render={
            <button
              type="button"
              className="inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) bg-(--esr-brand) px-3 text-[13px] font-medium text-(--esr-text-on-brand) hover:bg-(--esr-brand-hover)"
            />
          }
        >
          Done
        </SheetClose>
      </SheetFooter>
    </>
  );
}

function OrderPanel({
  order,
  onFulfil,
}: {
  order: Order;
  onFulfil: () => void;
}) {
  const subtotal = order.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
  return (
    <>
      <SheetHeader>
        <SheetTitle>Order #{order.id}</SheetTitle>
        <SheetDescription>
          {order.customer} · {timeFmt.format(order.placed)} ·{" "}
          {countryName(order.country)}
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="gap-3.5">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
              order.status === "paid"
                ? "bg-(--esr-success-subtle) text-(--esr-success-text)"
                : order.status === "pending"
                  ? "bg-(--esr-warning-subtle) text-(--esr-warning-text)"
                  : "bg-(--esr-surface-hover) text-(--esr-text-secondary)",
            )}
          >
            {STATUS_LABEL[order.status]}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
              order.fulfilled
                ? "bg-(--esr-surface-hover) text-(--esr-text-secondary)"
                : "bg-(--esr-info-subtle) text-(--esr-info-text)",
            )}
          >
            {order.fulfilled ? "Fulfilled" : "Unfulfilled"}
          </span>
        </div>
        <dl className="flex flex-col gap-2 text-[13px]">
          {order.lines.map((l) => (
            <div key={l.name} className="grid grid-cols-[1.5rem_1fr_auto] gap-2">
              <dt className="text-(--esr-text-muted) tabular-nums">{l.qty}×</dt>
              <dd className="truncate text-(--esr-text)">{l.name}</dd>
              <dd className="text-right text-(--esr-text) tabular-nums">
                {money.format(l.qty * l.price)}
              </dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between border-t border-(--esr-line-subtle) pt-2.5 text-(--esr-text-secondary)">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{money.format(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-(--esr-text-secondary)">
            <dt>Shipping</dt>
            <dd className="tabular-nums">{money.format(SHIPPING)}</dd>
          </div>
          <div className="flex justify-between font-medium text-(--esr-text)">
            <dt>Total</dt>
            <dd className="tabular-nums">{money.format(subtotal + SHIPPING)}</dd>
          </div>
        </dl>
      </SheetBody>
      <SheetFooter>
        <SheetClose
          render={
            <button
              type="button"
              className="me-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-(--esr-radius-control-sm) px-2 text-[13px] font-medium text-(--esr-text-secondary) hover:bg-(--esr-surface-hover)"
            />
          }
        >
          <PrinterIcon />
          Print label
        </SheetClose>
        {order.fulfilled ? (
          <SheetClose
            render={
              <button
                type="button"
                className="inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) border border-(--esr-line) bg-(--esr-surface) px-3 text-[13px] font-medium text-(--esr-text) hover:bg-(--esr-surface-hover)"
              />
            }
          >
            Done
          </SheetClose>
        ) : (
          <SheetClose
            render={
              <button
                type="button"
                onClick={onFulfil}
                className="inline-flex h-8 cursor-pointer items-center rounded-(--esr-radius-control-sm) bg-(--esr-brand) px-3 text-[13px] font-medium text-(--esr-text-on-brand) hover:bg-(--esr-brand-hover)"
              />
            }
          >
            Mark as fulfilled
          </SheetClose>
        )}
      </SheetFooter>
    </>
  );
}

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-(--esr-surface-hover) text-[11px] font-medium text-(--esr-text-secondary)">
      {initials}
    </span>
  );
}

function Section({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <p id={id} className="text-[13px] font-medium text-(--esr-text)">
        {label}
      </p>
      {children}
    </section>
  );
}

function FilterIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0 text-(--esr-text-muted)"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m6.5 4 4 4-4 4" />
    </svg>
  );
}

function PrinterIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4.5 6V2.5h7V6M4.5 11.5h-1A1.5 1.5 0 0 1 2 10V7.5A1.5 1.5 0 0 1 3.5 6h9A1.5 1.5 0 0 1 14 7.5V10a1.5 1.5 0 0 1-1.5 1.5h-1M4.5 9.5h7v4h-7z" />
    </svg>
  );
}
