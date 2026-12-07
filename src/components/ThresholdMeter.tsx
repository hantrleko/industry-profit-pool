import type { CSSProperties } from "react"

/**
 * A horizontal ruler that shows where an entered value (and optionally the latest
 * reported baseline) sits against the sealed judgment bounds.
 */
export function ThresholdMeter({
  min,
  max,
  validFrom,
  validTo,
  value,
  baseline,
  baselineLabel,
  label,
}: {
  min: number
  max: number
  validFrom: number
  validTo: number
  value: number | null
  baseline?: number | null
  baselineLabel?: string
  label: string
}) {
  const span = max - min || 1
  const xOf = (x: number) => Math.max(0, Math.min(100, ((x - min) / span) * 100))
  const bandLeft = xOf(validFrom)
  const bandWidth = Math.max(xOf(validTo) - bandLeft, 0)
  const marker = value === null ? null : xOf(value)
  const basePos = baseline !== undefined && baseline !== null ? xOf(baseline) : null
  const inBand = value !== null && value > validFrom && value < validTo

  return (
    <span className="threshold" role="img" aria-label={label}>
      {baselineLabel ? (
        <span className="mb-1 flex items-center justify-between font-mono text-[10.5px] text-muted">
          <span>{label}</span>
          <span className="text-copper">{baselineLabel}</span>
        </span>
      ) : null}
      <span className="threshold-track">
        <span
          className="threshold-band"
          style={{ left: `${bandLeft}%`, width: `${bandWidth}%` } as CSSProperties}
        />
        {basePos !== null ? (
          <span
            className="threshold-baseline"
            style={{ left: `${basePos}%` } as CSSProperties}
            title={baselineLabel}
          />
        ) : null}
        {marker !== null ? (
          <span
            className={inBand ? "threshold-marker threshold-marker-in" : "threshold-marker"}
            style={{ left: `${marker}%` } as CSSProperties}
          />
        ) : null}
      </span>
      <span className="threshold-scale">
        <span>{min}</span>
        <span className="threshold-bound">{validFrom}</span>
        <span className="threshold-bound">{validTo}</span>
        <span>{max}</span>
      </span>
    </span>
  )
}
