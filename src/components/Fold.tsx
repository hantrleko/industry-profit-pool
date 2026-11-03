import type { ReactNode, SyntheticEvent } from "react"
import { useT } from "../i18n/use-t.ts"
import { cn } from "../lib/format.ts"
import { setFold } from "../lib/share.ts"
import { useFold } from "../lib/use-share.ts"

function onDetailsToggle(id: string) {
  return (event: SyntheticEvent<HTMLDetailsElement>) => {
    if (event.target !== event.currentTarget) return
    setFold(id, event.currentTarget.open)
  }
}

export function Fold({
  id,
  title,
  lead,
  children,
  className,
  variant = "card",
}: {
  id: string
  title: ReactNode
  lead?: string
  children: ReactNode
  className?: string
  variant?: "card" | "nest"
}) {
  const open = useFold(id)
  return (
    <details
      className={cn("dossier", lead && "dossier-method", variant === "nest" && "dossier-nest", className)}
      open={open}
      onToggle={onDetailsToggle(id)}
    >
      <summary>
        {lead ? (
          <span className="fold-copy">
            <span className="fold-kicker">{title}</span>
            <span className="method-conclusion">{lead}</span>
          </span>
        ) : (
          <span className="fold-title">{title}</span>
        )}
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  )
}

/** Method fold: one sentence stays visible. Formulas and the longer note sit behind Show details. */
export function MethodNote({
  id,
  title,
  conclusion,
  children,
}: {
  id: string
  title: string
  conclusion: string
  children: ReactNode
}) {
  const t = useT()
  return (
    <Fold id={id} title={title} lead={conclusion}>
      <Fold id={`${id}-d`} title={t.showDetails} variant="nest">
        {children}
      </Fold>
    </Fold>
  )
}
