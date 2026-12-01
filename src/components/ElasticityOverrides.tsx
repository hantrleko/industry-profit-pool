import { useLocale, useT } from "../i18n/use-t.ts"
import { deskSlot, effectiveElasticity } from "../lib/application.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { SEGMENT_ORDER } from "../lib/cycle-analytics.ts"
import { cn } from "../lib/format.ts"
import { segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"

export function ElasticityOverrides({ data }: { data: ChainFile }) {
  const { locale } = useLocale()
  const t = useT()
  const share = useShare()
  const overrides = share.elasticity
  const anyCustom = SEGMENT_ORDER.some((id) => overrides[id] !== undefined)

  const setOne = (id: SegmentId, value: number) => {
    patchShare({ elasticity: { ...overrides, [id]: value } })
  }
  const clearOne = (id: SegmentId) => {
    const next = { ...overrides }
    delete next[id]
    patchShare({ elasticity: next })
  }

  return (
    <section className="panel space-y-4 p-4 md:p-5" aria-labelledby="elastic-overrides-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="elastic-overrides-heading" className="section-title">
            {t.elasticTitle}
          </h2>
          <p className="section-lede">{t.elasticLede}</p>
        </div>
        <button type="button" className="btn press" onClick={() => patchShare({ elasticity: {} })} disabled={!anyCustom}>
          {t.elasticReset}
        </button>
      </div>
      <ul className="space-y-3">
        {SEGMENT_ORDER.map((id) => {
          const segment = data.segments.find((item) => item.id === id)
          const fallback = data.scenario.segments[id].elasticity
          const overridden = overrides[id] !== undefined
          const effective = effectiveElasticity(data, id, deskSlot(share.pack), overrides)
          return (
            <li key={id} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[10rem_1fr_7rem]">
              <span className="flex items-center gap-2 text-sm">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: SEGMENT_COLOR[id] }} />
                {segment ? segmentLabel(segment, locale) : id}
                {overridden ? <span className="text-copper">{t.elasticityCustom}</span> : null}
              </span>
              <input
                type="range"
                min={0}
                max={3}
                step={0.1}
                value={effective}
                aria-label={`${segment ? segmentLabel(segment, locale) : id} ${t.elasticityLabel}`}
                onChange={(event) => setOne(id, Number(event.target.value))}
                className="min-h-11"
              />
              <span className="flex items-center gap-2 font-mono text-sm">
                <span className={cn(overridden ? "text-copper" : "text-paper")}>{effective.toFixed(1)}</span>
                {overridden ? (
                  <button type="button" className="text-xs text-faint underline" onClick={() => clearOne(id)}>
                    {t.elasticDefault} {fallback}
                  </button>
                ) : (
                  <span className="text-xs text-faint">
                    {t.elasticDefault} {fallback}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
