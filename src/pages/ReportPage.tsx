import type { ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import report from "../../docs/semiconductor-profit-pool-note.md?raw"
import { LoadError } from "../components/States.tsx"
import { useChain } from "../lib/use-chain.ts"

export function ReportPage() {
  const state = useChain()
  return (
    <div className="space-y-4">
      {state.status === "error" ? <LoadError message={state.message} /> : null}
      <p className="text-sm text-muted">
        这篇笔记和程序用的是同一批判断。数字以 public/data/semiconductor.json 为准。
        {state.status === "ready" ? ` 资料编译日 ${state.data.meta.compiledAt}。` : ""}
      </p>
      <article className="max-w-3xl space-y-3 text-[17px] leading-7">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {report}
        </ReactMarkdown>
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
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }: { children?: ReactNode }) => <th className="border-b border-line bg-panel px-2 py-2 font-medium">{children}</th>,
  td: ({ children }: { children?: ReactNode }) => <td className="border-b border-line px-2 py-2 align-top">{children}</td>,
  code: ({ children }: { children?: ReactNode }) => <code className="font-mono text-sm text-copper">{children}</code>,
  pre: ({ children }: { children?: ReactNode }) => (
    <pre className="overflow-x-auto rounded bg-panel p-3 text-sm">{children}</pre>
  ),
}
