import { useState } from "react"
import { ApplicationPack } from "../components/ApplicationPack.tsx"
import { DeskExport } from "../components/DeskExport.tsx"
import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { ScenarioCompare } from "../components/ScenarioCompare.tsx"
import { Gate } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import {
  applicationScenario,
  buildHeadline,
  slotMessageKey,
  type ApplicationScenarioId,
  type CompareSlot,
} from "../lib/application.ts"
import { suggestedMemo } from "../lib/export-desk.ts"
import { clampShock } from "../lib/scenario.ts"
import type { ChainFile } from "../lib/types.ts"

function ScenarioDesk({ data }: { data: ChainFile }) {
  const { locale } = useLocale()
  const t = useT()
  const [shock, setShock] = useState(0)
  const [loadedId, setLoadedId] = useState<ApplicationScenarioId | null>(null)
  const [compareLeft, setCompareLeft] = useState<CompareSlot>("mid-cycle")
  const [compareRight, setCompareRight] = useState<CompareSlot>("late-capacity")
  const [memoDraft, setMemoDraft] = useState<string | null>(null)
  const [live, setLive] = useState("")

  const loadedName = loadedId ? t[slotMessageKey(loadedId)] : null
  const headline = buildHeadline(data, shock, "slider")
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
    const clamped = clampShock(data.scenario, next)
    setShock(clamped)
    setLoadedId((current) => {
      if (!current) return null
      return applicationScenario(current).shockPct === clamped ? current : null
    })
  }

  const load = (id: ApplicationScenarioId) => {
    setLoadedId(id)
    setShock(clampShock(data.scenario, applicationScenario(id).shockPct))
    setLive(fill(t.packLoaded, { name: t[slotMessageKey(id)] }))
  }

  return (
    <div className="space-y-8">
      <ApplicationPack data={data} loadedId={loadedId} shock={shock} onLoad={load} />
      <ScenarioBoard data={data} detail shock={shock} onShock={applyShock} loadedName={loadedName} />
      <ScenarioCompare
        data={data}
        shock={shock}
        left={compareLeft}
        right={compareRight}
        onLeft={setCompareLeft}
        onRight={setCompareRight}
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
