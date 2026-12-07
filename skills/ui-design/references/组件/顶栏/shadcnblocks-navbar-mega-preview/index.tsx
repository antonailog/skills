// 自建仿制：参考 https://www.shadcnblocks.com/block/navbar8，不是原作代码
// 实现要点：固定顶栏在顶部透明、滚过阈值后切换实底与底边线；Products / Company 两个大菜单采用「左方预览图 + 右带说明链接列表」，悬停或聚焦不同链接时左侧预览图交叉淡入淡出切换；窄屏视图提供全高 primary 深色抽屉菜单（PRODUCTS / COMPANY / COMMUNITY / SOCIAL）。
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  BrandCubeLogo,
  PreviewIllustration,
  type PreviewKey,
} from "./preview-art";

interface MegaMenuItem {
  id: PreviewKey;
  title: string;
  description: string;
  href: string;
}

interface MegaMenuGroup {
  key: "products" | "company";
  label: string;
  heading: string;
  items: MegaMenuItem[];
}

const MEGA_MENUS: Record<"products" | "company", MegaMenuGroup> = {
  products: {
    key: "products",
    label: "Products",
    heading: "Products",
    items: [
      {
        id: "blog",
        title: "Company Blog",
        description: "Explore the latest insights and updates",
        href: "#company-blog",
      },
      {
        id: "platform",
        title: "Our Platform",
        description: "Innovative tools to empower your workflow",
        href: "#our-platform",
      },
      {
        id: "careers",
        title: "Careers at Our Company",
        description: "Discover open roles and our workplace culture",
        href: "#careers",
      },
      {
        id: "support",
        title: "Customer Support",
        description: "Reach out or browse community help articles",
        href: "#customer-support",
      },
      {
        id: "docs",
        title: "Product Documentation",
        description: "In-depth guides, references, and API docs",
        href: "#product-docs",
      },
    ],
  },
  company: {
    key: "company",
    label: "Company",
    heading: "Company",
    items: [
      {
        id: "about",
        title: "About Our Team",
        description: "Learn more about our mission and values",
        href: "#about-team",
      },
      {
        id: "help",
        title: "Help & Support Center",
        description: "Search our help center for quick answers",
        href: "#help-center",
      },
      {
        id: "news",
        title: "Latest News",
        description: "Stay up to date with product announcements",
        href: "#latest-news",
      },
    ],
  },
};

const COMMUNITY_LINKS = [
  { label: "Forum", href: "#forum" },
  { label: "Slack Group", href: "#slack" },
  { label: "Contributors", href: "#contributors" },
  { label: "Meetups", href: "#meetups" },
];

const SOCIAL_LINKS = [
  { label: "Linkedin", href: "#linkedin" },
  { label: "Twitter", href: "#twitter" },
  { label: "Facebook", href: "#facebook" },
];

const VARIANTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const;

export default function Demo() {
  const [viewport, setViewport] = useState<(typeof VARIANTS)[number]["key"]>("desktop");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={viewport} onChange={setViewport} />
      <div
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.preventDefault();
        }}
      >
        {viewport === "desktop" ? (
          <NavbarShowcase key="desktop" isMobileFrame={false} />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted/40 p-4">
            <div className="relative h-full w-[390px] overflow-hidden rounded-[1.75rem] border bg-background shadow-sm">
              <NavbarShowcase key="mobile" isMobileFrame />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NavbarShowcase({ isMobileFrame }: { isMobileFrame: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navAreaRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<"products" | "company" | null>(null);
  const [hoveredItem, setHoveredItem] = useState<PreviewKey>("blog");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [lastClicked, setLastClicked] = useState<string | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      setScrolled(el.scrollTop > 16);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (navAreaRef.current && !navAreaRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [openMenu]);

  const handleOpenMenu = (menuKey: "products" | "company") => {
    clearCloseTimer();
    if (openMenu !== menuKey) {
      setOpenMenu(menuKey);
      setHoveredItem(MEGA_MENUS[menuKey].items[0].id);
    }
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  };

  const handleToggleMenu = (menuKey: "products" | "company") => {
    clearCloseTimer();
    if (openMenu === menuKey) {
      setOpenMenu(null);
    } else {
      setOpenMenu(menuKey);
      setHoveredItem(MEGA_MENUS[menuKey].items[0].id);
    }
  };

  const activeGroup = openMenu ? MEGA_MENUS[openMenu] : null;
  const activeItem =
    activeGroup?.items.find((item) => item.id === hoveredItem) ??
    activeGroup?.items[0] ??
    null;

  return (
    <div className="relative h-full w-full">
      <div
        ref={scrollRef}
        className="@container absolute inset-0 overflow-x-hidden overflow-y-auto"
      >
        {/* 顶栏占位零高度 sticky 壳，使顶栏覆盖在首屏之上，滚轮悬停顶栏也能滚动内容 */}
        <div className="sticky top-0 z-30 h-0">
          <header
            ref={navAreaRef}
            onMouseLeave={handleScheduleClose}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpenMenu(null);
                setMobileSheetOpen(false);
              }
            }}
            className={cn(
              "relative w-full transition-[background-color,border-color,box-shadow] duration-200",
              scrolled || openMenu
                ? "border-b border-border bg-background/95 shadow-xs backdrop-blur-md"
                : "border-b border-transparent bg-transparent",
            )}
          >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 @min-[48rem]:px-8">
              {/* Brand */}
              <a
                href="#top"
                onClick={() => {
                  setOpenMenu(null);
                  setLastClicked("Shadcnblocks.com");
                  scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
              >
                <BrandCubeLogo className="size-7 shrink-0" />
                {!isMobileFrame && (
                  <span className="hidden text-base font-semibold tracking-tight @min-[48rem]:inline">
                    Shadcnblocks.com
                  </span>
                )}
              </a>

              {/* Desktop Center Navigation */}
              {!isMobileFrame && (
                <nav
                  aria-label="Primary Navigation"
                  className="hidden items-center gap-1 @min-[48rem]:flex"
                >
                  {(["products", "company"] as const).map((key) => {
                    const group = MEGA_MENUS[key];
                    const isOpen = openMenu === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        onMouseEnter={() => handleOpenMenu(key)}
                        onClick={() => handleToggleMenu(key)}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium transition-colors",
                          isOpen
                            ? "bg-muted text-foreground"
                            : "text-foreground/90 hover:bg-muted/70 hover:text-foreground",
                        )}
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={cn(
                            "size-3.5 text-muted-foreground transition-transform duration-200",
                            isOpen && "rotate-180 text-foreground",
                          )}
                        />
                      </button>
                    );
                  })}
                  <a
                    href="#contact"
                    onMouseEnter={handleScheduleClose}
                    onClick={() => {
                      setOpenMenu(null);
                      setLastClicked("Contact");
                    }}
                    className="inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium text-foreground/90 transition-colors hover:bg-muted/70 hover:text-foreground"
                  >
                    Contact
                  </a>
                </nav>
              )}

              {/* Right Auth Actions + Mobile Hamburger */}
              <div className="flex items-center gap-2 @min-[48rem]:gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 px-3 text-sm font-medium"
                  onClick={() => {
                    setOpenMenu(null);
                    setLastClicked("Log in");
                  }}
                >
                  Log in
                </Button>
                <Button
                  size="sm"
                  className="h-9 rounded-md px-4 text-sm font-medium"
                  onClick={() => {
                    setOpenMenu(null);
                    setLastClicked("Sign up");
                  }}
                >
                  Sign up
                </Button>
                {isMobileFrame && (
                  <button
                    type="button"
                    aria-label="Open menu"
                    aria-expanded={mobileSheetOpen}
                    onClick={() => setMobileSheetOpen(true)}
                    className="ml-1 inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
                  >
                    <Menu className="size-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Mega Menu Dropdown Panel */}
            <AnimatePresence>
              {!isMobileFrame && activeGroup && activeItem && (
                <motion.div
                  key="mega-menu-panel"
                  initial={{ opacity: 0, y: -6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={clearCloseTimer}
                  onMouseLeave={handleScheduleClose}
                  className="pointer-events-auto absolute top-full left-1/2 z-40 mt-0 w-[min(700px,calc(100%-2rem))] -translate-x-1/2 pt-1.5"
                >
                  <div className="overflow-hidden rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg">
                    <div className="grid grid-cols-[276px_1fr] items-start gap-5">
                      {/* Left: Square Preview Image with Cross-fade */}
                      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted/70">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.div
                            key={activeItem.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.03 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="absolute inset-0 flex items-center justify-center p-6"
                          >
                            <PreviewIllustration previewKey={activeItem.id} />
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {/* Right: Heading + Link List */}
                      <div className="flex flex-col py-1">
                        <p className="px-3 pb-2 text-sm font-semibold text-foreground">
                          {activeGroup.heading}
                        </p>
                        <ul className="flex flex-col gap-0.5">
                          {activeGroup.items.map((item) => (
                            <li key={item.id}>
                              <a
                                href={item.href}
                                onMouseEnter={() => setHoveredItem(item.id)}
                                onFocus={() => setHoveredItem(item.id)}
                                onClick={() => {
                                  setLastClicked(item.title);
                                  setOpenMenu(null);
                                }}
                                className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/85 focus-visible:bg-muted/85"
                              >
                                <div className="text-sm font-semibold leading-snug text-foreground">
                                  {item.title}
                                </div>
                                <div className="mt-0.5 text-sm leading-snug text-muted-foreground">
                                  {item.description}
                                </div>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>
        </div>

        {/* Demo Page Content: Hero with subtle tinted backdrop so transparent -> solid scroll transition is obvious */}
        <main>
          <section className="relative overflow-hidden bg-gradient-to-b from-muted/75 via-muted/30 to-background px-6 pt-28 pb-20 @min-[48rem]:px-10 @min-[48rem]:pt-32 @min-[48rem]:pb-24">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.14] dark:opacity-[0.16]"
              style={{
                backgroundImage:
                  "radial-gradient(circle, currentColor 1px, transparent 1px)",
                backgroundSize: "22px 22px",
                maskImage: "linear-gradient(to bottom, black 55%, transparent 100%)",
              }}
            />
            <div className="relative mx-auto max-w-2xl text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
                <span
                  className={cn(
                    "size-1.5 rounded-full transition-colors",
                    scrolled ? "bg-emerald-500" : "bg-amber-500",
                  )}
                />
                {scrolled
                  ? "顶栏状态：已滚动（实底 + 底边线）"
                  : "顶栏状态：顶部透明（向下滚动观察变化）"}
              </div>
              <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground @min-[48rem]:text-4xl">
                Build interfaces with interactive mega navigation
              </h1>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground @min-[48rem]:text-base">
                悬停上方 Products 或 Company 打开大菜单，在右侧链接间移动鼠标即可观察左侧预览图淡入淡出切换；向下滚动此页面查看顶栏从透明转为实底。
              </p>
              {lastClicked && (
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1 text-xs text-muted-foreground shadow-2xs">
                  已点击：<span className="font-medium text-foreground">{lastClicked}</span>
                </div>
              )}
            </div>
          </section>

          <section className="mx-auto max-w-5xl px-6 py-12 @min-[48rem]:px-10">
            <div className="grid gap-4 @min-[40rem]:grid-cols-3">
              {[
                {
                  title: "Image Swap Mega Menu",
                  desc: "Left square preview cross-fades cleanly as pointer moves across links.",
                },
                {
                  title: "Scroll-Aware Surface",
                  desc: "Starts transparent over the hero and gains a solid backdrop once scrolled.",
                },
                {
                  title: "Full-Height Mobile Sheet",
                  desc: "Switch to narrow viewport to inspect the dark primary full-screen drawer.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-border bg-card p-5 text-card-foreground"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">{card.title}</h2>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4 pb-12">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex flex-col gap-2 rounded-xl border border-border/70 bg-muted/25 p-5"
                >
                  <div className="h-3 w-36 rounded-full bg-muted" />
                  <div className="h-2.5 w-full max-w-lg rounded-full bg-muted/80" />
                  <div className="h-2.5 w-2/3 max-w-md rounded-full bg-muted/60" />
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Mobile Full-Height Primary Sheet (scoped inside the Demo frame, not window portal) */}
      <AnimatePresence>
        {isMobileFrame && mobileSheetOpen && (
          <motion.aside
            key="mobile-primary-sheet"
            role="dialog"
            aria-modal="false"
            aria-label="Mobile Navigation"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-40 flex flex-col overflow-y-auto bg-primary text-primary-foreground"
          >
            {/* Top-right circular close button */}
            <div className="sticky top-0 flex justify-end px-5 pt-4 pb-1">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileSheetOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground transition-colors hover:bg-primary-foreground/25"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between px-7 pt-2 pb-6">
              <div>
                {/* PRODUCTS */}
                <div>
                  <p className="mb-2.5 text-[11px] font-medium tracking-wider text-primary-foreground/45 uppercase">
                    PRODUCTS
                  </p>
                  <ul className="flex flex-col gap-2">
                    {MEGA_MENUS.products.items.map((item) => (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          onClick={() => {
                            setLastClicked(item.title);
                            setMobileSheetOpen(false);
                          }}
                          className="block text-lg font-semibold tracking-tight text-primary-foreground transition-opacity hover:opacity-75"
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* COMPANY + COMMUNITY 2-column grid */}
                <div className="mt-6 grid grid-cols-2 gap-6">
                  <div>
                    <p className="mb-2.5 text-[11px] font-medium tracking-wider text-primary-foreground/45 uppercase">
                      COMPANY
                    </p>
                    <ul className="flex flex-col gap-2">
                      {MEGA_MENUS.company.items.map((item) => (
                        <li key={item.id}>
                          <a
                            href={item.href}
                            onClick={() => {
                              setLastClicked(item.title);
                              setMobileSheetOpen(false);
                            }}
                            className="block text-sm font-medium leading-snug text-primary-foreground/95 transition-opacity hover:opacity-70"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-2.5 text-[11px] font-medium tracking-wider text-primary-foreground/45 uppercase">
                      COMMUNITY
                    </p>
                    <ul className="flex flex-col gap-2">
                      {COMMUNITY_LINKS.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            onClick={() => {
                              setLastClicked(link.label);
                              setMobileSheetOpen(false);
                            }}
                            className="block text-sm font-medium leading-snug text-primary-foreground/95 transition-opacity hover:opacity-70"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* SOCIAL */}
              <div className="mt-6">
                <p className="mb-2 text-[11px] font-medium tracking-wider text-primary-foreground/45 uppercase">
                  SOCIAL
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={() => {
                        setLastClicked(link.label);
                        setMobileSheetOpen(false);
                      }}
                      className="text-xs font-medium text-primary-foreground/90 transition-opacity hover:opacity-70"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
