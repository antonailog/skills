import {
  createContext,
  useContext,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react"
import { defaultDashboardPeriod, type PeriodValue } from "./data"

type DashboardNavigation = {
  pathname: string
  navigate: (pathname: string) => void
  period: PeriodValue
  setPeriod: (period: PeriodValue) => void
  theme: "light" | "dark"
  toggleTheme: () => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

const DashboardNavigationContext = createContext<DashboardNavigation | null>(null)

export function DashboardNavigationProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState("/")
  const [period, setPeriod] = useState<PeriodValue>(defaultDashboardPeriod)
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const value = useMemo(
    () => ({
      pathname,
      navigate: setPathname,
      period,
      setPeriod,
      theme,
      toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")),
      sidebarOpen,
      setSidebarOpen,
    }),
    [pathname, period, theme, sidebarOpen],
  )

  return (
    <DashboardNavigationContext.Provider value={value}>
      {children}
    </DashboardNavigationContext.Provider>
  )
}

export function useDashboardNavigation() {
  const context = useContext(DashboardNavigationContext)
  if (!context) {
    throw new Error("useDashboardNavigation must be used within DashboardNavigationProvider")
  }
  return context
}

export function DashboardLink({
  href,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useDashboardNavigation()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    navigate(href)
  }

  return <a href={href} onClick={handleClick} {...props} />
}
