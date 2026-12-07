import { ArrowRight, Check, Menu, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type BlockAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

export type BlockNavLink = { label: string; href: string; current?: boolean };
export type BlockFooterColumn = {
  title: string;
  links: readonly { label: string; href: string }[];
};

export function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      node.scrollHeight >= node.clientHeight
    ) {
      return node;
    }
  }
  return null;
}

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
  return (
    <Tag
      data-slot="block-title"
      data-size={size}
      className={className}
      {...props}
    />
  );
}

export function BlockLead({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="block-lead" className={className} {...props} />;
}

export function BlockButton({
  action,
  kind = "primary",
  arrow = false,
  link: Link = "a",
  onNavigate,
}: {
  action: BlockAction;
  kind?: "primary" | "secondary";
  arrow?: boolean;
  link?: ElementType;
  onNavigate?: (label: string, href: string) => void;
}) {
  const shared = { "data-slot": "block-button", "data-kind": kind } as const;
  const content = (
    <>
      {action.label}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          data-slot="block-button-arrow"
          className="size-4"
        />
      )}
    </>
  );
  return action.href ? (
    <Link
      href={action.href}
      onClick={(e: React.MouseEvent) => {
        if (onNavigate || action.onClick) {
          e.preventDefault();
          action.onClick?.();
          if (action.href) onNavigate?.(action.label, action.href);
        }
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

export function BlockActions({
  primary,
  secondary,
  className,
  block = false,
  onNavigate,
}: {
  primary?: BlockAction;
  secondary?: BlockAction;
  className?: string;
  block?: boolean;
  onNavigate?: (label: string, href: string) => void;
}) {
  if (!primary && !secondary) return null;
  return (
    <div
      data-slot="block-actions"
      className={cn(
        "flex flex-wrap gap-3",
        block && "@max-[520px]:grid @max-[520px]:grid-cols-1",
        className,
      )}
    >
      {primary && (
        <BlockButton
          action={primary}
          kind="primary"
          arrow
          onNavigate={onNavigate}
        />
      )}
      {secondary && (
        <BlockButton
          action={secondary}
          kind="secondary"
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}

const folds = {
  860: { nav: "@[860px]:block", row: "@[860px]:flex", menu: "@[860px]:hidden" },
  1180: {
    nav: "@[1180px]:block",
    row: "@[1180px]:flex",
    menu: "@[1180px]:hidden",
  },
};

export function BlockNav({
  brand,
  brandHref = "/",
  brandLabel,
  logo,
  nav = [],
  signIn,
  primary,
  aside,
  link: Link = "a",
  foldAt = 860,
  className,
  onNavigate,
}: {
  brand: string;
  brandHref?: string;
  brandLabel?: string;
  logo?: ReactNode;
  nav?: readonly BlockNavLink[];
  signIn?: BlockAction;
  primary?: BlockAction;
  aside?: ReactNode;
  link?: ElementType;
  foldAt?: keyof typeof folds;
  className?: string;
  onNavigate?: (label: string, href: string) => void;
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
    const root = scrollParent(top);
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry!.isIntersecting),
      { root },
    );
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={sentinel}
        aria-hidden="true"
        className="absolute top-0 h-px w-px"
      />
      <header
        data-slot="site-header"
        data-scrolled={scrolled || undefined}
        className={cn("sticky top-0 z-20", className)}
      >
        <div data-slot="block-nav-row">
          <Link
            href={brandHref}
            aria-label={brandLabel}
            data-slot="block-nav-brand"
            onClick={(e: React.MouseEvent) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(brand, brandHref);
              }
            }}
            className={cn(logo && "inline-flex items-center gap-2.5")}
          >
            {logo}
            {brand}
          </Link>
          {nav.length > 0 && (
            <nav aria-label="Site" className={cn("hidden", fold.nav)}>
              <ul data-slot="block-nav-list">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={item.current ? "page" : undefined}
                      data-slot="block-nav-link"
                      onClick={(e: React.MouseEvent) => {
                        if (onNavigate) {
                          e.preventDefault();
                          onNavigate(item.label, item.href);
                        }
                      }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <span className={cn("ml-auto hidden items-center gap-2", fold.row)}>
            {aside}
            {signIn && (
              <BlockButton
                action={signIn}
                kind="secondary"
                link={Link}
                onNavigate={onNavigate}
              />
            )}
            {primary && (
              <BlockButton
                action={primary}
                link={Link}
                onNavigate={onNavigate}
              />
            )}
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
            "absolute inset-x-0 top-full grid gap-1 border-x border-b border-border bg-[var(--elevated-glass)] px-5 pt-2 pb-6 backdrop-blur-[20px] backdrop-saturate-[1.4] [box-shadow:var(--shadow-overlay),inset_0_1px_0_var(--edge-light)]",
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
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              onClick={(e: React.MouseEvent) => {
                setMenu(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(item.label, item.href);
                }
              }}
              className="flex h-12 items-center border-b border-[var(--k-line)] text-[17px]"
            >
              {item.label}
            </Link>
          ))}
          {menu && aside && (
            <div className="mt-4 flex flex-wrap items-center gap-2">{aside}</div>
          )}
          <span className="mt-4 grid gap-2">
            {signIn && (
              <BlockButton
                action={signIn}
                kind="secondary"
                link={Link}
                onNavigate={onNavigate}
              />
            )}
            {primary && (
              <BlockButton
                action={primary}
                link={Link}
                onNavigate={onNavigate}
              />
            )}
          </span>
        </div>
      </header>
    </>
  );
}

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
      if (Math.abs(next - size) >= 1) {
        node.style.setProperty("--wordmark-size", `${next}px`);
      }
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
  onNavigate,
}: {
  brand: string;
  tagline?: string;
  columns: readonly BlockFooterColumn[];
  newsletter?: {
    label: string;
    note?: string;
    onSubmit?: (email: string) => void | Promise<void>;
  };
  legal?: ReactNode;
  status?: { label: string; href: string };
  wordmark?: boolean;
  className?: string;
  onNavigate?: (label: string, href: string) => void;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "done">(
    "idle",
  );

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
    <BlockRoot
      as="footer"
      tone="sunken"
      className={className}
      innerClassName="!pb-0"
    >
      <div
        data-slot="footer-block"
        className="grid gap-[clamp(32px,4cqi,56px)]"
      >
        <div className="grid gap-10 @[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div className="grid content-start gap-5">
            <p data-slot="footer-brand">{brand}</p>
            {tagline && (
              <p className="max-w-[36ch] text-[14px] leading-6 text-[var(--k-muted)]">
                {tagline}
              </p>
            )}
            {newsletter &&
              (state === "done" ? (
                <p role="status" className="flex items-center gap-2 text-[14px]">
                  <Check
                    aria-hidden="true"
                    className="size-4 text-[var(--k-hi)]"
                  />
                  Check {email.trim()} to confirm.
                </p>
              ) : (
                <form
                  noValidate
                  onSubmit={submit}
                  className="grid max-w-[380px] gap-2"
                >
                  <label htmlFor={`${id}-email`} className="text-sm font-medium">
                    {newsletter.label}
                  </label>
                  <div
                    data-slot="footer-field"
                    data-invalid={state === "invalid" || undefined}
                  >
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
                      aria-label={
                        state === "busy" ? "Subscribing" : "Subscribe"
                      }
                    >
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  <p
                    id={`${id}-note`}
                    role={state === "invalid" ? "alert" : undefined}
                    className={cn(
                      "min-h-5 text-[13px]",
                      state === "invalid"
                        ? "text-[var(--k-danger)]"
                        : "text-[var(--k-muted)]",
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
            className="grid grid-cols-2 gap-x-6 gap-y-8 @[640px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
            style={{ ["--cols" as string]: Math.min(columns.length, 4) }}
          >
            {columns.map((column) => (
              <div key={column.title} className="grid content-start gap-3">
                <h2 data-slot="footer-heading">{column.title}</h2>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        data-slot="footer-block-link"
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault();
                            onNavigate(link.label, link.href);
                          }
                        }}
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
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[var(--k-line-strong)] pt-5 text-[13px] text-[var(--k-muted)]">
          {legal && <div>{legal}</div>}
          {status && (
            <a
              href={status.href}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate(status.label, status.href);
                }
              }}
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

export type TemplateFooter = Omit<
  ComponentProps<typeof FooterBlock>,
  "brand" | "className" | "onNavigate"
> & { brand?: string };

export function TemplatePage({
  brand,
  nav = [],
  signIn,
  primary,
  footer,
  className,
  onNavigate,
  children,
}: {
  brand: string;
  nav?: readonly BlockNavLink[];
  signIn?: BlockAction;
  primary?: BlockAction;
  footer?: TemplateFooter;
  className?: string;
  onNavigate?: (label: string, href: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div data-slot="block" className={cn("@container relative", className)}>
      <a href={`#${id}-main`} data-slot="skip-link">
        Skip to content
      </a>
      <BlockNav
        brand={brand}
        nav={nav}
        signIn={signIn}
        primary={primary}
        onNavigate={onNavigate}
      />
      <main id={`${id}-main`} tabIndex={-1} className="outline-none">
        {children}
      </main>
      {footer && (
        <FooterBlock
          {...footer}
          brand={footer.brand ?? brand}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
