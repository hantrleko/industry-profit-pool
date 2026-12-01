import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { localizeChain } from "../i18n/localize.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { cn, kindLabel } from "../lib/format.ts"
import type { PointKind } from "../lib/types.ts"
import { useChain } from "../lib/use-chain.ts"
import { useShareHash } from "../lib/use-share.ts"
import type { ChainFile } from "../lib/types.ts"

export function Loading() {
  const t = useT()
  return (
    <div className="panel px-4 py-8" role="status">
      <p className="kicker">{t.loadingKicker}</p>
      <p className="mt-2 font-serif text-xl">{t.loadingTitle}</p>
      <p className="mt-1 text-sm text-muted">{t.loadingBody}</p>
      <div className="mt-6 space-y-3" aria-hidden="true">
        <div className="skeleton h-3 w-36" />
        <div className="skeleton h-16 w-full" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="skeleton h-24" />
          <div className="skeleton h-24" />
        </div>
      </div>
    </div>
  )
}

export function RoutePending() {
  return (
    <div className="panel px-4 py-8" role="status" aria-busy="true">
      <div className="space-y-3" aria-hidden="true">
        <div className="skeleton h-3 w-32" />
        <div className="skeleton h-20 w-full" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="skeleton h-24" />
          <div className="skeleton h-24" />
        </div>
      </div>
    </div>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const t = useT()
  return (
    <div className="panel border-clay/50 px-4 py-6" role="alert">
      <p className="kicker kicker-clay">{t.errorKicker}</p>
      <p className="mt-2 font-serif text-xl">{t.errorTitle}</p>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <button type="button" onClick={onRetry} className="btn press mt-4 text-paper">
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
        "inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] tracking-wide",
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
    <aside className="callout">
      <p className="kicker">{title}</p>
      <div className="mt-1.5 space-y-1 text-paper/90">{children}</div>
    </aside>
  )
}

export function NextStep({ to, children }: { to: string; children: ReactNode }) {
  const hash = useShareHash()
  return (
    <p className="next-step no-print">
      <Link to={{ pathname: to, hash }}>{children}</Link>
    </p>
  )
}

export function ChainCue({ lead }: { lead: string }) {
  const t = useT()
  const { locale } = useLocale()
  const hash = useShareHash()
  return (
    <p className="next-step no-print mt-2">
      {lead}
      <Link to={{ pathname: "/", hash }}>{t.navChain}</Link>
      {locale === "en" ? "." : "。"}
    </p>
  )
}
