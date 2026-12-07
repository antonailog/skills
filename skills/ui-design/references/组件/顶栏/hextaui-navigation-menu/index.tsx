// 来源：https://hextaui.com/docs/navigation-menu （registry https://hextaui.com/r/navigation-menu.json 、navigation-menu-demo.json、navigation-menu-dropdown.json） · 许可证：MIT（preetsuthar17/hextaui）
// 移植：ui/navigation-menu.tsx、ui/safe-area.tsx、lib/motion.ts 照原作，只改导入路径和主题 token（见 hextaui-navigation-menu.css）；
// 两个示例（demo = panel 整条面板，dropdown = 普通下拉）用 VariantTabs 切换，放进迷你应用框的顶栏里，下面配一块落地页占位内容；
// 原作的 showSafeArea（画出鼠标斜穿到面板时的安全区）做成一个开关；主题里 border 默认是发丝线，示例里的 border 改写成 border-(length:--hx-hairline)
import * as React from "react"
import {
  IconBook,
  IconBrandGithub,
  IconBuildingStore,
  IconChartBar,
  IconCode,
  IconComponents,
  IconHexagon,
  IconLayoutDashboard,
  IconLifebuoy,
  IconPalette,
  IconRocket,
  IconShieldLock,
  IconUsers,
} from "@tabler/icons-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { Checkbox } from "@/ui/checkbox"
import { Label } from "@/ui/label"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./ui/navigation-menu"
import "./hextaui-navigation-menu.css"

const VARIANTS = [
  { key: "panel", label: "整条面板（panel）" },
  { key: "dropdown", label: "普通下拉（dropdown）" },
] as const

type Entry = {
  title: string
  description: string
  icon: typeof IconBook
}

const products: Entry[] = [
  { title: "Components", description: "Accessible building blocks with motion built in.", icon: IconComponents },
  { title: "Blocks", description: "Full sections you can drop into a page.", icon: IconLayoutDashboard },
  { title: "Themes", description: "Tokens for color, radius and type.", icon: IconPalette },
  { title: "Templates", description: "Starter apps ready to deploy.", icon: IconBuildingStore },
]

const solutions: Entry[] = [
  { title: "Startups", description: "Ship a polished product on day one.", icon: IconRocket },
  { title: "Teams", description: "One system shared across every app.", icon: IconUsers },
  { title: "Analytics", description: "Dashboards, tables and charts.", icon: IconChartBar },
  { title: "Security", description: "Audited for accessibility and safe defaults.", icon: IconShieldLock },
  { title: "Developers", description: "Typed APIs that read like shadcn.", icon: IconCode },
  { title: "Open source", description: "Read every line on GitHub.", icon: IconBrandGithub },
]

const resources: Entry[] = [
  { title: "Documentation", description: "Every component, example and prop.", icon: IconBook },
  { title: "Support", description: "Questions, bugs and feature requests.", icon: IconLifebuoy },
]

// 原作链接都是 href="#"，在候选页里点了会把页面滚回顶部，这里拦掉默认跳转
const noJump = (event: React.MouseEvent) => event.preventDefault()

function Links({ entries }: { entries: Entry[] }) {
  return (
    <ul className="grid gap-1 sm:grid-cols-2">
      {entries.map((entry) => (
        <li key={entry.title}>
          <NavigationMenuLink href="#" onClick={noJump}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background ring-(length:--hx-hairline) ring-border">
              <entry.icon className="text-foreground" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="font-medium">{entry.title}</span>
              <span className="text-muted-foreground">{entry.description}</span>
            </span>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  )
}

/** 原作 demo.tsx：panel 变体 */
function NavigationMenuDemo({ showSafeArea }: { showSafeArea: boolean }) {
  return (
    <div className="w-full max-w-2xl rounded-xl border-(length:--hx-hairline) px-2 py-1.5">
      <NavigationMenu variant="panel" aria-label="Main" showSafeArea={showSafeArea}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <Links entries={products} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Solutions</NavigationMenuTrigger>
            <NavigationMenuContent>
              <Links entries={solutions} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <Links entries={resources} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#" onClick={noJump}>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

const guides = [
  { title: "Installation", description: "Add HextaUI to a Next.js app." },
  { title: "Theming", description: "Colors, radius and dark mode." },
  { title: "Motion", description: "Durations, easing and reduced motion." },
]

const components = ["Accordion", "Button", "Dialog", "Menubar", "Table", "Tooltip"]

/** 原作 dropdown.tsx：普通下拉变体 */
function NavigationMenuDropdown({ showSafeArea }: { showSafeArea: boolean }) {
  return (
    <NavigationMenu aria-label="Docs" showSafeArea={showSafeArea}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="flex w-72 flex-col gap-1">
              {guides.map((guide) => (
                <li key={guide.title}>
                  <NavigationMenuLink href="#" onClick={noJump}>
                    <span className="flex flex-col">
                      <span className="font-medium">{guide.title}</span>
                      <span className="text-muted-foreground">{guide.description}</span>
                    </span>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-80 grid-cols-2 gap-1">
              {components.map((name) => (
                <li key={name}>
                  <NavigationMenuLink href="#" onClick={noJump}>
                    {name}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#" onClick={noJump}>
            Blog
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

export default function Demo() {
  const [variant, setVariant] = React.useState<"panel" | "dropdown">("panel")
  const [showSafeArea, setShowSafeArea] = React.useState(false)
  const id = React.useId()

  return (
    <div className="hextaui-navigation-menu-scope flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-2">
          <Checkbox id={id} checked={showSafeArea} onCheckedChange={(v) => setShowSafeArea(v === true)} />
          <Label htmlFor={id} className="text-[13px] font-normal">
            显示安全区（showSafeArea）
          </Label>
        </div>
      </div>
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <header className="flex h-16 items-center gap-4 border-b-(length:--hx-hairline) px-5">
          <a href="#" onClick={noJump} className="flex shrink-0 items-center gap-2 text-sm font-semibold">
            <IconHexagon className="size-5" />
            HextaUI
          </a>
          <div className={variant === "panel" ? "flex min-w-0 flex-1 justify-center" : "flex min-w-0 flex-1"}>
            {variant === "panel" ? (
              <NavigationMenuDemo showSafeArea={showSafeArea} />
            ) : (
              <NavigationMenuDropdown showSafeArea={showSafeArea} />
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" className="h-8 rounded-md px-3 text-sm font-medium hover:bg-muted">
              Sign in
            </button>
            <button type="button" className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Get started
            </button>
          </div>
        </header>
        <main className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-6 pt-20 text-center">
          <span className="rounded-full border-(length:--hx-hairline) px-3 py-1 text-xs text-muted-foreground">New · Navigation Menu</span>
          <h1 className="text-4xl font-semibold tracking-tight text-balance">Components that feel finished</h1>
          <p className="max-w-xl text-base text-muted-foreground">
            Accessible building blocks with motion built in. Copy them into your app and make them yours.
          </p>
          <div className="mt-6 grid w-full grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 rounded-xl border-(length:--hx-hairline) bg-muted/40" />
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
