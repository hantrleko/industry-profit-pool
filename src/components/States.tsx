import type { ReactNode } from "react"
import { localizeChain } from "../i18n/localize.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { cn, kindLabel } from "../lib/format.ts"
import type { PointKind } from "../lib/types.ts"
import { useChain } from "../lib/use-chain.ts"
import type { ChainFile } from "../lib/types.ts"

export function Loading() {
  const t = useT()
  return (
    <div className="rounded-lg border border-line bg-panel px-4 py-8" role="status">
      <p className="font-mono text-xs tracking-widest text-copper">{t.loadingKicker}</p>
      <p className="mt-2 text-lg">{t.loadingTitle}</p>
      <p className="mt-1 text-muted">{t.loadingBody}</p>
    </div>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const t = useT()
  return (
    <div className="rounded-lg border border-clay/50 bg-panel px-4 py-6" role="alert">
      <p className="font-mono text-xs tracking-widest text-clay">{t.errorKicker}</p>
      <p className="mt-2 text-lg">{t.errorTitle}</p>
      <p className="mt-2 text-muted">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 rounded border border-line px-3 py-1.5 text-sm text-paper">
        {t.errorRetry}
      </button>
    </div>
  )
}

export function Gate({ children }: { children: (data: ChainFile) => ReactNode }) {
  const state = useChain()
  const { locale } = useLocale()
  if (state.status === "loading") return <Loading />
  if (state.status === "error") return <LoadError message={state.message} onRetry={state.retry} />
  return children(localizeChain(state.data, locale))
}

export function KindBadge({ kind }: { kind: PointKind }) {
  const { locale } = useLocale()
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[11px] tracking-wide",
        kind === "reported" && "bg-sage/15 text-sage",
        kind === "derived" && "bg-mist/15 text-mist",
        kind === "proxy" && "bg-copper/15 text-copper",
      )}
    >
      {kindLabel(kind, locale)}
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
