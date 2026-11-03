import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import reportEn from "../../docs/semiconductor-profit-pool-note.en.md?raw"
import reportZh from "../../docs/semiconductor-profit-pool-note.md?raw"
import { MethodNote } from "../components/Fold.tsx"
import { LoadError, NextStep } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { useShareHash } from "../lib/use-share.ts"
import { useChain } from "../lib/use-chain.ts"

const REPORT_FOLDS = [
  { id: "rep-sample", lead: "concludeReportSample" },
  { id: "rep-profit", lead: "concludeReportProfit" },
  { id: "rep-capex", lead: "concludeReportCapex" },
  { id: "rep-blank", lead: "concludeReportBlank" },
  { id: "rep-rules", lead: "concludeReportRules" },
  { id: "rep-stop", lead: "concludeReportStop" },
] as const

function splitNote(markdown: string): { intro: string; sections: Array<{ title: string; body: string }> } {
  const parts = markdown.split(/\n(?=## )/)
  const intro = parts[0] ?? ""
  const sections = parts.slice(1).map((part) => {
    const breakAt = part.indexOf("\n")
    const heading = (breakAt === -1 ? part : part.slice(0, breakAt)).replace(/^##\s+/, "").trim()
    const body = breakAt === -1 ? "" : part.slice(breakAt + 1)
    return { title: heading, body }
  })
  return { intro, sections }
}

export function ReportPage() {
  const state = useChain()
  const { locale } = useLocale()
  const t = useT()
  const hash = useShareHash()
  const report = locale === "en" ? reportEn : reportZh
  const note = splitNote(report)
  return (
    <div className="swap-in space-y-4">
      {state.status === "error" ? <LoadError message={state.message} onRetry={state.retry} /> : null}
      <p className="text-sm text-muted">
        {t.reportLede}
        {state.status === "ready" ? ` ${fill(t.reportCompiled, { date: state.data.meta.compiledAt })}` : ""}
      </p>
      <NextStep to="/">{t.nextReport}</NextStep>
      <p className="no-print flex flex-wrap gap-3 text-sm">
        <Link to={{ pathname: "/judgments", hash }} className="text-copper underline decoration-copper/40 underline-offset-[3px] transition-colors hover:text-paper">
          {t.openJudgments}
        </Link>
        <Link to={{ pathname: "/timeline", hash }} className="text-copper underline decoration-copper/40 underline-offset-[3px] transition-colors hover:text-paper">
          {t.openTimeline}
        </Link>
      </p>
      <article className="prose-desk space-y-3 text-[17px] leading-7">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {note.intro}
        </ReactMarkdown>
        <div className="space-y-2">
          {note.sections.map((section, index) => {
            const known = REPORT_FOLDS[index]
            const id = known?.id ?? `rep-${index}`
            const conclusion = known ? t[known.lead] : section.title
            return (
              <MethodNote key={id} id={id} title={section.title} conclusion={conclusion}>
                <div className="prose-desk space-y-3 text-[17px] leading-7">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {section.body}
                  </ReactMarkdown>
                </div>
              </MethodNote>
            )
          })}
        </div>
      </article>
    </div>
  )
}

const markdownComponents = {
  h1: ({ children }: { children?: ReactNode }) => <h1 className="font-serif text-3xl leading-tight">{children}</h1>,
  h2: ({ children }: { children?: ReactNode }) => <h2 className="mt-8 font-serif text-2xl">{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3 className="mt-6 font-serif text-xl">{children}</h3>,
  p: ({ children }: { children?: ReactNode }) => <p className="text-paper/95">{children}</p>,
  ul: ({ children }: { children?: ReactNode }) => <ul className="list-disc space-y-1 pl-5 text-paper/95">{children}</ul>,
  ol: ({ children }: { children?: ReactNode }) => <ol className="list-decimal space-y-1 pl-5 text-paper/95">{children}</ol>,
  li: ({ children }: { children?: ReactNode }) => <li>{children}</li>,
  strong: ({ children }: { children?: ReactNode }) => <strong className="font-semibold text-paper">{children}</strong>,
  a: ({ href, children }: { href?: string; children?: ReactNode }) => (
    <a href={href} className="text-copper underline" target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {children}
    </a>
  ),
  blockquote: ({ children }: { children?: ReactNode }) => (
    <blockquote className="border-l-2 border-copper pl-3 text-muted">{children}</blockquote>
  ),
  table: ({ children }: { children?: ReactNode }) => (
    <div className="overflow-x-auto rounded border border-line">
      <table className="w-full min-w-[36rem] text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }: { children?: ReactNode }) => <th className="border-b border-line bg-panel px-2 py-2 font-medium">{children}</th>,
  td: ({ children }: { children?: ReactNode }) => <td className="border-b border-line px-2 py-2 align-top">{children}</td>,
  code: ({ children }: { children?: ReactNode }) => <code className="font-mono text-sm text-copper">{children}</code>,
  pre: ({ children }: { children?: ReactNode }) => (
    <pre className="overflow-x-auto rounded bg-panel p-3 text-sm">{children}</pre>
  ),
}
