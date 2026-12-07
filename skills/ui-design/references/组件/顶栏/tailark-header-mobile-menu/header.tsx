// 来源：https://github.com/tailark/blocks/blob/main/registry/bases/radix/dusk/blocks/hero-section/one/header.tsx ，许可证 MIT（tailark/blocks）
// 移植：lg: / md: / sm: 断点改成按框宽的容器查询（@5xl: / @3xl: / @min-[40rem]:）；fixed 改成迷你框内 absolute，
// 菜单打开时 bottom-0 撑满的是迷你框；锁滚动从给 <html> 加 overflow-hidden 改成由外层锁住框里的滚动容器（onMenuChange 回调）；
// 顶栏压在滚动容器上面，滚轮落在顶栏上时转交给滚动容器（原作 fixed 在页面上天然如此）；next/link 换成 a。
import React from "react";
import { X } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "./button";

const menuItems = [
  { name: "Product", href: "#link" },
  { name: "Solutions", href: "#link" },
  { name: "Pricing", href: "#link" },
  { name: "Company", href: "#link" },
];

export const HeroHeader = ({
  onMenuChange,
  onWheelOutside,
}: {
  onMenuChange?: (open: boolean) => void;
  onWheelOutside?: (deltaY: number) => void;
}) => {
  const [menuState, setMenuState] = React.useState(false);

  React.useEffect(() => {
    onMenuChange?.(menuState);
  }, [menuState, onMenuChange]);

  return (
    <header>
      <nav
        data-state={menuState && "active"}
        onWheel={(e) => {
          if (!menuState) onWheelOutside?.(e.deltaY);
        }}
        className="bg-background absolute inset-x-0 top-0 z-20 w-full border-b @max-5xl:data-[state=active]:bottom-0"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="relative flex flex-wrap items-center justify-between py-4 @max-5xl:gap-6">
            <div className="flex w-full justify-between @5xl:w-auto">
              <a href="/" aria-label="home" className="flex items-center space-x-2">
                <Logo uniColor />
              </a>

              <button
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState == true ? "Close Menu" : "Open Menu"}
                className="relative z-20 block cursor-pointer after:absolute after:-inset-4 @5xl:hidden"
              >
                <div
                  aria-hidden
                  className="in-data-[state=active]:rotate-180 in-data-[state=active]:scale-0 in-data-[state=active]:opacity-0 size-4.5 m-auto flex flex-col items-center justify-center gap-[7px] duration-200"
                >
                  <span className="bg-foreground h-0.5 w-full rounded-full" />
                  <span className="bg-foreground h-0.5 w-full rounded-full" />
                </div>

                <X className="in-data-[state=active]:rotate-0 in-data-[state=active]:scale-100 in-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 translate-x-[-3px] -rotate-180 scale-0 opacity-0 duration-200" />
              </button>
            </div>

            <div className="absolute inset-0 m-auto size-fit @max-5xl:hidden">
              <ul className="flex gap-8 text-sm">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <a href={item.href} className="text-muted-foreground hover:text-accent-foreground block duration-150">
                      <span>{item.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="in-data-[state=active]:block @5xl:in-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end @max-5xl:space-y-8 @3xl:flex-nowrap @5xl:m-0 @5xl:flex @5xl:w-fit @5xl:gap-6">
              <div className="@5xl:hidden">
                <ul>
                  {menuItems.map((item, index) => (
                    <li key={index}>
                      <a href={item.href} className="text-foreground block py-3 text-2xl font-medium">
                        <span>{item.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex w-full flex-col space-y-3 @min-[40rem]:flex-row @min-[40rem]:gap-3 @min-[40rem]:space-y-0 @3xl:w-fit">
                <Button asChild size="sm" variant="outline">
                  <a href="#">Login</a>
                </Button>
                <Button asChild size="sm">
                  <a href="#">Get Started</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
