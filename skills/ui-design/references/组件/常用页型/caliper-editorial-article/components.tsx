import * as React from "react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { Slot } from "radix-ui";
import { ArrowRight, Check, Copy, Link2, LoaderCircle, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import "./caliper-editorial-article.css";

/* ── Avatar ──────────────────────────────────────────────────────── */

function avatarTone(name: string) {
  let hash = 7;
  for (const char of name.trim().toLowerCase()) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return hash % 6;
}

export function CaliperAvatar({
  name,
  alt = name,
  className,
  ...props
}: Omit<ComponentProps<"span">, "children"> & { name: string; alt?: string }) {
  const words = name.trim().normalize("NFC").split(/\s+/u);
  const initials =
    (Array.from(words[0] ?? "")[0] ?? "?") +
    (words.length > 1 ? (Array.from(words[words.length - 1]!)[0] ?? "") : "");

  return (
    <span
      data-slot="caliper-avatar"
      data-tone={avatarTone(name)}
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        className,
      )}
      {...props}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
    >
      <span aria-hidden="true">{initials.toUpperCase()}</span>
    </span>
  );
}

/* ── Button & CopyButton ─────────────────────────────────────────── */

const buttonSizes = {
  sm: "h-8 gap-1.5 rounded-full px-3 text-[13px]",
  md: "h-[var(--control-height)] gap-2 rounded-full px-3.5 text-sm",
  lg: "h-11 gap-2 rounded-full px-[18px] text-[15px]",
  icon: "size-[var(--control-height)] rounded-full p-0",
};

type CaliperButtonProps = ComponentProps<"button"> & {
  variant?: "default" | "secondary" | "ghost" | "destructive";
  size?: keyof typeof buttonSizes;
  asChild?: boolean;
  loading?: boolean;
};

export function CaliperButton({
  className,
  variant = "default",
  size = "md",
  asChild = false,
  loading = false,
  disabled,
  children,
  type = "button",
  ...props
}: CaliperButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      data-slot="caliper-button"
      data-variant={variant}
      data-size={size}
      type={asChild ? undefined : type}
      disabled={asChild ? undefined : Boolean(disabled)}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap border border-transparent font-medium tracking-[-0.006em] outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle data-slot="loading-indicator" aria-hidden="true" />}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Component>
  );
}

function shortenValue(value: string, head = 10, tail = 4) {
  return value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`;
}

async function writeClipboard(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below
  }
  return true;
}

export function CopyButton({
  value,
  label,
  display,
  variant = "secondary",
  size = "sm",
  resetAfterMs = 1800,
  className,
  children,
}: {
  value: string;
  label: string;
  display?: string;
  variant?: CaliperButtonProps["variant"];
  size?: Exclude<CaliperButtonProps["size"], "icon">;
  resetAfterMs?: number;
  className?: string;
  children?: ReactNode;
}) {
  const [state, setState] = useState<"idle" | "copied">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timer = window.setTimeout(() => setState("idle"), resetAfterMs);
    return () => window.clearTimeout(timer);
  }, [state, resetAfterMs]);

  async function copy() {
    await writeClipboard(value);
    setState("copied");
  }

  const copied = state === "copied";

  return (
    <span
      data-slot="copy-button"
      className={cn("relative inline-flex", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && state !== "idle") setState("idle");
      }}
    >
      <span data-slot="copy-ticket" data-state={state} role="status" aria-live="polite">
        {copied && (
          <span data-slot="copy-ticket-body">
            <Check aria-hidden="true" />
            Copied{" "}
            <span className="font-mono text-[11px] opacity-75">
              {display ?? shortenValue(value)}
            </span>
          </span>
        )}
      </span>
      <CaliperButton
        variant={variant}
        size={size}
        aria-label={label}
        data-copied={copied}
        onClick={copy}
      >
        <span data-slot="copy-icon" data-copied={copied} aria-hidden="true">
          <Copy />
          <Check />
        </span>
        <span data-slot="action-labels">
          <span data-slot="action-label" data-active={!copied}>
            {children ?? "Copy"}
          </span>
          <span data-slot="action-label" data-active={copied}>
            Copied
          </span>
        </span>
      </CaliperButton>
    </span>
  );
}

/* ── Block Concept Primitives ────────────────────────────────────── */

export type BlockAction = { label: string; href?: string; onClick?: () => void };

export function BlockRoot({
  as: Tag = "section",
  width = "default",
  backdrop,
  tone,
  className,
  innerClassName,
  children,
  ...props
}: Omit<ComponentProps<"section">, "ref"> & {
  as?: "section" | "footer" | "div";
  width?: "default" | "narrow" | "wide";
  backdrop?: ReactNode;
  tone?: "page" | "sunken" | "ink";
  innerClassName?: string;
}) {
  return (
    <Tag
      data-slot="block"
      data-tone={tone}
      className={cn("@container relative isolate overflow-clip", className)}
      {...props}
    >
      {backdrop}
      <div data-slot="block-inner" data-width={width} className={innerClassName}>
        {children}
      </div>
    </Tag>
  );
}

export function BlockEyebrow({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="block-eyebrow" className={className} {...props} />;
}

export function BlockTitle({
  as: Tag = "h2",
  size = 2,
  className,
  ...props
}: ComponentProps<"h2"> & { as?: "h1" | "h2" | "h3"; size?: 1 | 2 | 3 }) {
  return <Tag data-slot="block-title" data-size={size} className={className} {...props} />;
}

export function BlockLead({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="block-lead" className={className} {...props} />;
}

export function BlockButton({
  action,
  kind = "primary",
  arrow = false,
  link: Link = "a",
}: {
  action: BlockAction;
  kind?: "primary" | "secondary";
  arrow?: boolean;
  link?: ElementType;
}) {
  const shared = { "data-slot": "block-button", "data-kind": kind } as const;
  const content = (
    <>
      {action.label}
      {arrow && <ArrowRight aria-hidden="true" data-slot="block-button-arrow" className="size-4" />}
    </>
  );
  return action.href ? (
    <Link
      href={action.href}
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        action.onClick?.();
      }}
      {...shared}
    >
      {content}
    </Link>
  ) : (
    <button type="button" onClick={action.onClick} {...shared}>
      {content}
    </button>
  );
}

export function BlockStage({
  title,
  className,
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-slot="block-stage" className={className}>
      <div data-slot="block-window">
        <div data-slot="block-window-bar" aria-hidden={title ? undefined : true}>
          <span data-slot="block-window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {title && <span data-slot="block-window-title">{title}</span>}
        </div>
        <div data-slot="block-window-body">{children}</div>
      </div>
    </div>
  );
}

/* ── Scroll Helpers (Container-Scoped) ───────────────────────────── */

export function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return null;
}

export function useScrollSpy(
  containerEl: HTMLElement | null,
  ids: readonly string[],
  offset = 120,
) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");

  useEffect(() => {
    if (!containerEl || ids.length === 0) return;
    const scroller = scrollParent(containerEl);
    const target: HTMLElement | Window = scroller ?? window;
    const update = () => {
      const top = scroller ? scroller.getBoundingClientRect().top : 0;
      let current = ids[0]!;
      for (const id of ids) {
        const element = containerEl.querySelector<HTMLElement>(`[data-section-id="${id}"]`);
        if (element && element.getBoundingClientRect().top - top <= offset) current = id;
      }
      setActive(current);
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerEl, key, offset]);

  return active;
}

export function useReadingProgress(element: HTMLElement | null) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!element) return;
    const scroller = scrollParent(element);
    const target: HTMLElement | Window = scroller ?? window;
    const update = () => {
      const rect = element.getBoundingClientRect();
      const top = scroller ? scroller.getBoundingClientRect().top : 0;
      const view = scroller ? scroller.clientHeight : window.innerHeight;
      const travel = rect.height - view;
      setProgress(travel <= 0 ? 1 : Math.min(1, Math.max(0, (top - rect.top) / travel)));
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [element]);

  return progress;
}

export function goToSection(containerEl: HTMLElement | null, id: string) {
  if (!containerEl) return;
  const element = containerEl.querySelector<HTMLElement>(`[data-section-id="${id}"]`);
  if (!element) return;
  const scroller = scrollParent(element);
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (scroller) {
    const targetTop =
      element.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      92;
    scroller.scrollTo({ top: Math.max(0, targetTop), behavior: smooth ? "smooth" : "auto" });
  } else {
    element.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }
}

/* ── BlockNav ────────────────────────────────────────────────────── */

export type BlockNavLink = { label: string; href: string; current?: boolean };

const folds = {
  860: { nav: "@[860px]:block", row: "@[860px]:flex", menu: "@[860px]:hidden" },
  1180: { nav: "@[1180px]:block", row: "@[1180px]:flex", menu: "@[1180px]:hidden" },
};

export function BlockNav({
  brand,
  brandHref = "#",
  nav = [],
  signIn,
  primary,
  foldAt = 860,
  onSelectNav,
  className,
}: {
  brand: string;
  brandHref?: string;
  nav?: readonly BlockNavLink[];
  signIn?: BlockAction;
  primary?: BlockAction;
  foldAt?: keyof typeof folds;
  onSelectNav?: (href: string) => void;
  className?: string;
}) {
  const id = useId();
  const sentinel = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const fold = folds[foldAt];

  useEffect(() => {
    const top = sentinel.current;
    if (!top) return;
    const scroller = scrollParent(top);
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry!.isIntersecting),
      { root: scroller },
    );
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="absolute top-0 h-px w-px" />
      <header
        data-slot="site-header"
        data-scrolled={scrolled || undefined}
        className={cn("sticky top-0 z-20", className)}
      >
        <div data-slot="block-nav-row">
          <a
            href={brandHref}
            onClick={(e) => {
              e.preventDefault();
              scrollParent(e.currentTarget)?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            data-slot="block-nav-brand"
          >
            {brand}
          </a>
          {nav.length > 0 && (
            <nav aria-label="Site" className={cn("hidden", fold.nav)}>
              <ul data-slot="block-nav-list">
                {nav.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      data-slot="block-nav-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectNav?.(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <span className={cn("ml-auto hidden items-center gap-2", fold.row)}>
            {signIn && <BlockButton action={signIn} kind="secondary" />}
            {primary && <BlockButton action={primary} />}
          </span>
          {(nav.length > 0 || signIn) && (
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menu}
              aria-controls={`${id}-menu`}
              onClick={() => setMenu((open) => !open)}
              onKeyDown={(event) => event.key === "Escape" && setMenu(false)}
              data-slot="block-button"
              data-kind="secondary"
              className={cn("ml-auto !min-h-10 !px-4", fold.menu)}
            >
              {menu ? (
                <X aria-hidden="true" className="size-4" />
              ) : (
                <Menu aria-hidden="true" className="size-4" />
              )}
              Menu
            </button>
          )}
        </div>
        <div
          id={`${id}-menu`}
          hidden={!menu}
          data-slot="site-menu"
          className={cn(
            "absolute inset-x-0 top-full grid gap-1 border-b border-x border-[var(--border)] bg-[var(--elevated-glass)] px-5 pt-2 pb-6 backdrop-blur-[20px] backdrop-saturate-[1.4] [box-shadow:var(--shadow-overlay),inset_0_1px_0_var(--edge-light)]",
            fold.menu,
          )}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMenu(false);
              menuButton.current?.focus();
            }
          }}
        >
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                onSelectNav?.(item.href);
                setMenu(false);
              }}
              className="flex h-12 items-center border-b border-[var(--k-line)] text-[17px]"
            >
              {item.label}
            </a>
          ))}
          <span className="mt-4 grid gap-2">
            {signIn && <BlockButton action={signIn} kind="secondary" />}
            {primary && <BlockButton action={primary} />}
          </span>
        </div>
      </header>
    </>
  );
}

/* ── FooterBlock ─────────────────────────────────────────────────── */

export type BlockFooterColumn = { title: string; links: readonly { label: string; href: string }[] };

function Wordmark({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const node = ref.current;
    const text = node?.firstElementChild as HTMLElement | null;
    if (!node || !text) return;
    const fit = () => {
      const width = text.offsetWidth;
      const size = parseFloat(getComputedStyle(node).fontSize);
      if (!width || !size) return;
      const next = Math.floor((size * node.clientWidth) / width);
      if (Math.abs(next - size) >= 1) node.style.setProperty("--wordmark-size", `${next}px`);
    };
    fit();
    const observer = new ResizeObserver(() => requestAnimationFrame(fit));
    observer.observe(node);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [children]);
  return (
    <p ref={ref} data-slot="footer-wordmark" aria-hidden="true">
      <span>{children}</span>
    </p>
  );
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim());

export function FooterBlock({
  brand,
  tagline,
  columns,
  newsletter,
  legal,
  status,
  wordmark = true,
  className,
}: {
  brand: string;
  tagline?: string;
  columns: readonly BlockFooterColumn[];
  newsletter?: { label: string; note?: string; onSubmit?: (email: string) => void | Promise<void> };
  legal?: ReactNode;
  status?: { label: string; href: string };
  wordmark?: boolean;
  className?: string;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "done">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) {
      setState("invalid");
      return;
    }
    setState("busy");
    await newsletter?.onSubmit?.(email.trim());
    setState("done");
  }

  return (
    <BlockRoot as="footer" tone="sunken" className={className} innerClassName="!pb-0">
      <div data-slot="footer-block" className="grid gap-[clamp(36px,5cqi,64px)]">
        <div className="grid gap-12 @[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div className="grid content-start gap-6">
            <p data-slot="footer-brand">{brand}</p>
            {tagline && (
              <p className="max-w-[36ch] text-[15px] leading-6 text-[var(--k-muted)]">{tagline}</p>
            )}
            {newsletter &&
              (state === "done" ? (
                <p role="status" className="flex items-center gap-2 text-[15px]">
                  <Check aria-hidden="true" className="size-4 text-[var(--k-hi)]" />
                  Check {email.trim()} to confirm.
                </p>
              ) : (
                <form noValidate onSubmit={submit} className="grid max-w-[400px] gap-2">
                  <label htmlFor={`${id}-email`} className="text-sm font-medium">
                    {newsletter.label}
                  </label>
                  <div data-slot="footer-field" data-invalid={state === "invalid" || undefined}>
                    <input
                      id={`${id}-email`}
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={email}
                      aria-invalid={state === "invalid" || undefined}
                      aria-describedby={`${id}-note`}
                      onChange={(event) => {
                        setEmail(event.currentTarget.value);
                        if (state === "invalid") setState("idle");
                      }}
                    />
                    <button
                      type="submit"
                      disabled={state === "busy"}
                      aria-label={state === "busy" ? "Subscribing" : "Subscribe"}
                    >
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  <p
                    id={`${id}-note`}
                    role={state === "invalid" ? "alert" : undefined}
                    className={cn(
                      "min-h-5 text-[13px]",
                      state === "invalid" ? "text-[var(--k-danger)]" : "text-[var(--k-muted)]",
                    )}
                  >
                    {state === "invalid"
                      ? "Enter an email address like name@company.com."
                      : newsletter.note}
                  </p>
                </form>
              ))}
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 @[640px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
            style={{ ["--cols" as string]: Math.min(columns.length, 4) }}
          >
            {columns.map((column) => (
              <div key={column.title} className="grid content-start gap-4">
                <h2 data-slot="footer-heading">{column.title}</h2>
                <ul className="m-0 grid list-none gap-2.5 p-0">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => e.preventDefault()}
                        data-slot="footer-block-link"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[var(--k-line-strong)] pt-6 text-[13px] text-[var(--k-muted)]">
          {legal && <div>{legal}</div>}
          {status && (
            <a
              href={status.href}
              onClick={(e) => e.preventDefault()}
              className="inline-flex items-center gap-2 hover:text-[var(--k-ink)]"
            >
              <i aria-hidden="true" data-slot="footer-status-dot" />
              {status.label}
            </a>
          )}
        </div>
        {wordmark && <Wordmark>{brand}</Wordmark>}
      </div>
    </BlockRoot>
  );
}

/* ── TemplatePage & TemplateOutline ──────────────────────────────── */

export type TemplateFooter = Omit<ComponentProps<typeof FooterBlock>, "brand" | "className"> & {
  brand?: string;
};

export function TemplatePage({
  brand,
  nav = [],
  signIn,
  primary,
  footer,
  onSelectNav,
  className,
  children,
}: {
  brand: string;
  nav?: readonly BlockNavLink[];
  signIn?: BlockAction;
  primary?: BlockAction;
  footer?: TemplateFooter;
  onSelectNav?: (href: string) => void;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div data-slot="block" className={cn("@container relative", className)}>
      <a
        href={`#${id}-main`}
        onClick={(e) => e.preventDefault()}
        data-slot="skip-link"
      >
        Skip to content
      </a>
      <BlockNav
        brand={brand}
        nav={nav}
        signIn={signIn}
        primary={primary}
        onSelectNav={onSelectNav}
      />
      <main id={`${id}-main`} tabIndex={-1} className="outline-none">
        {children}
      </main>
      {footer && <FooterBlock {...footer} brand={footer.brand ?? brand} />}
    </div>
  );
}

export function TemplateOutline({
  items,
  active,
  onSelect,
  label = "On this page",
  numbered = false,
  className,
}: {
  items: readonly { id: string; title: string }[];
  active: string;
  onSelect: (id: string) => void;
  label?: string;
  numbered?: boolean;
  className?: string;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const renderList = (closeDetails: boolean) => (
    <ol data-slot="template-outline-list" data-numbered={numbered || undefined}>
      {items.map((item, index) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onSelect(item.id);
              if (closeDetails && detailsRef.current) {
                detailsRef.current.open = false;
              }
            }}
          >
            {numbered && <span data-slot="template-outline-number">{index + 1}.</span>}
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav aria-label={label} data-slot="template-outline" className={className}>
      <p data-slot="template-outline-label">{label}</p>
      {renderList(false)}
      <details ref={detailsRef} data-slot="template-outline-fold">
        <summary>{label}</summary>
        {renderList(true)}
      </details>
    </nav>
  );
}

/* ── BlogPostTemplate ────────────────────────────────────────────── */

export type BlogArticleSection = {
  id: string;
  title: string;
  body: ReactNode;
};

export type BlogArticleRelated = {
  title: string;
  href: string;
  category?: string;
  date?: string;
  excerpt?: string;
};

export type BlogArticle = {
  category: string;
  title: string;
  lead: string;
  date: string;
  readingMinutes: number;
  author: { name: string; role: string; href?: string; bio?: string };
  cover?: ReactNode;
  coverTitle?: string;
  coverCaption?: string;
  sections: readonly BlogArticleSection[];
  url?: string;
};

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

export function BlogPostTemplate({
  brand,
  nav,
  signIn,
  primary,
  post,
  related = [],
  next,
  footer,
  onSelectNav,
  onSelectRelated,
  className,
}: {
  brand: string;
  nav?: readonly BlockNavLink[];
  signIn?: BlockAction;
  primary?: BlockAction;
  post: BlogArticle;
  related?: readonly BlogArticleRelated[];
  next?: BlockAction;
  footer?: TemplateFooter;
  onSelectNav?: (href: string) => void;
  onSelectRelated?: (item: BlogArticleRelated) => void;
  className?: string;
}) {
  const [article, setArticle] = useState<HTMLElement | null>(null);
  const progress = useReadingProgress(article);
  const active = useScrollSpy(
    article,
    post.sections.map((section) => section.id),
  );
  const url = post.url ?? "";

  return (
    <TemplatePage
      brand={brand}
      nav={nav}
      signIn={signIn}
      primary={primary}
      footer={footer}
      onSelectNav={onSelectNav}
      className={className}
    >
      <div data-slot="reading-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <article ref={setArticle}>
        <BlockRoot as="div" innerClassName="!pb-10">
          <div data-slot="article-layout">
            <span aria-hidden="true" />
            <header className="grid min-w-0 gap-6">
              <BlockEyebrow className="flex-wrap">
                <span className="whitespace-nowrap">{post.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.date} className="whitespace-nowrap">
                  {formatDate(post.date)}
                </time>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{post.readingMinutes} min read</span>
              </BlockEyebrow>
              <BlockTitle as="h1" size={2} className="max-w-[18ch]">
                {post.title}
              </BlockTitle>
              <BlockLead className="!max-w-[56ch]">{post.lead}</BlockLead>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--k-line)] pt-5">
                <span className="flex items-center gap-3">
                  <CaliperAvatar name={post.author.name} alt="" className="size-10 text-sm" />
                  <span className="grid">
                    <span className="text-sm font-medium">{post.author.name}</span>
                    <span className="text-[13px] text-[var(--k-muted)]">{post.author.role}</span>
                  </span>
                </span>
                {url && (
                  <CopyButton
                    value={url}
                    label="Copy link to this article"
                    display="Link copied"
                    variant="secondary"
                  >
                    <Link2 aria-hidden="true" />
                    Copy link
                  </CopyButton>
                )}
              </div>
            </header>
          </div>
        </BlockRoot>
        {post.cover && (
          <BlockRoot width="default" as="div" innerClassName="!py-0">
            <figure className="m-0 grid gap-3">
              <BlockStage title={post.coverTitle}>{post.cover}</BlockStage>
              {post.coverCaption && (
                <figcaption className="text-[13px] text-[var(--k-muted)]">
                  {post.coverCaption}
                </figcaption>
              )}
            </figure>
          </BlockRoot>
        )}
        <BlockRoot width="default" as="div" innerClassName="!pb-[clamp(48px,7cqi,88px)]">
          <div data-slot="article-layout">
            <TemplateOutline
              items={post.sections}
              active={active}
              onSelect={(id) => goToSection(article, id)}
            />
            <div data-slot="article-body">
              {post.sections.map((section) => (
                <section key={section.id} data-section-id={section.id}>
                  <h2 data-slot="article-heading">
                    {section.title}
                    <a
                      href={`#${section.id}`}
                      data-slot="article-anchor"
                      aria-label={`Link to “${section.title}”`}
                      onClick={(e) => {
                        e.preventDefault();
                        goToSection(article, section.id);
                      }}
                    >
                      <Link2 aria-hidden="true" />
                    </a>
                  </h2>
                  <div data-slot="article-prose">{section.body}</div>
                </section>
              ))}
              <aside data-slot="article-author" aria-label="About the author">
                <CaliperAvatar name={post.author.name} alt="" className="size-14 text-base" />
                <div className="grid gap-1">
                  <p className="m-0 text-[15px] font-medium">
                    {post.author.href ? (
                      <a
                        href={post.author.href}
                        onClick={(e) => e.preventDefault()}
                        className="underline-offset-4 hover:underline"
                      >
                        {post.author.name}
                      </a>
                    ) : (
                      post.author.name
                    )}
                  </p>
                  <p className="m-0 text-[13px] text-[var(--k-muted)]">{post.author.role}</p>
                  {post.author.bio && (
                    <p className="m-0 mt-2 max-w-[56ch] text-[15px] leading-relaxed text-[var(--k-muted)]">
                      {post.author.bio}
                    </p>
                  )}
                </div>
              </aside>
              {next && (
                <a
                  data-slot="article-next"
                  href={next.href ?? "#"}
                  onClick={(e) => {
                    e.preventDefault();
                    next.onClick?.();
                  }}
                >
                  {next.label}
                  <ArrowRight aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </BlockRoot>
      </article>
      {related.length > 0 && (
        <BlockRoot tone="sunken">
          <h2 data-slot="block-title" data-size="3" className="!mb-8">
            Keep reading
          </h2>
          <ul data-slot="article-related">
            {related.slice(0, 3).map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectRelated?.(item);
                  }}
                >
                  {(item.category || item.date) && (
                    <span className="text-[12px] uppercase tracking-[0.08em] text-[var(--k-muted)]">
                      {item.category}
                      {item.category && item.date && " · "}
                      {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
                    </span>
                  )}
                  <span data-slot="article-related-title">{item.title}</span>
                  {item.excerpt && (
                    <span className="text-[15px] leading-relaxed text-[var(--k-muted)]">
                      {item.excerpt}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </BlockRoot>
      )}
    </TemplatePage>
  );
}
