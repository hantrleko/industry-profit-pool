import type { ReactNode } from "react"
import { cn, kindLabel } from "../lib/format.ts"
import type { PointKind } from "../lib/types.ts"
import { useChain } from "../lib/use-chain.ts"
import type { ChainFile } from "../lib/types.ts"

export function Loading() {
  return (
    <div className="rounded-lg border border-line bg-panel px-4 py-8" role="status">
      <p className="font-mono text-xs tracking-widest text-copper">LOADING</p>
      <p className="mt-2 text-lg">正在读取本地资料。</p>
      <p className="mt-1 text-muted">文件是 public/data/semiconductor.json，没有外网请求。</p>
    </div>
  )
}

export function LoadError({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-clay/50 bg-panel px-4 py-6" role="alert">
      <p className="font-mono text-xs tracking-widest text-clay">DATA ERROR</p>
      <p className="mt-2 text-lg">资料文件没有通过校验，页面停止使用这批数字。</p>
      <p className="mt-2 text-muted">{message}</p>
    </div>
  )
}

export function Gate({ children }: { children: (data: ChainFile) => ReactNode }) {
  const state = useChain()
  if (state.status === "loading") return <Loading />
  if (state.status === "error") return <LoadError message={state.message} />
  return children(state.data)
}

export function KindBadge({ kind }: { kind: PointKind }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[11px] tracking-wide",
        kind === "reported" && "bg-sage/15 text-sage",
        kind === "derived" && "bg-mist/15 text-mist",
        kind === "proxy" && "bg-copper/15 text-copper",
      )}
    >
      {kindLabel(kind)}
    </span>
  )
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rounded-lg border border-line bg-panel-2/60 px-4 py-3 text-sm text-muted">
      <p className="font-mono text-[11px] tracking-widest text-copper">{title}</p>
      <div className="mt-1 space-y-1 text-paper/90">{children}</div>
    </aside>
  )
}
