import { useSyncExternalStore } from "react"
import { Callout, Gate } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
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

function JudgmentCard({ spec, compiledAt }: { spec: JudgmentSpec; compiledAt: string }) {
  const { locale } = useLocale()
  const t = useT()
  const raw = useSyncExternalStore(
    subscribeJudgments,
    () => judgmentInputs(spec.id),
    () => judgmentInputs(spec.id),
  )
  const verdict = evaluateJudgment(spec, raw, locale)
  const waiting = spec.verificationDate > compiledAt
  const statusLabel: Record<VerdictStatus, string> = {
    pending: t.pending,
    incomplete: t.incomplete,
    confirmed: t.confirmed,
    rejected: t.rejected,
  }

  const write = (key: string, value: string) => {
    setJudgmentInputs(spec.id, { ...raw, [key]: value })
  }

  return (
    <article className="rounded-lg border border-line bg-panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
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
      <p className="mt-3 text-sm">{spec.claim}</p>
      <p className="mt-2 text-xs text-faint">
        {t.verifyOn} {spec.verificationDate}
        {waiting ? ` · ${t.notYetDue}` : ""}
        <span className="ml-2 rounded border border-line px-1.5 py-0.5">{t.localSheet}</span>
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="text-sm text-copper">{t.observedAnchors}</h4>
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
        <div>
          <h4 className="text-sm text-copper">{t.ruleHeading}</h4>
          <p className="mt-2 text-sm text-muted">{spec.rule}</p>
          <div className="mt-3 space-y-3">
            {spec.inputs.map((input) => {
              const value = raw[input.key] ?? ""
              const trimmed = value.trim()
              const parsed = parseNumeric(trimmed)
              const invalid = trimmed !== "" && parsed === null
              const decimalShare = spec.id === "margin-path" && parsed !== null && parsed > 0 && parsed < 5
              const hintId = `${spec.id}-${input.key}-hint`
              return (
                <label key={input.key} className="block text-sm">
                  <span>{input.label}</span>
                  <span className="ml-2 font-mono text-xs text-faint">{input.unit}</span>
                  <input
                    value={value}
                    onChange={(event) => write(input.key, event.target.value)}
                    inputMode="decimal"
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={invalid || undefined}
                    aria-describedby={hintId}
                    className={cn(
                      "mt-1 w-full rounded border bg-bg px-3 py-2 font-mono",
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
          <p role="status" aria-live="polite" className="mt-3 rounded border border-line bg-bg px-3 py-2 text-sm text-paper">
            {verdict.detail}
          </p>
          <button
            type="button"
            onClick={() => clearJudgmentInputs(spec.id)}
            className="mt-3 rounded border border-line px-3 py-1.5 text-sm text-muted"
          >
            {t.clearSheet}
          </button>
        </div>
      </div>
    </article>
  )
}
