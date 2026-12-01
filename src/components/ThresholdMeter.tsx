import type { CSSProperties } from "react"

/**
 * A horizontal ruler that shows where an entered value sits against the sealed
 * judgment bounds. The shaded band is the region that confirms; the marker is the
 * entered value. Purely visual: numbers are passed in, not translated.
 */
export function ThresholdMeter({
  min,
  max,
  validFrom,
  validTo,
  value,
  label,
}: {
  min: number
  max: number
  validFrom: number
  validTo: number
  value: number | null
  label: string
}) {
  const span = max - min || 1
  const xOf = (x: number) => Math.max(0, Math.min(100, ((x - min) / span) * 100))
  const bandLeft = xOf(validFrom)
  const bandWidth = Math.max(xOf(validTo) - bandLeft, 0)
  const marker = value === null ? null : xOf(value)
  const inBand = value !== null && value > validFrom && value < validTo

  return (
    <span className="threshold" role="img" aria-label={label}>
      <span className="threshold-track">
        <span
          className="threshold-band"
          style={{ left: `${bandLeft}%`, width: `${bandWidth}%` } as CSSProperties}
        />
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
