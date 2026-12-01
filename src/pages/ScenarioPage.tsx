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
import { buildHeadline, slotMessageKey, type ApplicationScenarioId, type CompareSlot } from "../lib/application.ts"
import { suggestedMemo } from "../lib/export-desk.ts"
import { applySharedShock, loadSharedPack, patchShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"
import { useShare } from "../lib/use-share.ts"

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
