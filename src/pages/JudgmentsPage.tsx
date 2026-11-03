import { useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react"
import { Callout, Gate } from "../components/States.tsx"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { cn, parseNumeric } from "../lib/format.ts"
import {
  clearJudgmentInputs,
  judgmentInputs,
  setJudgmentInputs,
  subscribeJudgments,
} from "../lib/judgment-store.ts"
import { evaluateJudgment } from "../lib/judgments.ts"
import type { ChainFile, JudgmentSpec, VerdictStatus } from "../lib/types.ts"

export function JudgmentsPage() {
  return (
    <Gate>
      {(data) => <JudgmentDesk data={data} />}
    </Gate>
  )
}

function JudgmentDesk({ data }: { data: ChainFile }) {
  const t = useT()
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl">{t.judgmentsTitle}</h2>
        <p className="text-sm text-muted">{fill(t.judgmentsLede, { date: data.meta.compiledAt })}</p>
      </div>
      <Callout title={t.howVerdict}>
        <p>{t.howVerdictBody}</p>
      </Callout>
      <div className="space-y-4">
        {data.judgments.map((judgment) => (
          <JudgmentCard key={judgment.id} spec={judgment} compiledAt={data.meta.compiledAt} />
        ))}
      </div>
    </div>
  )
}

function sameInputs(left: Record<string, string>, right: Record<string, string>): boolean {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  for (const key of keys) {
    if ((left[key] ?? "") !== (right[key] ?? "")) return false
  }
  return true
}

function hasEntry(raw: Record<string, string>): boolean {
  return Object.values(raw).some((value) => value.trim() !== "")
}

function JudgmentCard({ spec, compiledAt }: { spec: JudgmentSpec; compiledAt: string }) {
  const { locale } = useLocale()
  const t = useT()
  const saved = useSyncExternalStore(
    subscribeJudgments,
    () => judgmentInputs(spec.id),
    () => judgmentInputs(spec.id),
  )
  const [draft, setDraft] = useState<Record<string, string>>(() => ({ ...judgmentInputs(spec.id) }))
  const [notice, setNotice] = useState<"" | "saved" | "cleared">("")
  const verdict = evaluateJudgment(spec, draft, locale)
  const dirty = !sameInputs(draft, saved)
  const emptySheet = !hasEntry(draft) && !hasEntry(saved)
  const waiting = spec.verificationDate > compiledAt
  const statusLabel: Record<VerdictStatus, string> = {
    pending: t.pending,
    incomplete: t.incomplete,
    confirmed: t.confirmed,
    rejected: t.rejected,
  }

  const write = (key: string, value: string) => {
    setNotice("")
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const save = () => {
    setJudgmentInputs(spec.id, { ...draft })
    setNotice("saved")
  }

  const clear = () => {
    setDraft({})
    clearJudgmentInputs(spec.id)
    setNotice("cleared")
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    save()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      save()
      return
    }
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault()
    }
    if (event.key === "Escape") {
      event.preventDefault()
      setDraft({ ...saved })
      setNotice("")
    }
  }

  const noticeText = notice === "saved" ? t.savedLocal : notice === "cleared" ? t.clearedSheet : ""

  return (
    <article className="rounded-lg border border-line bg-panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-widest text-faint">{spec.titleEn}</p>
          <h3 className="font-serif text-xl">{spec.title}</h3>
        </div>
        <p
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-xs",
            verdict.status === "pending" && "border-line text-muted",
            verdict.status === "incomplete" && "border-mist text-mist",
            verdict.status === "confirmed" && "border-sage text-sage",
            verdict.status === "rejected" && "border-clay text-clay",
          )}
        >
          {statusLabel[verdict.status]}
        </p>
      </div>
      <p className="mt-2 text-xs text-faint">
        {t.verifyOn} {spec.verificationDate}
        {waiting ? ` · ${t.notYetDue}` : ""}
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-copper/40 bg-bg/40 p-3">
          <p className="font-mono text-[11px] tracking-widest text-copper">{t.sealedRule}</p>
          <p className="mt-2 text-sm">{spec.claim}</p>
          <h4 className="mt-3 text-sm text-copper">{t.ruleHeading}</h4>
          <p className="mt-2 text-sm text-muted">{spec.rule}</p>
          <h4 className="mt-3 text-sm text-copper">{t.observedAnchors}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
            {spec.observedBasis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h4 className="mt-3 text-sm text-copper">{t.notClaimed}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
            {spec.notClaimed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <form onSubmit={onSubmit} onKeyDown={onKeyDown} className={cn("min-w-0 rounded-lg border p-3", dirty ? "border-dashed border-copper" : "border-line")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm text-copper">{t.localSheet}</h4>
            <span className={cn("rounded-full border px-2 py-0.5 font-mono text-[11px]", dirty ? "border-copper text-copper" : "border-line text-faint")}>
              {dirty ? t.draftBadge : emptySheet ? t.noLocalVerification : t.savedLocal}
            </span>
          </div>
          {emptySheet ? (
            <p role="status" className="mt-3 rounded border border-dashed border-line px-3 py-2 text-sm">
              <span className="block" lang="zh-CN">
                {messages.zh.noLocalVerification}
              </span>
              <span className="block" lang="en">
                {messages.en.noLocalVerification}
              </span>
            </p>
          ) : null}
          <div className="mt-3 space-y-3">
            {spec.inputs.map((input) => {
              const value = draft[input.key] ?? ""
              const trimmed = value.trim()
              const parsed = parseNumeric(trimmed)
              const invalid = trimmed !== "" && parsed === null
              const decimalShare = spec.id === "margin-path" && parsed !== null && parsed > 0 && parsed < 5
              const hintId = `${spec.id}-${input.key}-hint`
              const inputId = `${spec.id}-${input.key}`
              return (
                <label key={input.key} htmlFor={inputId} className="block text-sm">
                  <span>{input.label}</span>
                  <span className="ml-2 font-mono text-xs text-faint">{input.unit}</span>
                  <input
                    id={inputId}
                    value={value}
                    onChange={(event) => write(input.key, event.target.value)}
                    inputMode="decimal"
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={invalid || undefined}
                    aria-describedby={hintId}
                    className={cn(
                      "mt-1 min-h-11 w-full rounded border bg-bg px-3 py-2 font-mono",
                      invalid ? "border-clay" : "border-line",
                    )}
                  />
                  <span id={hintId} className="mt-1 block text-xs text-faint">
                    {input.hint}
                  </span>
                  {invalid ? <span className="mt-1 block text-xs text-clay">{t.invalidNumber}</span> : null}
                  {decimalShare ? <span className="mt-1 block text-xs text-clay">{t.marginDecimal}</span> : null}
                </label>
              )
            })}
          </div>
          {dirty ? <p className="mt-3 text-xs text-copper">{t.draftReading}</p> : null}
          <p role="status" aria-live="polite" className="mt-3 rounded border border-line bg-bg px-3 py-2 text-sm text-paper">
            {verdict.detail}
          </p>
          {noticeText ? (
            <p role="status" aria-live="polite" className="mt-2 text-xs text-sage">
              {noticeText}
            </p>
          ) : null}
          <div className="no-print mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              aria-keyshortcuts="Control+Enter"
              className="inline-flex min-h-11 items-center rounded border border-copper px-3 text-sm text-paper"
            >
              {t.saveSheet}
            </button>
            <button
              type="button"
              onClick={clear}
              className="inline-flex min-h-11 items-center rounded border border-line px-3 text-sm text-muted"
            >
              {t.clearSheet}
            </button>
          </div>
          <p className="no-print mt-2 text-xs text-faint">{t.sheetKeys}</p>
        </form>
      </div>
    </article>
  )
}
