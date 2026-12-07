import { useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react"
import { Fold, MethodNote } from "../components/Fold.tsx"
import { Gate, NextStep } from "../components/States.tsx"
import { ThresholdMeter } from "../components/ThresholdMeter.tsx"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { cn, parseNumeric } from "../lib/format.ts"
import { ruleLead } from "../lib/lead.ts"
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
    <div className="swap-in space-y-5">
      <div>
        <h2 className="section-title">{t.judgmentsTitle}</h2>
        <p className="section-lede">{fill(t.judgmentsLede, { date: data.meta.compiledAt })}</p>
        <NextStep to="/">{t.nextJudgments}</NextStep>
      </div>
      <MethodNote id="verdict" title={t.howVerdict} conclusion={t.concludeVerdict}>
        <p>{t.howVerdictBody}</p>
        <p>{t.judgmentsMore}</p>
      </MethodNote>
      <div className="space-y-4">
        {data.judgments.map((judgment) => (
          <JudgmentCard key={judgment.id} spec={judgment} compiledAt={data.meta.compiledAt} data={data} />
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

function latestMetricValue(data: ChainFile, companyId: string, metricId: string): { value: number; fiscalLabel: string } | null {
  const company = data.companies.find((item) => item.id === companyId)
  const metric = company?.metrics.find((item) => item.id === metricId)
  if (!metric || metric.points.length === 0) return null
  const sorted = [...metric.points].sort((a, b) => a.axisYear - b.axisYear)
  const last = sorted.at(-1)
  return last ? { value: last.value, fiscalLabel: last.fiscalLabel } : null
}

function JudgmentCard({ spec, compiledAt, data }: { spec: JudgmentSpec; compiledAt: string; data: ChainFile }) {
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
    <article className="panel p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-widest text-faint">{spec.titleEn}</p>
          <h3 className="card-title">{spec.title}</h3>
        </div>
        <p
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-xs transition-colors",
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
      <p className="mt-3 text-sm text-paper">{spec.claim}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <MethodNote id={`rule-${spec.id}`} title={t.foldRule} conclusion={ruleLead(spec.rule)}>
          <p className="kicker">{t.sealedRule}</p>
          <h4 className="mt-3 text-sm text-copper">{t.ruleHeading}</h4>
          <p className="mt-2">{spec.rule}</p>
          <h4 className="mt-3 text-sm text-copper">{t.observedAnchors}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {spec.observedBasis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h4 className="mt-3 text-sm text-copper">{t.notClaimed}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {spec.notClaimed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </MethodNote>
        <form onSubmit={onSubmit} onKeyDown={onKeyDown} className={cn("sheet", dirty && "sheet-dirty")}>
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
                    className={cn("field", invalid && "field-invalid")}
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
          {spec.id === "margin-path" && spec.marginLowerExclusive !== undefined && spec.marginUpperExclusive !== undefined ? (() => {
            const base = latestMetricValue(data, "tsmc", "grossMargin")
            return (
              <div className="mt-4 rounded-md border border-line bg-panel p-3">
                <p className="mb-1 text-[11px] text-faint">{t.judgmentTodayHint}</p>
                <ThresholdMeter
                  min={54}
                  max={64}
                  validFrom={spec.marginLowerExclusive}
                  validTo={spec.marginUpperExclusive}
                  value={parseNumeric((draft.tsmc2026gm ?? "").trim())}
                  baseline={base?.value ?? null}
                  baselineLabel={base ? `${t.judgmentBaselineLabel}: ${base.value}% (${base.fiscalLabel})` : undefined}
                  label={spec.title}
                />
              </div>
            )
          })() : null}
          {spec.id === "capex-inflection" && spec.sumcoCapex2024OkuJpy !== undefined && spec.tsmcCapex2025UsdBn !== undefined ? (() => {
            const sumcoBase = latestMetricValue(data, "sumco", "capex")
            const tsmcBase = latestMetricValue(data, "tsmc", "capex")
            // sumco capex in dataset is million JPY; threshold is oku JPY (100M JPY)
            const sumcoOku = sumcoBase ? Number((sumcoBase.value / 100).toFixed(0)) : null
            // tsmc capex in dataset is million USD; threshold is billion USD
            const tsmcBn = tsmcBase ? Number((tsmcBase.value / 1000).toFixed(1)) : null
            return (
              <div className="mt-4 space-y-3 rounded-md border border-line bg-panel p-3">
                <p className="text-[11px] text-faint">{t.judgmentTodayHint}</p>
                <ThresholdMeter
                  min={0}
                  max={2600}
                  validFrom={0}
                  validTo={spec.sumcoCapex2024OkuJpy}
                  value={parseNumeric((draft.sumco2026 ?? "").trim())}
                  baseline={sumcoOku}
                  baselineLabel={sumcoOku !== null && sumcoBase ? `${t.judgmentBaselineLabel}: ${sumcoOku} (${sumcoBase.fiscalLabel})` : undefined}
                  label={`SUMCO < ${spec.sumcoCapex2024OkuJpy}`}
                />
                <ThresholdMeter
                  min={20}
                  max={60}
                  validFrom={spec.tsmcCapex2025UsdBn}
                  validTo={60}
                  value={parseNumeric((draft.tsmc2026 ?? "").trim())}
                  baseline={tsmcBn}
                  baselineLabel={tsmcBn !== null && tsmcBase ? `${t.judgmentBaselineLabel}: ${tsmcBn} (${tsmcBase.fiscalLabel})` : undefined}
                  label={`TSMC > ${spec.tsmcCapex2025UsdBn}`}
                />
              </div>
            )
          })() : null}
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
              className="btn btn-copper press"
            >
              {t.saveSheet}
            </button>
            <button
              type="button"
              onClick={clear}
              className="btn press"
            >
              {t.clearSheet}
            </button>
          </div>
          <Fold id={`keys-${spec.id}`} title={t.foldKeys}>
            <p>{t.sheetKeys}</p>
          </Fold>
        </form>
      </div>
    </article>
  )
}
