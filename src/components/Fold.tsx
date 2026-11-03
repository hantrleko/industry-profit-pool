import type { ReactNode } from "react"
import { cn } from "../lib/format.ts"

export function Fold({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <details className={cn("dossier", className)}>
      <summary>{title}</summary>
      <div className="fold-body">{children}</div>
    </details>
  )
}
