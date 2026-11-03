import type { CSSProperties } from "react"
import { indexSpan, shockSpan } from "../lib/viz-scale.ts"

export function Sparkline({ values, color = "var(--color-copper)" }: { values: number[]; label?: string; color?: string }) {
  const finite = values.filter((value) => Number.isFinite(value))
  if (finite.length < 2) return null
  const min = Math.min(...finite)
  const max = Math.max(...finite)
  const span = max - min || 1
  const width = 72
  const height = 22
  const points = finite
    .map((value, index) => {
      const x = (index / (finite.length - 1)) * (width - 4) + 2
      const y = height - 3 - ((value - min) / span) * (height - 6)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")
  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" width={width} height={height}>
      <polyline fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" points={points} />
    </svg>
  )
}

export function ShareBar({ pct, color }: { pct: number; color: string; label?: string }) {
  const width = Math.max(0, Math.min(100, pct))
  return (
    <span className="bar-track viz-track" aria-hidden="true">
      {width > 0 ? (
        <span className="bar-fill" style={{ width: `${Math.max(width, 1.5)}%`, background: color }} />
      ) : null}
    </span>
  )
}

export function DeltaBar({ ratio }: { ratio: number; label?: string }) {
  const clamped = Math.max(-0.8, Math.min(0.8, ratio))
  const width = (Math.abs(clamped) / 0.8) * 50
  const up = ratio >= 0
  return (
    <span className="delta-track viz-track" aria-hidden="true">
      <span className="delta-mid" />
      {width > 0 ? (
        <span
          className="delta-fill"
          style={{ width: `${width}%`, left: up ? "50%" : `${50 - width}%`, background: "var(--color-copper)" }}
        />
      ) : null}
    </span>
  )
}

function meterFill(span: { start: number; end: number }, color: string): CSSProperties {
  const width = Math.max(span.end - span.start, 0)
  return { left: `${span.start}%`, width: `${width}%`, background: color }
}

export function IndexMeter({ index, color }: { index: number; color: string; label?: string }) {
  const span = indexSpan(index)
  return (
    <span className="index-meter viz-track" aria-hidden="true">
      <span className="index-meter-base" />
      {span.end > span.start ? <span className="index-meter-fill" style={meterFill(span, color)} /> : null}
    </span>
  )
}

export function ShockMeter({ shockPct }: { shockPct: number; label?: string }) {
  const span = shockSpan(shockPct)
  return (
    <span className="index-meter viz-track" aria-hidden="true">
      <span className="index-meter-base" />
      {span.end > span.start ? <span className="index-meter-fill" style={meterFill(span, "var(--color-copper)")} /> : null}
    </span>
  )
}

export function IndexLanes({
  rows,
  leftName,
  rightName,
}: {
  rows: Array<{ key: string; label: string; left: number; right: number; leftText: string; rightText: string }>
  leftName: string
  rightName: string
}) {
  return (
    <div className="lane-chart">
      <p className="lane-legend">
        <span className="lane-swatch lane-swatch-left" />
        <span>{leftName}</span>
        <span className="lane-swatch lane-swatch-right" />
        <span>{rightName}</span>
      </p>
      <ul className="meter-list">
        {rows.map((row) => {
          const left = indexSpan(row.left)
          const right = indexSpan(row.right)
          return (
            <li key={row.key} className="lane-row">
              <span className="lane-label">{row.label}</span>
              <span className="meter-fig font-mono">
                <span className="text-copper">{row.leftText}</span>
                <span className="text-faint">/</span>
                <span className="text-mist">{row.rightText}</span>
              </span>
              <span className="lane-track" aria-hidden="true">
                <span className="index-meter-base" />
                {left.end > left.start ? <span className="lane-fill lane-fill-left" style={meterFill(left, "var(--color-copper)")} /> : null}
                {right.end > right.start ? <span className="lane-fill lane-fill-right" style={meterFill(right, "var(--color-mist)")} /> : null}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
