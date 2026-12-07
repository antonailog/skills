// 来源：https://github.com/dip/cmdk （原 pacocoursey/cmdk）website/components/cmdk/vercel.tsx + website/styles/cmdk/vercel.scss，许可证 MIT（Copyright (c) 2022 Paco Coursey）
// 移植改动：SCSS 拍平成 vercel.css，类名/变量加 cmdk-vercel-pages 前缀；原站是把面板直接摆在页面上，这里放进统一的 Demo 框，
//   加一层框内遮罩和「⌘K 搜索」触发按钮，面板默认打开、点遮罩或 Esc 关闭；去掉 autoFocus（用户打开时再聚焦输入框）；
//   输入框改成受控，让原作 bounce() 里的 setInputValue('') 真的清空输入（原作输入框不受控，这句只清了状态）；
//   条目原本 onSelect 为空，这里在框底显示「执行了 xxx」，面板保持打开（原站面板常驻）。
import React from "react"
import { Command } from "cmdk"
import { CmdFrame } from "./frame"
import "./vercel.css"

export default function Demo() {
  const [open, setOpen] = React.useState(true)
  const [ran, setRan] = React.useState<string | null>(null)
  const focusOnOpen = React.useRef(false)

  return (
    <CmdFrame
      open={open}
      onOpen={() => {
        focusOnOpen.current = true
        setOpen(true)
      }}
      onClose={() => setOpen(false)}
      ran={ran}
    >
      {open && (
        <>
          <div className="absolute inset-0 z-40 bg-black/20 dark:bg-black/50" onClick={() => setOpen(false)} />
          <div className="pointer-events-none absolute inset-x-0 top-6 z-50 flex justify-center px-4">
            <div className="pointer-events-auto w-full max-w-[640px]">
              <VercelCMDK autoFocus={focusOnOpen.current} onRun={setRan} />
            </div>
          </div>
        </>
      )}
    </CmdFrame>
  )
}

function VercelCMDK({ autoFocus, onRun }: { autoFocus: boolean; onRun: (label: string) => void }) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [inputValue, setInputValue] = React.useState("")

  const [pages, setPages] = React.useState<string[]>(["home"])
  const activePage = pages[pages.length - 1]
  const isHome = activePage === "home"

  React.useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true })
  }, [autoFocus])

  const popPage = React.useCallback(() => {
    setPages((pages) => {
      const x = [...pages]
      x.splice(-1, 1)
      return x
    })
  }, [])

  function bounce() {
    if (ref.current) {
      ref.current.style.transform = "scale(0.96)"
      setTimeout(() => {
        if (ref.current) {
          ref.current.style.transform = ""
        }
      }, 100)

      setInputValue("")
    }
  }

  return (
    <div className="cmdk-vercel-pages">
      <Command
        ref={ref}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === "Enter") {
            bounce()
          }

          if (isHome || inputValue.length) {
            return
          }

          if (e.key === "Backspace") {
            e.preventDefault()
            popPage()
            bounce()
          }
        }}
      >
        <div>
          {pages.map((p) => (
            <div key={p} cmdk-vercel-badge="">
              {p}
            </div>
          ))}
        </div>
        <Command.Input
          ref={inputRef}
          placeholder="What do you need?"
          value={inputValue}
          onValueChange={(value) => {
            setInputValue(value)
          }}
        />
        <Command.List>
          <Command.Empty>No results found.</Command.Empty>
          {activePage === "home" && <Home searchProjects={() => setPages([...pages, "projects"])} onRun={onRun} />}
          {activePage === "projects" && <Projects onRun={onRun} />}
        </Command.List>
      </Command>
    </div>
  )
}

function Home({ searchProjects, onRun }: { searchProjects: () => void; onRun: (label: string) => void }) {
  return (
    <>
      <Command.Group heading="Projects">
        <Item
          shortcut="S P"
          onSelect={() => {
            searchProjects()
          }}
        >
          <ProjectsIcon />
          Search Projects...
        </Item>
        <Item onSelect={() => onRun("Create New Project...")}>
          <PlusIcon />
          Create New Project...
        </Item>
      </Command.Group>
      <Command.Group heading="Teams">
        <Item shortcut="⇧ P" onSelect={() => onRun("Search Teams...")}>
          <TeamsIcon />
          Search Teams...
        </Item>
        <Item onSelect={() => onRun("Create New Team...")}>
          <PlusIcon />
          Create New Team...
        </Item>
      </Command.Group>
      <Command.Group heading="Help">
        <Item shortcut="⇧ D" onSelect={() => onRun("Search Docs...")}>
          <DocsIcon />
          Search Docs...
        </Item>
        <Item onSelect={() => onRun("Send Feedback...")}>
          <FeedbackIcon />
          Send Feedback...
        </Item>
        <Item onSelect={() => onRun("Contact Support")}>
          <ContactIcon />
          Contact Support
        </Item>
      </Command.Group>
    </>
  )
}

function Projects({ onRun }: { onRun: (label: string) => void }) {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Item key={n} onSelect={() => onRun(`Project ${n}`)}>
          Project {n}
        </Item>
      ))}
    </>
  )
}

function Item({
  children,
  shortcut,
  onSelect = () => {},
}: {
  children: React.ReactNode
  shortcut?: string
  onSelect?: (value: string) => void
}) {
  return (
    <Command.Item onSelect={onSelect}>
      {children}
      {shortcut && (
        <div cmdk-vercel-shortcuts="">
          {shortcut.split(" ").map((key) => {
            return <kbd key={key}>{key}</kbd>
          })}
        </div>
      )}
    </Command.Item>
  )
}

const svgProps = {
  fill: "none",
  height: "24",
  shapeRendering: "geometricPrecision",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: "1.5",
  viewBox: "0 0 24 24",
  width: "24",
} as const

function ProjectsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M3 3h7v7H3z"></path>
      <path d="M14 3h7v7h-7z"></path>
      <path d="M14 14h7v7h-7z"></path>
      <path d="M3 14h7v7H3z"></path>
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg {...svgProps}>
      <path d="M12 5v14"></path>
      <path d="M5 12h14"></path>
    </svg>
  )
}

function TeamsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 00-3-3.87"></path>
      <path d="M16 3.13a4 4 0 010 7.75"></path>
    </svg>
  )
}

function DocsIcon() {
  return (
    <svg {...svgProps}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path>
      <path d="M14 2v6h6"></path>
      <path d="M16 13H8"></path>
      <path d="M16 17H8"></path>
      <path d="M10 9H8"></path>
    </svg>
  )
}

function FeedbackIcon() {
  return (
    <svg {...svgProps}>
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"></path>
    </svg>
  )
}

function ContactIcon() {
  return (
    <svg {...svgProps}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <path d="M22 6l-10 7L2 6"></path>
    </svg>
  )
}
