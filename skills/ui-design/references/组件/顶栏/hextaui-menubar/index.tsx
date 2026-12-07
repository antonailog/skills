// 来源：https://hextaui.com/docs/menubar （registry https://hextaui.com/r/menubar.json 、menubar-demo.json、dropdown-menu.json） · 许可证：MIT（preetsuthar17/hextaui）
// 移植：ui/menubar.tsx、ui/dropdown-menu.tsx、ui/safe-area.tsx、lib/motion.ts 照原作，只改导入路径和主题 token（见 hextaui-menubar.css）；
// KbdGroup 用的 ui/kbd.tsx、lib/hotkey.ts、hooks/use-held-keys.ts 取自本库已移植的 HextaUI prompt-input；
// 菜单内容照原作 demo.tsx（File / Edit / View / Profiles），放进一个浏览器样式的迷你应用框：
// View 的两个勾选项、Profiles 的单选改成受控（初值同原作），勾选结果反映到下面的书签栏、地址栏和右上角头像；菜单项点了在框底部记一条
import * as React from "react"

import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from "./ui/menubar"
import { KbdGroup } from "./ui/kbd"
import "./hextaui-menubar.css"

const PROFILES: Record<string, { name: string; color: string }> = {
  jun: { name: "Jun", color: "bg-sky-500" },
  mira: { name: "Mira", color: "bg-violet-500" },
  sol: { name: "Sol", color: "bg-amber-500" },
}

export default function Demo() {
  const [showBookmarks, setShowBookmarks] = React.useState(false)
  const [fullUrls, setFullUrls] = React.useState(true)
  const [profile, setProfile] = React.useState("mira")
  const [last, setLast] = React.useState<string | null>(null)
  const act = (label: string) => () => setLast(label)
  const p = PROFILES[profile]

  return (
    <div className="hextaui-menubar-scope relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      {/* 顶栏：应用图标 + 原作 Menubar + 当前 profile */}
      <div className="flex h-12 items-center gap-3 border-b-(length:--hx-hairline) bg-muted/40 px-3">
        <div className="flex items-center gap-1.5 pe-1">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <Menubar aria-label="Editor">
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={act("New tab")}>
                New tab
                <MenubarShortcut>
                  <KbdGroup keys="mod+t" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={act("New window")}>
                New window
                <MenubarShortcut>
                  <KbdGroup keys="mod+n" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>New incognito window</MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={act("Share › Email link")}>Email link</MenubarItem>
                  <MenubarItem onClick={act("Share › Messages")}>Messages</MenubarItem>
                  <MenubarItem onClick={act("Share › Notes")}>Notes</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem onClick={act("Print…")}>
                Print…
                <MenubarShortcut>
                  <KbdGroup keys="mod+p" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={act("Undo")}>
                Undo
                <MenubarShortcut>
                  <KbdGroup keys="mod+z" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={act("Redo")}>
                Redo
                <MenubarShortcut>
                  <KbdGroup keys="mod+shift+z" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>Find</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={act("Find › Search the web")}>Search the web</MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onClick={act("Find › Find…")}>Find…</MenubarItem>
                  <MenubarItem onClick={act("Find › Find next")}>Find next</MenubarItem>
                  <MenubarItem onClick={act("Find › Find previous")}>Find previous</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem onClick={act("Cut")}>Cut</MenubarItem>
              <MenubarItem onClick={act("Copy")}>Copy</MenubarItem>
              <MenubarItem onClick={act("Paste")}>Paste</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={showBookmarks} onCheckedChange={setShowBookmarks}>
                Always show bookmarks bar
              </MenubarCheckboxItem>
              <MenubarCheckboxItem checked={fullUrls} onCheckedChange={setFullUrls}>
                Always show full URLs
              </MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarItem inset onClick={act("Reload")}>
                Reload
                <MenubarShortcut>
                  <KbdGroup keys="mod+r" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarItem inset disabled>
                Force reload
                <MenubarShortcut>
                  <KbdGroup keys="mod+shift+r" variant="flat" size="sm" />
                </MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem inset onClick={act("Toggle full screen")}>
                Toggle full screen
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Profiles</MenubarTrigger>
            <MenubarContent>
              <MenubarGroup>
                <MenubarLabel>Switch profile</MenubarLabel>
                <MenubarRadioGroup value={profile} onValueChange={(v) => setProfile(String(v))}>
                  <MenubarRadioItem value="jun">Jun</MenubarRadioItem>
                  <MenubarRadioItem value="mira">Mira</MenubarRadioItem>
                  <MenubarRadioItem value="sol">Sol</MenubarRadioItem>
                </MenubarRadioGroup>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarItem inset onClick={act("Edit profile…")}>
                Edit…
              </MenubarItem>
              <MenubarItem inset onClick={act("Add profile…")}>
                Add profile…
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <div className="ms-auto flex items-center gap-2 text-sm text-muted-foreground">
          <span>{p.name}</span>
          <span className={`flex size-6 items-center justify-center rounded-full text-xs font-medium text-white ${p.color}`}>{p.name[0]}</span>
        </div>
      </div>

      {/* 下面的主内容：地址栏、可选的书签栏、页面占位 */}
      <div className="flex h-10 items-center gap-2 border-b-(length:--hx-hairline) px-3">
        <div className="flex h-7 flex-1 items-center rounded-md bg-muted px-3 text-sm text-muted-foreground">
          {fullUrls ? "https://hextaui.com/docs/menubar" : "hextaui.com"}
        </div>
      </div>
      {showBookmarks && (
        <div className="flex h-8 items-center gap-4 border-b-(length:--hx-hairline) px-4 text-xs text-muted-foreground">
          <span>Docs</span>
          <span>GitHub</span>
          <span>Changelog</span>
          <span>Figma kit</span>
        </div>
      )}
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-6 pt-10">
        <div className="h-3 w-24 rounded bg-muted" />
        <h2 className="text-2xl font-semibold tracking-tight">Menubar</h2>
        <p className="text-base text-muted-foreground">
          A horizontal bar of menus, like the one at the top of a desktop app. Open one and sweep across the others to switch instantly.
        </p>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="h-24 rounded-lg bg-muted/60" />
          <div className="h-24 rounded-lg bg-muted/60" />
        </div>
      </div>
      {last && (
        <div className="absolute inset-x-0 bottom-0 border-t-(length:--hx-hairline) bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
          Last action: <span className="text-foreground">{last}</span>
        </div>
      )}
    </div>
  )
}
