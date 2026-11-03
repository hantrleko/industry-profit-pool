import { useId, type KeyboardEvent } from "react"
import { messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { APPLICATION_SCENARIOS, buildHeadline, type ApplicationScenarioId } from "../lib/application.ts"
import { cn, formatIndex, formatPct } from "../lib/format.ts"
import { htmlLang } from "../lib/locale.ts"
import { nextTab } from "../lib/tabs.ts"
import type { ChainFile } from "../lib/types.ts"

const COPY = {
  "mid-cycle": { name: "scenarioMidName", note: "scenarioMidNote" },
  "late-capacity": { name: "scenarioLateName", note: "scenarioLateNote" },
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
          const noteId = `pack-note-${spec.id}`
          return (
            <button
              key={spec.id}
              id={`pack-${spec.id}`}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-describedby={noteId}
              className={cn("pack-card panel press p-4", selected && "chain-card-on")}
              onClick={() => onLoad(spec.id)}
              onKeyDown={(event) => onKey(event, spec.id)}
            >
              <p className="font-mono text-[11px] tracking-widest text-faint">{t.packGroup}</p>
              <h3 className="card-title mt-1">{t[copy.name]}</h3>
              <p className="mt-2 font-mono text-lg text-copper">{formatPct(spec.shockPct / 100, locale)}</p>
              <p className="mt-3 font-mono text-sm text-paper" lang={htmlLang(locale)}>
                {formatIndex(preview.indexes.materials, locale)}
                <span className="text-faint"> · </span>
                {formatIndex(preview.indexes.devices, locale)}
                <span className="text-faint"> · </span>
                {formatIndex(preview.indexes.systems, locale)}
              </p>
              <p className="font-mono text-[11px] text-faint">
                {t.segMaterials} · {t.segDevices} · {t.segSystems}
              </p>
              <p id={noteId} className="mt-3 text-sm text-muted">
                {t[copy.note]}
              </p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
