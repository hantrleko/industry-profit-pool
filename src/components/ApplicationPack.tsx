import { useId, type KeyboardEvent } from "react"
import { messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { APPLICATION_SCENARIOS, buildHeadline, type ApplicationScenarioId } from "../lib/application.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { cn, formatIndex, formatPct } from "../lib/format.ts"
import { nextTab } from "../lib/tabs.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"
import { MethodNote } from "./Fold.tsx"
import { IndexMeter } from "./Viz.tsx"

const COPY = {
  "mid-cycle": { name: "scenarioMidName", note: "scenarioMidNote" },
  "late-capacity": { name: "scenarioLateName", note: "scenarioLateNote" },
  bullwhip: { name: "scenarioBullwhipName", note: "scenarioBullwhipNote" },
  "ai-divergence": { name: "scenarioAiName", note: "scenarioAiNote" },
} as const

export function ApplicationPack({
  data,
  loadedId,
  shock,
  onLoad,
}: {
  data: ChainFile
  loadedId: ApplicationScenarioId | null
  shock: number
  onLoad: (id: ApplicationScenarioId) => void
}) {
  const t = useT()
  const { locale } = useLocale()
  const labelId = useId()
  const ids = APPLICATION_SCENARIOS.map((item) => item.id)

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, id: ApplicationScenarioId) => {
    const next = nextTab(ids, id, event.key)
    if (!next) return
    event.preventDefault()
    onLoad(next)
    window.requestAnimationFrame(() => document.getElementById(`pack-${next}`)?.focus())
  }

  return (
    <section className="swap-in space-y-4" id="application-pack" aria-labelledby={labelId}>
      <div>
        <h2 id={labelId} className="section-title">
          {t.packTitle}
        </h2>
        <p className="section-lede">{t.packLede}</p>
      </div>
      <p className="teaching-chip" role="note">
        <span className="block" lang="zh-CN">
          {messages.zh.packBadge}
        </span>
        <span className="block" lang="en">
          {messages.en.packBadge}
        </span>
      </p>
      <div className="grid gap-3 md:grid-cols-2" role="radiogroup" aria-labelledby={labelId}>
        {APPLICATION_SCENARIOS.map((spec) => {
          const copy = COPY[spec.id]
          const selected = loadedId === spec.id && shock === spec.shockPct
          const preview = buildHeadline(data, spec.shockPct, spec.id)
          const lanes: Array<{ id: SegmentId; label: string }> = [
            { id: "equipment", label: t.segEquipment },
            { id: "materials", label: t.segMaterials },
            { id: "devices", label: t.segDevices },
            { id: "design", label: t.segDesign },
            { id: "systems", label: t.segSystems },
          ]
          return (
            <button
              key={spec.id}
              id={`pack-${spec.id}`}
              type="button"
              role="radio"
              aria-checked={selected}
              className={cn("pack-card panel press p-4", selected && "chain-card-on")}
              onClick={() => onLoad(spec.id)}
              onKeyDown={(event) => onKey(event, spec.id)}
            >
              <p className="font-mono text-[11px] tracking-widest text-faint">{t.packGroup}</p>
              <h3 className="card-title mt-1">{t[copy.name]}</h3>
              <p className="mt-2 font-mono text-lg text-copper">{formatPct(spec.shockPct / 100, locale)}</p>
              <ul className="meter-list mt-3">
                {lanes.map((lane) => {
                  const index = preview.indexes[lane.id]
                  const text = formatIndex(index, locale)
                  return (
                    <li key={lane.id} className="meter-row">
                      <span className="meter-name">{lane.label}</span>
                      <span className="meter-fig font-mono">{text}</span>
                      <IndexMeter index={index} color={SEGMENT_COLOR[lane.id]} label={`${t[copy.name]} ${lane.label} ${text}`} />
                    </li>
                  )
                })}
              </ul>
            </button>
          )
        })}
      </div>
      <MethodNote id="pack" title={t.foldPack} conclusion={t.concludePack}>
        {APPLICATION_SCENARIOS.map((spec) => (
          <p key={spec.id}>
            <span className="text-paper">{t[COPY[spec.id].name]}. </span>
            {t[COPY[spec.id].note]}
          </p>
        ))}
      </MethodNote>
    </section>
  )
}
