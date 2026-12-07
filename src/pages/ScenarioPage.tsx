import { useState } from "react"
import { ApplicationPack } from "../components/ApplicationPack.tsx"
import { CoverageStress } from "../components/CoverageStress.tsx"
import { DeskExport } from "../components/DeskExport.tsx"
import { ElasticityOverrides } from "../components/ElasticityOverrides.tsx"
import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { ScenarioCompare } from "../components/ScenarioCompare.tsx"
import { Gate } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { metricOf, sortedPoints } from "../lib/analytics.ts"
import { buildHeadline, slotMessageKey, type ApplicationScenarioId, type CompareSlot } from "../lib/application.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { suggestedMemo } from "../lib/export-desk.ts"
import { formatValue } from "../lib/format.ts"
import { applySharedShock, loadSharedPack, patchShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"
import { useShare } from "../lib/use-share.ts"

function HistoricalCycleAnchors({ data }: { data: ChainFile }) {
  const { locale } = useLocale()
  const t = useT()

  const swing = (companyId: string, metricId: string) => {
    const co = data.companies.find((item) => item.id === companyId)
    const met = co ? metricOf(co, metricId) : undefined
    const pts = sortedPoints(met)
    if (!met || pts.length < 2) return null
    const first = pts[0]!
    const last = pts.at(-1)!
    return {
      from: formatValue(first.value, met.unit, locale),
      to: formatValue(last.value, met.unit, locale),
      years: `${first.axisYear} → ${last.axisYear}`,
    }
  }

  const samsung = swing("samsung", "operatingProfit")
  const sumco = swing("sumco", "operatingProfit")
  const tsmc = swing("tsmc", "capex")
  if (!samsung && !sumco && !tsmc) return null

  return (
    <section className="panel space-y-4 border-t-[3px] border-t-paper p-5 md:p-6">
      <div>
        <p className="kicker">{t.historyRefKicker}</p>
        <h2 className="section-title mt-1">{t.historyRefTitle}</h2>
        <p className="section-lede">{t.historyRefLede}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {samsung ? (
          <article className="rounded-lg border border-line bg-bg p-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR.devices }} />
              {t.historyCard1Tag}
            </span>
            <p className="mt-1.5 text-sm font-semibold text-paper">{t.historyCard1Title}</p>
            <p className="mt-1 font-mono text-base font-bold text-paper">
              {samsung.from} → {samsung.to}
            </p>
            <p className="font-mono text-[10.5px] text-faint">{samsung.years}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{t.historyCard1Note}</p>
          </article>
        ) : null}
        {sumco ? (
          <article className="rounded-lg border border-line bg-bg p-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR.materials }} />
              {t.historyCard2Tag}
            </span>
            <p className="mt-1.5 text-sm font-semibold text-paper">{t.historyCard2Title}</p>
            <p className="mt-1 font-mono text-base font-bold text-clay">
              {sumco.from} → {sumco.to}
            </p>
            <p className="font-mono text-[10.5px] text-faint">{sumco.years}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{t.historyCard2Note}</p>
          </article>
        ) : null}
        {tsmc ? (
          <article className="rounded-lg border border-line bg-bg p-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR.devices }} />
              {t.historyCard3Tag}
            </span>
            <p className="mt-1.5 text-sm font-semibold text-paper">{t.historyCard3Title}</p>
            <p className="mt-1 font-mono text-base font-bold text-sage">
              {tsmc.from} → {tsmc.to}
            </p>
            <p className="font-mono text-[10.5px] text-faint">{tsmc.years}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{t.historyCard3Note}</p>
          </article>
        ) : null}
      </div>
    </section>
  )
}

function ScenarioDesk({ data }: { data: ChainFile }) {
  const { locale } = useLocale()
  const t = useT()
  const share = useShare()
  const shock = share.shock
  const loadedId = share.pack
  const compareLeft = share.compareLeft
  const compareRight = share.compareRight
  const [memoDraft, setMemoDraft] = useState<string | null>(null)
  const [live, setLive] = useState("")

  const loadedName = loadedId ? t[slotMessageKey(loadedId)] : null
  const headline = buildHeadline(data, shock, "slider", share.elasticity, share.pack)
  const suggestion = suggestedMemo(locale, {
    compiledAt: data.meta.compiledAt,
    shockPct: shock,
    loadedName: loadedName ?? t.memoNone,
    leftName: t[slotMessageKey(compareLeft)],
    rightName: t[slotMessageKey(compareRight)],
    headline,
  })
  const memo = memoDraft ?? suggestion

  const applyShock = (next: number) => {
    applySharedShock(data.scenario, next)
  }

  const load = (id: ApplicationScenarioId) => {
    loadSharedPack(data.scenario, id)
    setLive(fill(t.packLoaded, { name: t[slotMessageKey(id)] }))
  }

  return (
    <div className="space-y-8">
      <HistoricalCycleAnchors data={data} />
      <ApplicationPack data={data} loadedId={loadedId} shock={shock} onLoad={load} />
      <ScenarioBoard data={data} detail shock={shock} onShock={applyShock} loadedName={loadedName} />
      <ElasticityOverrides data={data} />
      <CoverageStress data={data} shock={shock} />
      <ScenarioCompare
        data={data}
        shock={shock}
        left={compareLeft}
        right={compareRight}
        onLeft={(slot: CompareSlot) => patchShare({ compareLeft: slot })}
        onRight={(slot: CompareSlot) => patchShare({ compareRight: slot })}
      />
      <DeskExport
        data={data}
        locale={locale}
        shock={shock}
        loadedId={loadedId}
        compareLeft={compareLeft}
        compareRight={compareRight}
        memo={memo}
        onMemo={setMemoDraft}
        onReset={() => setMemoDraft(null)}
        onStarted={setLive}
      />
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  )
}

export function ScenarioPage() {
  return (
    <Gate>
      {(data) => <ScenarioDesk data={data} />}
    </Gate>
  )
}
