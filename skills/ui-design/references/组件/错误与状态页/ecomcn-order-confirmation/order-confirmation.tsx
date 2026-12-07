import * as React from "react";
import { Check, Link2, Printer } from "lucide-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";

import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";
import { cn } from "@/lib/utils";

/*
 * The page after Pay: the receipt people screenshot, print and come back to.
 * Adapted from ecomcn (its-Inbarajan/ecomcn · order-confirmation, MIT).
 */

export interface ConfirmationLine {
  id: string;
  name: string;
  /** "Tan · EU 42". */
  variant?: string;
  quantity: number;
  unitPrice: number;
  /** Already rendered, so the block never assumes next/image. */
  image?: React.ReactNode;
}

export interface OrderConfirmationData {
  /** What the shopper quotes to support: "ATL-77760". */
  number: string;
  /** ISO timestamp the order was placed. */
  placedAt: string;
  /** Where the confirmation email went. */
  email?: string;
  lines: ConfirmationLine[];
  totals: { subtotal: number; discount?: number; shipping: number; tax?: number; total: number };
  /** The address as display lines. */
  shipTo?: string[];
  delivery?: {
    /** "Express". */
    label: string;
    /** Calendar dates, "2026-10-21": the window it should arrive in. */
    from?: string;
    to?: string;
  };
  /** "Visa ending 4242", "Pay in 3". */
  payment?: string;
}

/** The same settle curve as the other ecomcn morphs: no bounce, an editorial ease. */
const MORPH = { duration: 0.45, ease: [0.2, 0, 0, 1] } as const;

const subscribeNothing = () => () => {};

/** True once hydrated: the server can't know the visitor's locale or time zone. */
function useHydrated() {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

/** Film grain as an inline SVG: no image request, and it prints as nothing. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

/* ─── context ──────────────────────────────────────────────────────────── */

export interface OrderConfirmationContextValue {
  order: OrderConfirmationData;
  formatMoney: (amount: number) => string;
  /** "Wed, Oct 21" — a calendar date, in UTC so it never slips a day. */
  formatDay: (isoDate: string) => string;
  /** "Wed, Oct 21 – Fri, Oct 23", or one day when they match. */
  formatWindow: (from: string, to?: string) => string;
  /** When it was placed: the visitor's date and time once hydrated, UTC before. */
  formatPlaced: (isoTimestamp: string) => string;
  permalink?: string;
  title: React.ReactNode;
  actions?: React.ReactNode;
  printPreview?: boolean;
}

const OrderConfirmationContext = React.createContext<OrderConfirmationContextValue | null>(null);

export function useOrderConfirmation() {
  const context = React.useContext(OrderConfirmationContext);
  if (!context) {
    throw new Error("useOrderConfirmation must be used within <OrderConfirmation>.");
  }
  return context;
}

/* ─── root ─────────────────────────────────────────────────────────────── */

export interface OrderConfirmationProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  order?: OrderConfirmationData;
  currency?: string;
  /** `undefined` follows the visitor's locale, once hydrated. */
  locale?: string;
  /** "Thank you for your order", by default — "Thank you, Ada." reads warmer. */
  title?: React.ReactNode;
  /** A link that shows this order again from any device. Adds "Copy link", and prints. */
  permalink?: string;
  /** What next: "Continue shopping", "Track your order". Hidden in print. */
  actions?: React.ReactNode;
  /** The order is still loading — from the permalink, say. */
  loading?: boolean;
  /** Simulate @media print black-on-white receipt inside the demo frame. */
  printPreview?: boolean;
  children?: React.ReactNode;
}

export function OrderConfirmation({
  order,
  currency = "USD",
  locale: localeProp,
  title = "Thank you for your order",
  permalink,
  actions,
  loading = false,
  printPreview = false,
  className,
  children,
  ...props
}: OrderConfirmationProps) {
  const hydrated = useHydrated();
  const locale = localeProp ?? (hydrated ? undefined : "en-US");
  const timeZone = hydrated ? undefined : "UTC";

  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency],
  );
  const day = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    [locale],
  );
  const placed = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone,
      }),
    [locale, timeZone],
  );

  const context = React.useMemo<OrderConfirmationContextValue | null>(
    () =>
      order
        ? {
            order,
            formatMoney: (amount) => money.format(amount),
            formatDay: (iso) => day.format(new Date(`${iso}T00:00:00Z`)),
            formatWindow: (from, to) =>
              !to || to === from
                ? day.format(new Date(`${from}T00:00:00Z`))
                : `${day.format(new Date(`${from}T00:00:00Z`))} – ${day.format(new Date(`${to}T00:00:00Z`))}`,
            formatPlaced: (iso) => placed.format(new Date(iso)),
            permalink,
            title,
            actions,
            printPreview,
          }
        : null,
    [order, money, day, placed, permalink, title, actions, printPreview],
  );

  return (
    <MotionConfig reducedMotion="user">
      <article
        data-slot="order-confirmation"
        aria-busy={loading || undefined}
        className={cn(
          "flex flex-col gap-10 print:gap-6 print:bg-white print:text-black",
          printPreview && "gap-6 bg-white p-6 text-black shadow-sm ring-1 ring-neutral-200",
          className,
        )}
        {...props}
      >
        {loading || !context ? (
          <OrderConfirmationSkeleton />
        ) : (
          <OrderConfirmationContext.Provider value={context}>
            {children ?? (
              <>
                <OrderConfirmationHeader />
                <OrderConfirmationFacts />
                <div
                  className={cn(
                    "grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-14 print:grid-cols-[minmax(0,1fr)_16rem] print:gap-8",
                    printPreview && "grid-cols-[minmax(0,1fr)_16rem] gap-8",
                  )}
                >
                  <OrderConfirmationItems />
                  <OrderConfirmationDetails />
                </div>
                <OrderConfirmationActions />
              </>
            )}
          </OrderConfirmationContext.Provider>
        )}
      </article>
    </MotionConfig>
  );
}

/* ─── parts ────────────────────────────────────────────────────────────── */

/** The band: a check that draws itself, the order number, and the thank-you. */
export function OrderConfirmationHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const { order, title, printPreview } = useOrderConfirmation();
  const reduce = useReducedMotion();
  return (
    <header
      data-slot="order-confirmation-header"
      className={cn(
        "relative isolate overflow-hidden border bg-secondary/60 px-6 py-10 sm:px-10 sm:py-14",
        "print:border-0 print:bg-transparent print:p-0",
        printPreview && "border-0 bg-transparent p-0 sm:p-0",
        className,
      )}
      {...props}
    >
      {!printPreview && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] mix-blend-multiply dark:opacity-[0.08] dark:mix-blend-screen print:hidden"
          style={{ backgroundImage: GRAIN }}
        />
      )}
      <p
        className={cn(
          "flex items-center gap-3 text-xs tracking-[0.18em] text-muted-foreground uppercase print:text-black",
          printPreview && "text-black",
        )}
      >
        {!printPreview && (
          <span className="grid size-7 place-items-center rounded-full bg-foreground text-background print:hidden">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden
            >
              <motion.path
                d="M5 12.5 10 17 19 7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ ...MORPH, delay: 0.15 }}
              />
            </svg>
          </span>
        )}
        <span>
          Order confirmed ·{" "}
          <span
            className={cn(
              "text-foreground tabular-nums print:text-black",
              printPreview && "text-black",
            )}
          >
            {order.number}
          </span>
        </span>
      </p>
      <h1
        className={cn(
          "mt-5 font-serif text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl print:text-3xl",
          printPreview && "text-3xl sm:text-3xl",
        )}
      >
        {title}
      </h1>
      {order.email ? (
        <p
          className={cn(
            "mt-4 max-w-prose text-sm text-muted-foreground print:text-black",
            printPreview && "text-black",
          )}
        >
          A confirmation is on its way to{" "}
          <span className={cn("text-foreground print:text-black", printPreview && "text-black")}>
            {order.email}
          </span>
          .
        </p>
      ) : null}
    </header>
  );
}

/** The four things people look for, in a ruled row: number, placed, arrives, paid. */
export function OrderConfirmationFacts({
  className,
  ...props
}: React.HTMLAttributes<HTMLDListElement>) {
  const { order, formatMoney, formatWindow, formatPlaced, printPreview } = useOrderConfirmation();
  const facts: { term: string; value: React.ReactNode }[] = [
    { term: "Order number", value: <span className="tabular-nums">{order.number}</span> },
    {
      term: "Placed",
      value: (
        <time dateTime={order.placedAt} suppressHydrationWarning>
          {formatPlaced(order.placedAt)}
        </time>
      ),
    },
  ];
  if (order.delivery?.from) {
    facts.push({
      term: "Arrives",
      value: (
        <time dateTime={order.delivery.from}>
          {formatWindow(order.delivery.from, order.delivery.to)}
        </time>
      ),
    });
  }
  facts.push({
    term: "Paid",
    value: <span className="tabular-nums">{formatMoney(order.totals.total)}</span>,
  });

  return (
    <dl
      data-slot="order-confirmation-facts"
      className={cn(
        "grid grid-cols-2 border-y sm:grid-cols-4 print:grid-cols-4",
        printPreview && "grid-cols-4 border-neutral-300",
        className,
      )}
      {...props}
    >
      {facts.map((fact, i) => (
        <div
          key={fact.term}
          className={cn(
            "flex flex-col gap-1.5 p-4",
            i % 2 === 1 && "border-l",
            i >= 2 && "max-sm:border-t sm:border-l",
            printPreview && "border-neutral-300",
          )}
        >
          <dt
            className={cn(
              "text-xs tracking-[0.14em] text-muted-foreground uppercase print:text-black",
              printPreview && "text-black",
            )}
          >
            {fact.term}
          </dt>
          <dd className="text-sm font-medium">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** What was bought, as a ledger, and the totals under it. */
export function OrderConfirmationItems({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const { order, formatMoney, printPreview } = useOrderConfirmation();
  const headingId = React.useId();
  const count = order.lines.reduce((n, l) => n + l.quantity, 0);
  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: "Subtotal", value: formatMoney(order.totals.subtotal) },
  ];
  if (order.totals.discount) {
    rows.push({ label: "Discount", value: `−${formatMoney(order.totals.discount)}` });
  }
  rows.push({
    label: "Shipping",
    value: order.totals.shipping === 0 ? "Free" : formatMoney(order.totals.shipping),
  });
  if (order.totals.tax !== undefined) {
    rows.push({ label: "Tax", value: formatMoney(order.totals.tax) });
  }

  return (
    <section
      data-slot="order-confirmation-items"
      aria-labelledby={headingId}
      className={className}
      {...props}
    >
      <h2
        id={headingId}
        className={cn(
          "text-xs tracking-[0.14em] text-muted-foreground uppercase print:text-black",
          printPreview && "text-black",
        )}
      >
        {count === 1 ? "1 item" : `${count} items`}
      </h2>
      {order.lines.length === 0 ? (
        <p className="mt-3 border-t py-4 text-sm text-muted-foreground">No items on this order.</p>
      ) : (
        <ul className={cn("mt-3 border-t", printPreview && "border-neutral-300")}>
          {order.lines.map((line) => (
            <li
              key={line.id}
              className={cn(
                "flex gap-4 border-b py-4 break-inside-avoid",
                printPreview && "border-neutral-300",
              )}
            >
              {line.image ? (
                <div
                  className={cn(
                    "relative size-16 shrink-0 overflow-hidden bg-secondary print:size-12",
                    printPreview && "size-12 bg-neutral-100 grayscale",
                  )}
                >
                  {line.image}
                </div>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                <span className="font-medium">{line.name}</span>
                {line.variant ? (
                  <span
                    className={cn(
                      "text-muted-foreground print:text-black",
                      printPreview && "text-black",
                    )}
                  >
                    {line.variant}
                  </span>
                ) : null}
                <span
                  className={cn(
                    "text-muted-foreground tabular-nums print:text-black",
                    printPreview && "text-black",
                  )}
                >
                  {line.quantity} × {formatMoney(line.unitPrice)}
                </span>
              </div>
              <span className="text-sm tabular-nums">
                {formatMoney(line.quantity * line.unitPrice)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt
              className={cn(
                "text-muted-foreground print:text-black",
                printPreview && "text-black",
              )}
            >
              {row.label}
            </dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
        <div
          className={cn(
            "mt-2 flex items-baseline justify-between gap-4 border-t-2 border-foreground pt-3",
            printPreview && "border-black",
          )}
        >
          <dt className="text-xs tracking-[0.14em] uppercase">Total paid</dt>
          <dd className="text-xl font-medium tabular-nums">{formatMoney(order.totals.total)}</dd>
        </div>
      </dl>
    </section>
  );
}

/** Where it's going, how, and how it was paid for. */
export function OrderConfirmationDetails({
  className,
  ...props
}: React.HTMLAttributes<HTMLDListElement>) {
  const { order, formatWindow, printPreview } = useOrderConfirmation();
  const blocks: { term: string; lines: React.ReactNode[] }[] = [];
  if (order.shipTo?.length) blocks.push({ term: "Ship to", lines: order.shipTo });
  if (order.delivery) {
    blocks.push({
      term: "Delivery",
      lines: [
        order.delivery.label,
        ...(order.delivery.from
          ? [`Arrives ${formatWindow(order.delivery.from, order.delivery.to)}`]
          : []),
      ],
    });
  }
  if (order.payment) blocks.push({ term: "Payment", lines: [order.payment] });
  if (blocks.length === 0) return null;

  return (
    <dl
      data-slot="order-confirmation-details"
      className={cn("flex flex-col gap-6 text-sm", className)}
      {...props}
    >
      {blocks.map((block) => (
        <div
          key={block.term}
          className={cn("border-t pt-3 break-inside-avoid", printPreview && "border-neutral-300")}
        >
          <dt
            className={cn(
              "mb-1.5 text-xs tracking-[0.14em] text-muted-foreground uppercase print:text-black",
              printPreview && "text-black",
            )}
          >
            {block.term}
          </dt>
          {block.lines.map((line, i) => (
            <dd key={i} className="leading-relaxed">
              {line}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}

/**
 * Your next actions, then print and copy-link. Hidden in print, where the
 * permalink is written out instead.
 */
export function OrderConfirmationActions({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { actions, permalink, printPreview } = useOrderConfirmation();
  const reduce = useReducedMotion();
  const [copied, setCopied] = React.useState<"idle" | "copied" | "selected">("idle");
  const timer = React.useRef(0);
  const linkRef = React.useRef<HTMLAnchorElement>(null);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    if (!permalink) return;
    let outcome: "copied" | "selected" = "copied";
    try {
      await navigator.clipboard.writeText(permalink);
    } catch {
      const link = linkRef.current;
      if (link) window.getSelection()?.selectAllChildren(link);
      outcome = "selected";
    }
    setCopied(outcome);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setCopied("idle"),
      outcome === "copied" ? 2000 : 4000,
    );
  };

  return (
    <div
      data-slot="order-confirmation-actions"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    >
      {!printPreview && (
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          {actions}
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => window.print()}
          >
            <Printer aria-hidden />
            Print receipt
          </Button>
          {permalink ? (
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={copy}
              aria-live="polite"
            >
              {copied === "copied" ? <Check aria-hidden /> : <Link2 aria-hidden />}
              <span className="relative inline-grid">
                <span aria-hidden className="invisible col-start-1 row-start-1">
                  Copy order link
                </span>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={copied}
                    className="col-start-1 row-start-1"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={reduce ? { duration: 0.15 } : MORPH}
                  >
                    {copied === "copied"
                      ? "Link copied"
                      : copied === "selected"
                        ? "Link selected"
                        : "Copy order link"}
                  </motion.span>
                </AnimatePresence>
              </span>
            </Button>
          ) : null}
        </div>
      )}
      {permalink ? (
        <p
          className={cn(
            "text-xs break-all text-muted-foreground print:text-black",
            printPreview && "text-black",
          )}
        >
          <span className={cn("print:hidden", printPreview && "hidden")}>
            Come back to this order any time:{" "}
          </span>
          <span className={cn("hidden print:inline", printPreview && "inline")}>
            This order online:{" "}
          </span>
          <a
            ref={linkRef}
            href={permalink}
            onClick={(e) => e.preventDefault()}
            className="underline underline-offset-4"
          >
            {permalink}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/** The receipt's shape while the order loads. */
function OrderConfirmationSkeleton() {
  return (
    <div data-slot="order-confirmation-skeleton" className="flex flex-col gap-10">
      <span className="sr-only" role="status">
        Loading your order
      </span>
      <div aria-hidden className="flex flex-col gap-5 border px-6 py-10 sm:px-10 sm:py-14">
        <Skeleton className="h-3 w-48 rounded-none" />
        <Skeleton className="h-10 w-3/4 max-w-md rounded-none" />
        <Skeleton className="h-3.5 w-64 rounded-none" />
      </div>
      <div aria-hidden className="grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-20 rounded-none" />
            <Skeleton className="h-4 w-28 rounded-none" />
          </div>
        ))}
      </div>
      <div aria-hidden className="flex flex-col gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="size-16 rounded-none" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-40 rounded-none" />
              <Skeleton className="h-3 w-24 rounded-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
