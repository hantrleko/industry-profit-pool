import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"
import { cn } from "../lib/format.ts"

const NAV = [
  { to: "/", label: "产业链", en: "Chain" },
  { to: "/timeline", label: "时间线", en: "Timeline" },
  { to: "/scenario", label: "需求情景", en: "Scenario" },
  { to: "/report", label: "深度报告", en: "Report" },
  { to: "/judgments", label: "三条判断", en: "Judgments" },
]

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-copper">SEMICONDUCTOR · V1 · VIEW ONLY</p>
            <h1 className="mt-1 font-serif text-2xl leading-tight text-paper md:text-3xl">
              产业链利润池与资本开支周期研究台
            </h1>
            <p className="text-sm text-muted">Industry Profit Pool & Capex Cycle Lab</p>
          </div>
          <p className="max-w-sm text-sm text-muted">
            只看生产、竞争和利润留在哪一层。不是选股器，没有目标价，也不做回测。
          </p>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3" aria-label="研究台">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm",
                  isActive ? "border-copper bg-copper/15 text-paper" : "border-line text-muted hover:text-paper",
                )
              }
            >
              {item.label}
              <span className="ml-2 font-mono text-[10px] tracking-wider text-faint">{item.en}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-faint">
        资料编译日 2026-11-02。观察值、派生值、代理和情景在图上分开标注。产能、订单和售价没有被补齐。
      </footer>
    </div>
  )
}
