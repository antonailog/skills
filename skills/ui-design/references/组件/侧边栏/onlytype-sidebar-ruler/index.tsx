// 来源：https://thedirectors.agency/ui/docs/sidebar/ （registry https://thedirectors.agency/ui/r/sidebar.json 等；仓库 luv-jeri/0nlyType）· 许可证：MIT；字体 Archivo 为 SIL OFL 1.1
// 移植：照仓库 examples/sidebar.tsx 搭迷你框（左侧栏、右侧 Words / Chapter / Numerals 切换和 Fold 按钮都用原作的 quiet 按钮）；
// tokens、字体和样式见 onlytype.css（作用域收窄到 .otsr，深色时换原作 Nocturne 色）；右上「桌面 / 窄屏」切换演示原作 860px 以下的 sheet
import * as React from "react"

import { VariantTabs } from "@/lib/variant-tabs"

import "./onlytype.css"
import { Button } from "./button"
import { Sidebar, SidebarGroup, SidebarHead, SidebarLink, type SidebarProps } from "./sidebar"

// Folded, pointing at a tick names it and shows its line.
const pages = {
  Work: { Projects: "Seven of them, three live.", Clients: "Who we work for, and since when.", Journal: "What the studio writes down." },
  "II Studio": { People: "Nine, and a dog.", Settings: "Hours, billing and who can sign in." },
}

type Variant = NonNullable<SidebarProps["variant"]>
const variants: Variant[] = ["words", "chapter", "numerals"]

function Example({ wide, frame }: { wide: boolean; frame: HTMLElement | null }) {
  const [current, setCurrent] = React.useState("Projects")
  const [folded, setFolded] = React.useState(false)
  const [variant, setVariant] = React.useState<Variant>("words")
  return (
    <div
      className={
        wide
          ? "grid h-full grid-cols-[auto_minmax(0,1fr)] gap-10 p-10"
          : "grid h-full content-start gap-6 p-6"
      }
    >
      <Sidebar
        id="studio-app"
        label="Studio app"
        sheetLabel="Studio"
        folded={folded}
        variant={variant}
        wide={wide}
        frame={frame}
        className={wide ? "h-full min-h-0" : undefined}
      >
        <SidebarHead>Halden Studio</SidebarHead>
        {Object.entries(pages).map(([group, names]) => (
          <SidebarGroup key={group} label={group}>
            {Object.entries(names).map(([name, line]) => (
              <SidebarLink
                key={name}
                href={`#${name.toLowerCase()}`}
                current={name === current}
                preview={line}
                onClick={(e) => {
                  e.preventDefault()
                  setCurrent(name)
                }}
              >
                {name}
              </SidebarLink>
            ))}
          </SidebarGroup>
        ))}
      </Sidebar>
      <div className="grid content-start justify-items-start gap-4">
        <div role="group" aria-label="Sidebar variant" className="flex flex-wrap gap-x-6 gap-y-2">
          {variants.map((v) => (
            <Button key={v} variant="quiet" aria-pressed={v === variant} disabled={folded} onClick={() => setVariant(v)}>
              {v[0].toUpperCase() + v.slice(1)}
            </Button>
          ))}
        </div>
        <Button variant="quiet" aria-expanded={!folded} aria-controls="studio-app" onClick={() => setFolded((f) => !f)}>
          {folded ? "Unfold the sidebar" : "Fold the sidebar"}
        </Button>
        <p className="ot-mf">{current}</p>
        <p>Seven projects, three of them live. Choose a page on the left, or fold the column to a ruler and point at a tick.</p>
      </div>
    </div>
  )
}

export default function Demo() {
  const [mobile, setMobile] = React.useState(false)
  const [frame, setFrame] = React.useState<HTMLDivElement | null>(null)

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-end">
        <VariantTabs
          items={[
            { key: "desktop", label: "桌面" },
            { key: "mobile", label: "窄屏" },
          ]}
          value={mobile ? "mobile" : "desktop"}
          onChange={(k) => setMobile(k === "mobile")}
        />
      </div>
      <div className="otsr relative h-[560px] w-full overflow-hidden rounded-xl border">
        {mobile ? (
          <div className="flex h-full justify-center">
            <div
              ref={setFrame}
              className="relative h-full w-[390px] overflow-hidden border-x border-(--ot-rule)"
            >
              <Example key="m" wide={false} frame={frame} />
            </div>
          </div>
        ) : (
          <div ref={setFrame} className="relative h-full">
            <Example key="d" wide frame={frame} />
          </div>
        )}
      </div>
    </div>
  )
}
