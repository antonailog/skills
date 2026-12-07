// 来源：https://teodoravadani.github.io/qodesign-free/ledger/react/ | 许可证：MIT
// 移植说明：framer-motion 切换为 motion/react；CSS 作用域与 keyframes 加上 qodesign-ledger-terminal 前缀；100vh/fixed toast 改为 560px 迷你应用框内吸顶顶栏 + 框内绝对定位 toast；关闭自动导览以免抢占操作，保留实时跳价、闪烁盘口、K 线十字准星、均线开关与模拟下单。

import { LayoutGroup, MotionConfig, motion } from "motion/react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { ChartCard, type ChartHandle } from "./ChartCard"
import {
  OrderBook,
  Portfolio,
  Ticket,
  Trades,
  Watchlist,
  type PortfolioHandle,
  type TicketHandle,
  type TradesHandle,
} from "./Panels"
import { EXTRA_TICKER, LedgerStore, fmt } from "./store"
import { spring } from "./motionPresets"
import "./ledger.css"

const TABS = ["Trade", "Portfolio", "Markets", "Earn"]

function LedgerDesk() {
  const [store] = useState(() => new LedgerStore(8))
  useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion)
  const [tab, setTab] = useState("Trade")
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString("en-GB", { hour12: false }))
  const [toast, setToast] = useState<string | null>(null)
  const toastT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const chart = useRef<ChartHandle>(null)
  const ticket = useRef<TicketHandle | null>(null)
  const pf = useRef<PortfolioHandle | null>(null)
  const trades = useRef<TradesHandle | null>(null)

  const showToast = (m: string) => {
    setToast(m)
    clearTimeout(toastT.current)
    toastT.current = setTimeout(() => setToast(null), 2600)
  }

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) {
        store.marketTick()
        setClock(new Date().toLocaleTimeString("en-GB", { hour12: false }))
      }
    }, 1000)
    return () => clearInterval(id)
  }, [store])

  const tickerItems = [
    ...store.assets.map((a) => ({ s: a.s, px: a.px, chg: a.chg, dp: a.dp })),
    ...EXTRA_TICKER,
  ]
  const tick = tickerItems.map((a) => (
    <span className="tk" key={a.s}>
      <b>{a.s}</b>
      <span className="num">{fmt(a.px, a.dp)}</span>
      <span className={`num ${a.chg >= 0 ? "up" : "down"}`}>
        {a.chg >= 0 ? "▲" : "▼"} {Math.abs(a.chg).toFixed(2)}%
      </span>
    </span>
  ))

  return (
    <MotionConfig reducedMotion="user">
      <div className="qodesign-ledger-terminal">
        <div className="page">
          <header className="topbar">
            <div className="logo">
              <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
                <rect x="2" y="2" width="22" height="22" rx="7" fill="#161821" stroke="#262A36" />
                <path d="M8 17V9M13 17v-5M18 17V7" stroke="#C6FF3D" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span>ledger</span>
            </div>
            <LayoutGroup id="qodesign-ledger-terminal-tabs">
              <nav className="tabs" role="tablist" aria-label="Sections">
                {TABS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    tabIndex={tab === t ? 0 : -1}
                    onClick={() => setTab(t)}
                  >
                    {t}
                    {tab === t && (
                      <motion.span
                        layoutId="qodesign-ledger-terminal-ink"
                        className="tab-ink"
                        transition={spring}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </nav>
            </LayoutGroup>
            <div className="tb-r">
              <div className="pill">
                <i className="dot" aria-hidden="true" />
                <span>Markets open</span>
                <b className="num">{clock}</b>
              </div>
              <div className="pill">
                <span>Paper account</span>
              </div>
              <div className="avatar" aria-label="Signed in as Ana Ilie" role="img">
                AI
              </div>
            </div>
          </header>
          <div className="ticker" aria-label="Market ticker">
            <div className="ticker-track">
              {tick}
              {tickerItems.map((a) => (
                <span className="tk" key={a.s + "-2"} aria-hidden="true">
                  <b>{a.s}</b>
                  <span className="num">{fmt(a.px, a.dp)}</span>
                  <span className={`num ${a.chg >= 0 ? "up" : "down"}`}>
                    {a.chg >= 0 ? "▲" : "▼"} {Math.abs(a.chg).toFixed(2)}%
                  </span>
                </span>
              ))}
            </div>
          </div>

          <main className="wrap">
            <ChartCard ref={chart} store={store} index={0} />
            <OrderBook store={store} index={1} onPick={(p) => ticket.current?.setPrice(p)} />
            <Ticket store={store} index={2} onToast={showToast} api={ticket} />
            <Portfolio store={store} index={3} api={pf} />
            <Watchlist store={store} index={4} />
            <Trades store={store} index={5} onToast={showToast} api={trades} />
            <p className="foot-credit">Ledger is a free template by qodesign.dev · Simulated market feed.</p>
          </main>
        </div>
        <div className={`toast${toast ? " on" : ""}`} role="status" aria-live="polite">
          <i>✓</i>
          <span>{toast}</span>
        </div>
      </div>
    </MotionConfig>
  )
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-[#0A0A0D]">
      <LedgerDesk />
    </div>
  )
}
