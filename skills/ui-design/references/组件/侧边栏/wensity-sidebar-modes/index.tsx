// 来源：https://ui.wensity.com/primitives/sidebar （https://ui.wensity.com/r/sidebar.json），许可证 MIT
// 移植：组件本体 sidebar.tsx 照抄，framer-motion 改 motion/react；registry 的 cssVars / css（--primitive-* 令牌、data-surface、data-carve）收进同目录 css，限定在本 Demo 的框里。
// 仓库没存示例代码，五个模式的内容照官网页上的 examples/sidebar-*.tsx 和 Usage 示例原样搭；条目加了本地 state，点哪个哪个变成当前项（原示例的 active 写死），好看高亮滑动。
// 右侧主内容区是占位：标题 + 几张卡片，可拖宽时能看出内容跟着重排。字体原作用站点自带的 Satoshi，这里退到系统字体。
import {
  IconBell,
  IconBox,
  IconChartAreaLine,
  IconFolders,
  IconInbox,
  IconLayoutDashboard,
  IconRocket,
  IconSettings,
  IconShield,
  IconUsers,
} from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarNav,
  SidebarNested,
  SidebarSection,
  SidebarToggle,
} from "./sidebar";
import "./wensity-sidebar-modes.css";

const VARIANTS = [
  { key: "collapsible", label: "可折叠" },
  { key: "default", label: "固定 · 嵌套分组" },
  { key: "icon-rail", label: "纯图标栏" },
  { key: "floating", label: "浮动" },
  { key: "resizable", label: "可拖宽" },
] as const;

type Mode = (typeof VARIANTS)[number]["key"];

const icon = (Icon: typeof IconInbox) => <Icon className="size-[18px]" />;

function Main({ title }: { title: string }) {
  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-hidden p-6 text-[var(--foreground)]">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Content</p>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-24 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
          />
        ))}
      </div>
    </main>
  );
}

/** Usage 示例（官网顶部那个）：collapsible，width 240 */
function CollapsibleDemo() {
  const [active, setActive] = useState("Dashboard");
  const items = [
    { label: "Dashboard", icon: IconLayoutDashboard },
    { label: "Analytics", icon: IconChartAreaLine },
    { label: "Settings", icon: IconSettings },
  ];
  return (
    <>
      <Sidebar variant="collapsible" width={240} aria-label="Main navigation">
        <SidebarHeader>
          <span className="text-sm font-semibold">Acme Inc</span>
          <SidebarToggle className="ml-auto" />
        </SidebarHeader>
        <SidebarNav>
          <SidebarSection label="Workspace">
            {items.map(({ label, icon: Icon }) => (
              <SidebarItem
                key={label}
                icon={icon(Icon)}
                active={active === label}
                onClick={() => setActive(label)}
              >
                {label}
              </SidebarItem>
            ))}
          </SidebarSection>
        </SidebarNav>
        <SidebarFooter>
          <span className="text-xs text-muted-foreground">jordan@acme.com</span>
        </SidebarFooter>
      </Sidebar>
      <Main title={active} />
    </>
  );
}

/** examples/sidebar-nested.tsx：默认（固定）variant，width 230 */
function NestedDemo() {
  const [active, setActive] = useState("API Keys");
  const groups = [
    { label: "Deployments", icon: IconRocket, items: ["Production", "Staging"] },
    {
      label: "Security",
      icon: IconShield,
      items: ["API Keys", "Audit Log", "Single Sign-On"],
    },
  ];
  return (
    <>
      <Sidebar width={230}>
        <SidebarNav>
          <SidebarSection label="Platform">
            {groups.map((g) => (
              <SidebarNested
                key={g.label}
                icon={icon(g.icon)}
                label={g.label}
                defaultOpen
                active={g.items.includes(active)}
              >
                {g.items.map((item) => (
                  <SidebarItem
                    key={item}
                    active={active === item}
                    onClick={() => setActive(item)}
                  >
                    {item}
                  </SidebarItem>
                ))}
              </SidebarNested>
            ))}
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
      <Main title={active} />
    </>
  );
}

/** examples/sidebar-icon-rail.tsx */
function IconRailDemo() {
  const [active, setActive] = useState("Dashboard");
  const items = [
    { label: "Dashboard", icon: IconLayoutDashboard },
    { label: "Analytics", icon: IconChartAreaLine },
    { label: "Inbox", icon: IconInbox },
    { label: "Notifications", icon: IconBell },
    { label: "Settings", icon: IconSettings },
  ];
  return (
    <>
      <Sidebar variant="icon-rail" aria-label="Icon navigation">
        <SidebarNav>
          <SidebarSection>
            {items.map(({ label, icon: Icon }) => (
              <SidebarItem
                key={label}
                icon={icon(Icon)}
                active={active === label}
                onClick={() => setActive(label)}
              >
                {label}
              </SidebarItem>
            ))}
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
      <Main title={active} />
    </>
  );
}

/** examples/sidebar-floating.tsx：floating，width 220 */
function FloatingDemo() {
  const [active, setActive] = useState("Inbox");
  const items = [
    { label: "Inbox", icon: IconInbox },
    { label: "Products", icon: IconBox },
    { label: "Customers", icon: IconUsers },
  ];
  return (
    <>
      <Sidebar variant="floating" width={220}>
        <SidebarNav>
          <SidebarSection>
            {items.map(({ label, icon: Icon }) => (
              <SidebarItem
                key={label}
                icon={icon(Icon)}
                active={active === label}
                onClick={() => setActive(label)}
              >
                {label}
              </SidebarItem>
            ))}
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
      <Main title={active} />
    </>
  );
}

/** examples/sidebar-resizable.tsx：resizable，width 220，170–340 */
function ResizableDemo() {
  const [active, setActive] = useState("Customer Analytics");
  const items = [
    { label: "Dashboard", icon: IconLayoutDashboard },
    { label: "Customer Analytics", icon: IconChartAreaLine },
    { label: "Cohort Retention", icon: IconUsers },
  ];
  return (
    <>
      <Sidebar variant="resizable" width={220} minWidth={170} maxWidth={340}>
        <SidebarNav>
          <SidebarSection label="Reports">
            {items.map(({ label, icon: Icon }) => (
              <SidebarItem
                key={label}
                icon={icon(Icon)}
                active={active === label}
                onClick={() => setActive(label)}
              >
                {label}
              </SidebarItem>
            ))}
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
      <Main title={active} />
    </>
  );
}

const DEMOS: Record<Mode, () => ReactNode> = {
  collapsible: () => <CollapsibleDemo />,
  default: () => <NestedDemo />,
  "icon-rail": () => <IconRailDemo />,
  floating: () => <FloatingDemo />,
  resizable: () => <ResizableDemo />,
};

export default function Demo() {
  const [v, setV] = useState<Mode>("collapsible");
  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div
        key={v}
        className="wensity-sidebar-modes-scope relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background"
      >
        {DEMOS[v]()}
      </div>
    </div>
  );
}
