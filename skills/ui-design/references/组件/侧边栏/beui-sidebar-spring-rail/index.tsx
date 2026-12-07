// 来源：https://beui.dev/components/motion/animated-sidebar （https://beui.dev/r/animated-sidebar.json ，演示代码 starc007/ui-components animated-sidebar.preview.tsx），许可证 MIT
// 移植：组件本体照抄进 animated-sidebar.tsx / shared-layout-bg.tsx / ease.ts / i18n.tsx；
// 窄屏判断从媒体查询改成 Provider 的 isMobile 属性（顶部切换「桌面 / 窄屏」演示抽屉），抽屉不再 portal 到 body、不锁 body 滚动，改成框内 absolute；
// ⌘B 从 window 改成只在框内生效；h-svh / min-h-svh 改成填满迷你框；演示内容照官网预览，sm: 断点改成按框宽的容器查询。
import {
  Building2,
  ChevronRight,
  ChevronsUpDown,
  CircleUserRound,
  Command,
  Inbox,
  LayoutGrid,
  ListTodo,
  NotebookTabs,
  PanelLeft,
  Search,
  Sparkles,
  Target,
  Workflow,
  X,
} from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupContent,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarInset,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
  AnimatedSidebarMenuSub,
  AnimatedSidebarMenuSubButton,
  AnimatedSidebarMenuSubItem,
  AnimatedSidebarProvider,
  AnimatedSidebarRail,
  AnimatedSidebarTrigger,
} from "./animated-sidebar";

const destinations = [
  {
    label: "People",
    icon: CircleUserRound,
    children: ["All people", "Recent activity", "Segments"],
  },
  {
    label: "Companies",
    icon: Building2,
  },
  {
    label: "Opportunities",
    icon: Target,
    children: ["Pipeline", "Forecast", "Closed deals"],
  },
  {
    label: "Tasks",
    icon: ListTodo,
  },
  {
    label: "Notes",
    icon: NotebookTabs,
  },
  {
    label: "Workflows",
    icon: Workflow,
    children: ["Automations", "Runs", "Templates"],
  },
  {
    label: "Dashboard",
    icon: LayoutGrid,
  },
] satisfies {
  label: string;
  icon: typeof CircleUserRound;
  children?: string[];
}[];

const VARIANTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏（抽屉）" },
] as const;

function AnimatedSidebarPreview({ isMobile }: { isMobile: boolean }) {
  const [active, setActive] = useState("People");
  const [openSection, setOpenSection] = useState<string | null>(null);

  return (
    <AnimatedSidebarProvider
      isMobile={isMobile}
      className="@container h-full min-h-0 overflow-hidden bg-background"
    >
      <AnimatedSidebar
        ariaLabel="Solace workspace"
        collapsible="icon"
        className="min-h-0"
        panelClassName="h-full border-foreground/[0.08]"
      >
        <AnimatedSidebarHeader className="p-3 pb-2">
          <div className="flex min-h-11 items-center gap-3 overflow-hidden px-2">
            <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-foreground text-background">
              <Command aria-hidden="true" className="size-4" />
            </div>
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[state=collapsed]/sidebar:hidden"
            >
              <span className="truncate text-sm font-semibold text-foreground">
                Acme Inc
              </span>
              <ChevronsUpDown
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            </button>
            <AnimatedSidebarClose
              className={cn(
                "ml-auto text-muted-foreground hover:bg-muted",
                !isMobile && "hidden",
              )}
            >
              <X aria-hidden="true" className="size-4" />
            </AnimatedSidebarClose>
          </div>
        </AnimatedSidebarHeader>

        <AnimatedSidebarContent className="px-2 pt-1">
          <AnimatedSidebarGroup className="pb-2">
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                <AnimatedSidebarMenuItem>
                  <AnimatedSidebarMenuButton
                    icon={<Search className="size-4" />}
                    onSelect={() => setActive("Search")}
                  >
                    Search
                  </AnimatedSidebarMenuButton>
                </AnimatedSidebarMenuItem>
                <AnimatedSidebarMenuItem>
                  <AnimatedSidebarMenuButton
                    icon={<Sparkles className="size-4" />}
                    onSelect={() => setActive("AI Assistant")}
                  >
                    AI Assistant
                  </AnimatedSidebarMenuButton>
                </AnimatedSidebarMenuItem>
                <AnimatedSidebarMenuItem>
                  <AnimatedSidebarMenuButton
                    icon={<Inbox className="size-4" />}
                    badge="4"
                    onSelect={() => setActive("Inbox")}
                  >
                    Inbox
                  </AnimatedSidebarMenuButton>
                </AnimatedSidebarMenuItem>
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>

          <AnimatedSidebarGroup className="pt-1">
            <AnimatedSidebarGroupLabel>Workspaces</AnimatedSidebarGroupLabel>
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                {destinations.map(({ label, icon: Icon, children }) => (
                  <AnimatedSidebarMenuItem key={label}>
                    <AnimatedSidebarMenuButton
                      isActive={
                        active === label || children?.includes(active) === true
                      }
                      ariaExpanded={children ? openSection === label : undefined}
                      icon={<Icon className="size-4" />}
                      onSelect={() => {
                        setOpenSection((current) => {
                          if (!children) {
                            setActive(label);
                            return null;
                          }
                          return current === label ? null : label;
                        });
                      }}
                    >
                      {label}
                    </AnimatedSidebarMenuButton>
                    {children ? (
                      <AnimatedSidebarMenuSub open={openSection === label}>
                        {children.map((child) => (
                          <AnimatedSidebarMenuSubItem key={child}>
                            <AnimatedSidebarMenuSubButton
                              isActive={active === child}
                              onSelect={() => setActive(child)}
                            >
                              {child}
                            </AnimatedSidebarMenuSubButton>
                          </AnimatedSidebarMenuSubItem>
                        ))}
                      </AnimatedSidebarMenuSub>
                    ) : null}
                  </AnimatedSidebarMenuItem>
                ))}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        </AnimatedSidebarContent>

        <AnimatedSidebarFooter className="gap-3 border-none p-3">
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-xl p-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#d5ff66] text-xs font-semibold text-[#172000]">
              AS
            </span>
            <span className="min-w-0 flex-1 group-data-[state=collapsed]/sidebar:hidden">
              <span className="block truncate text-sm font-medium text-foreground">
                Ava Stone
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                ava@solace.app
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground group-data-[state=collapsed]/sidebar:hidden"
            />
          </button>
        </AnimatedSidebarFooter>

        <AnimatedSidebarRail />
      </AnimatedSidebar>

      <AnimatedSidebarInset className="min-h-0 bg-background">
        <header className="flex h-16 shrink-0 items-center gap-3 border-border border-b px-4">
          <AnimatedSidebarTrigger className="text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <PanelLeft aria-hidden="true" className="size-4" />
          </AnimatedSidebarTrigger>
          <div className="h-5 w-px bg-border" />
          <p className="text-sm font-medium text-foreground">{active}</p>
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden p-5 @min-[640px]:p-7">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Wednesday, July 29
            </p>
            <h3 className="mt-2 max-w-md text-xl font-semibold tracking-tight text-foreground @min-[640px]:text-2xl">
              Good morning, Ava.
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Your workspace stays in place while the navigation folds down to a
              focused icon rail.
            </p>
          </div>

          <div className="flex items-end justify-between border-border border-t pt-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Active view
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {active}
              </p>
            </div>
            <p className="hidden text-xs text-muted-foreground @min-[640px]:block">
              Press ⌘B to toggle
            </p>
          </div>
        </div>
      </AnimatedSidebarInset>
    </AnimatedSidebarProvider>
  );
}

export default function Demo() {
  const [v, setV] = useState<(typeof VARIANTS)[number]["key"]>("desktop");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {v === "desktop" ? (
          <AnimatedSidebarPreview key="desktop" isMobile={false} />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted/40 p-4">
            <div className="relative h-full w-[390px] overflow-hidden rounded-[1.75rem] border bg-background shadow-sm">
              <AnimatedSidebarPreview key="mobile" isMobile />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
