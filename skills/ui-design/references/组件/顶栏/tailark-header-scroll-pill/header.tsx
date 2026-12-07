// 来源：https://github.com/tailark/blocks/blob/main/registry/bases/radix/veil/blocks/hero-section/two/header.tsx ，许可证 MIT（tailark/blocks）
// 移植：useScroll 从监听 window 改成监听迷你框里的滚动容器（新增 containerRef 参数）；
// useMedia('(min-width: 64rem)') 改成量滚动容器的宽度；lg: / md: / sm: 断点改成按框宽的容器查询（@5xl: / @3xl: / @min-[40rem]:）；
// nav 的 fixed 交给外层（迷你框里的 sticky 壳）；next/link 换成 a；var(--color-card) 改成本工程的 var(--card)。
import { ChevronRight, Menu, X } from "lucide-react";
import React from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { Button } from "./button";

const menuItems = [
  { name: "Features", href: "#link" },
  { name: "Pricing", href: "#link" },
  { name: "Company", href: "#link" },
];

/** 代替原作的 useMedia：按容器宽度判断，而不是浏览器窗口 */
function useContainerMinWidth(ref: React.RefObject<HTMLElement | null>, min: number) {
  const [matches, setMatches] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setMatches(entry.contentRect.width >= min));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, min]);
  return matches;
}

export const HeroHeader = ({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) => {
  const [menuState, setMenuState] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { scrollY } = useScroll({ container: containerRef });
  const isLarge = useContainerMinWidth(containerRef, 1024);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 75);
  });

  return (
    <header>
      <nav data-state={menuState && "active"} className="z-20 w-full">
        <div className="mx-auto max-w-7xl px-6">
          <div className="relative flex flex-wrap items-center justify-between gap-6 py-6 @5xl:gap-0">
            <div className={cn("flex justify-between gap-6 duration-200 @max-5xl:w-full", isScrolled && "@5xl:blur-xs @5xl:opacity-0")}>
              <div className="hidden size-fit @5xl:block">
                <NavItems />
              </div>
              <a href="/" aria-label="home" className="flex items-center space-x-2 @5xl:hidden">
                <Logo />
              </a>

              <button
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState == true ? "Close Menu" : "Open Menu"}
                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 @5xl:hidden"
              >
                <Menu className="in-data-[state=active]:rotate-180 in-data-[state=active]:scale-0 in-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                <X className="in-data-[state=active]:rotate-0 in-data-[state=active]:scale-100 in-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
              </button>
            </div>

            {isLarge && <FloatingNavPill isScrolled={isScrolled} />}

            <div className="bg-card ring-border in-data-[state=active]:block @5xl:in-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl p-6 shadow-2xl shadow-zinc-300/20 ring-1 @3xl:flex-nowrap @5xl:m-0 @5xl:flex @5xl:w-fit @5xl:gap-6 @5xl:space-y-0 @5xl:bg-transparent @5xl:p-0 @5xl:shadow-none @5xl:ring-transparent dark:shadow-none dark:@5xl:bg-transparent">
              <div className="@5xl:hidden">
                <NavItems />
              </div>
              <div className={cn("flex w-full flex-col space-y-3 duration-200 @min-[40rem]:flex-row @min-[40rem]:gap-3 @min-[40rem]:space-y-0 @3xl:w-fit", isScrolled && "@5xl:blur-xs @5xl:opacity-0")}>
                <Button asChild variant="ghost" size="sm">
                  <a href="#">
                    <span>Login</span>
                  </a>
                </Button>
                <Button asChild size="sm">
                  <a href="#">
                    <span>Sign Up</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

const NavItems = () => {
  return (
    <ul className="flex gap-1 @max-5xl:flex-col">
      {menuItems.map((item, index) => (
        <li key={index}>
          <Button asChild variant="ghost" size="sm" className="w-full @max-5xl:h-12 @max-5xl:justify-start @max-5xl:text-lg">
            <a href={item.href} className="text-base">
              <span>{item.name}</span>
            </a>
          </Button>
        </li>
      ))}
    </ul>
  );
};

const FloatingNavPill = ({ isScrolled }: { isScrolled: boolean }) => {
  return (
    <motion.div
      animate={{
        gap: isScrolled ? "1rem" : "0rem",
        background: isScrolled ? "var(--card)" : "transparent",
      }}
      transition={{ duration: 0.5, type: "spring", bounce: 0.1 }}
      className={cn("absolute inset-0 z-50 m-auto flex size-fit h-11 items-center rounded-lg transition-colors duration-500", isScrolled && "ring-border shadow-foreground/6.5 shadow-lg ring-1 backdrop-blur")}
    >
      <a href="/" aria-label="home" className="px-3.5">
        <Logo />
      </a>
      <AnimatePresence initial={false}>
        {isScrolled && (
          <motion.div
            initial={{ opacity: 0, x: -156, scale: 0.8, filter: "blur(4px)", width: 0 }}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
              filter: "blur(0px)",
              width: "auto",
            }}
            exit={{ opacity: 0, x: -156, scale: 0.8, filter: "blur(4px)", width: 0 }}
            transition={{ duration: 0.5, type: "spring", bounce: 0.1 }}
            className="flex origin-left items-center overflow-hidden rounded-full"
          >
            <>
              <NavItems />
              <Button asChild size="sm" className="mx-2 gap-1 pr-1">
                <a href="#">
                  <span>Get started</span>
                  <ChevronRight className="opacity-50" />
                </a>
              </Button>
            </>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
