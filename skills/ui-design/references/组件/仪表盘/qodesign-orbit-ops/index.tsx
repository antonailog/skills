// 来源：https://teodoravadani.github.io/qodesign-free/orbit/react/ | 许可证：MIT
// 移植说明：framer-motion 切换为 motion/react；外层类名与 keyframes 全部加 qodesign-orbit-ops 前缀；移除 100vh/fixed/全局快捷键与自动导览，改为 560px 迷你应用框内固定侧栏 + 主区独立滚动 + 框内相对定位 Tooltip。

import { LayoutGroup, MotionConfig, motion } from "motion/react"
import { useRef, useState } from "react"
import { type RangeKey } from "./data"
import { EventsTable, type Filter } from "./EventsTable"
import { Kpis } from "./Kpis"
import { LatencyChart, type LatencyHandle } from "./LatencyChart"
import { Cluster, Deploys, Regions, Uptime } from "./Panels"
import { ServiceMap, type ServiceMapHandle } from "./ServiceMap"
import { TooltipProvider, useInterval } from "./kit"
import { spring } from "./motionPresets"
import "./orbit.css"

const NAV: { label: string; d: string; badge?: number }[] = [
  { label: "Overview", d: "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z" },
  {
    label: "Services",
    d: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.5 7.5 11 15.5M15.5 7.5 13 15.5M9 6h6",
  },
  {
    label: "Traces",
    d: "M3 6h10M3 12h18M3 18h7M17 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM14 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  },
  { label: "Logs", d: "M4 5h16M4 10h16M4 15h10M4 20h7" },
  { label: "Deploys", d: "M12 3v12m0 0-4-4m4 4 4-4M5 21h14" },
  { label: "Alerts", d: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 21h4", badge: 3 },
  {
    label: "Settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
  },
]
const RANGE_KEYS: RangeKey[] = ["15m", "1h", "24h", "7d"]

function OrbitDashboardInner() {
  const hostRef = useRef<HTMLDivElement>(null)
  const [range, setRange] = useState<RangeKey>("1h")
  const [live, setLive] = useState(true)
  const [page, setPage] = useState("Overview")
  const [menu, setMenu] = useState(false)
  const [filter, setFilter] = useState<Filter>("all")
  const [degraded, setDegraded] = useState<string | null>(null)
  const tick = useRef(0)
  const map = useRef<ServiceMapHandle>(null)
  const lat = useRef<LatencyHandle>(null)

  useInterval(
    () => {
      tick.current++
      if (tick.current % 16 === 5) setDegraded("pay")
      if (tick.current % 16 === 13) setDegraded(null)
    },
    live ? 1000 : null,
  )

  const onRangeKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    const i = RANGE_KEYS.indexOf(range)
    const n = RANGE_KEYS[(i + (e.key === "ArrowRight" ? 1 : RANGE_KEYS.length - 1)) % RANGE_KEYS.length]
    setRange(n)
    ;(e.currentTarget.querySelector(`[data-r="${n}"]`) as HTMLElement | null)?.focus()
    e.preventDefault()
  }

  return (
    <div ref={hostRef} className="qodesign-orbit-ops">
      <TooltipProvider containerRef={hostRef}>
        <div className="app">
          <aside className={`side${menu ? " open" : ""}`} aria-label="Main navigation">
            <div className="brand">
              <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
                <circle cx="14" cy="14" r="5" fill="#C6FF3D" />
                <ellipse cx="14" cy="14" rx="12" ry="5" fill="none" stroke="#8B6CFF" strokeWidth="2" transform="rotate(-25 14 14)" />
                <circle cx="24" cy="9.5" r="2" fill="#F4F4F6" />
              </svg>
              <span>orbit</span>
            </div>
            <div className="env" role="group" aria-label="Environment">
              <div>
                <b>production</b>
                <br />
                <span>halcyon-cloud · 9 services</span>
              </div>
              <i className="dot" aria-hidden="true" />
            </div>
            <LayoutGroup id="qodesign-orbit-ops-nav">
              <nav className="nav">
                {NAV.map((n) => (
                  <a
                    key={n.label}
                    href="#"
                    aria-current={page === n.label ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      setPage(n.label)
                      setMenu(false)
                    }}
                  >
                    {page === n.label && (
                      <motion.div
                        layoutId="qodesign-orbit-ops-nav-ind"
                        className="nav-ind"
                        style={{ transform: "none" }}
                        transition={spring}
                        aria-hidden="true"
                      />
                    )}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d={n.d} />
                    </svg>
                    <span>{n.label}</span>
                    {n.badge && <em className="badge">{n.badge}</em>}
                  </a>
                ))}
              </nav>
            </LayoutGroup>
            <div className="side-foot">
              <div className="oncall">
                <small>On call this week</small>
                <div className="who">
                  <span className="av" style={{ background: "#5EE1FF" }}>
                    MR
                  </span>
                  <div>
                    <b style={{ fontSize: 13 }}>Maya Reyes</b>
                    <br />
                    <small>until Sun 09:00</small>
                  </div>
                </div>
              </div>
              <div className="credit">Free template by qodesign.dev</div>
            </div>
          </aside>
          <div className={`scrim${menu ? " on" : ""}`} onClick={() => setMenu(false)} aria-hidden="true" role="presentation" />

          <main className="main">
            <header className="top">
              <button
                type="button"
                className="menu-btn"
                aria-label="Open navigation"
                aria-expanded={menu}
                onClick={() => setMenu(true)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              </button>
              <div className="crumbs">
                <small>halcyon-cloud / production</small>
                <h1>{page}</h1>
              </div>
              <div className="top-r">
                <label className="search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <span className="sr">Search</span>
                  <input placeholder="Search services, traces, logs" autoComplete="off" />
                  <kbd>/</kbd>
                </label>
                <LayoutGroup id="qodesign-orbit-ops-range">
                  <div className="seg" role="radiogroup" aria-label="Time range" onKeyDown={onRangeKey}>
                    {RANGE_KEYS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        data-r={r}
                        aria-checked={range === r}
                        tabIndex={range === r ? 0 : -1}
                        onClick={() => setRange(r)}
                      >
                        {range === r && (
                          <motion.span
                            layoutId="qodesign-orbit-ops-range-pill"
                            className="seg-pill"
                            style={{ inset: 0, top: 0, bottom: 0, zIndex: -1 }}
                            transition={spring}
                          />
                        )}
                        {r}
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
                <button type="button" className="live" aria-pressed={live} onClick={() => setLive((l) => !l)}>
                  <i aria-hidden="true" />
                  Live
                </button>
              </div>
            </header>

            <section className="grid" aria-label="Service health">
              <Kpis range={range} live={live} />
              <ServiceMap ref={map} live={live} degraded={degraded} index={4} />
              <LatencyChart ref={lat} range={range} live={live} index={5} />
              <Uptime index={6} />
              <Regions live={live} index={7} />
              <Cluster live={live} index={8} />
              <Deploys live={live} index={9} />
              <EventsTable live={live} filter={filter} onFilter={setFilter} index={10} />
            </section>
          </main>
        </div>
      </TooltipProvider>
    </div>
  )
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#0A0A0D]">
      <MotionConfig reducedMotion="user">
        <OrbitDashboardInner />
      </MotionConfig>
    </div>
  )
}
