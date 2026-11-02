import { COMPANY_COLOR } from "../lib/colors.ts"
import { annualRuns, type PlotSeries } from "../lib/analytics.ts"

export function AnnualChart({
  series,
  yFormat,
}: {
  series: PlotSeries[]
  yFormat: (value: number) => string
}) {
  const active = series.filter((item) => item.points.length > 0)
  if (active.length === 0) return null

  const width = 760
  const height = 300
  const pad = { l: 72, r: 12, t: 16, b: 32 }
  const xs = active.flatMap((item) => item.points.map((point) => point.x))
  const ys = active.flatMap((item) => item.points.map((point) => point.y))
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  let minY = Math.min(...ys)
  let maxY = Math.max(...ys)
  if (minY === maxY) {
    minY -= 1
    maxY += 1
  }
  const span = maxY - minY
  minY -= span * 0.1
  maxY += span * 0.1

  const xOf = (year: number) => {
    if (minX === maxX) return pad.l + (width - pad.l - pad.r) / 2
    return pad.l + ((year - minX) / (maxX - minX)) * (width - pad.l - pad.r)
  }
  const yOf = (value: number) => pad.t + (1 - (value - minY) / (maxY - minY)) * (height - pad.t - pad.b)

  const years: number[] = []
  for (let year = minX; year <= maxX; year += 1) years.push(year)
  const yTicks = [0, 1, 2, 3, 4].map((step) => minY + ((maxY - minY) * step) / 4)

  return (
    <figure>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="年度序列图。缺失年份不连线。具体数字在下方的表里。">
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={pad.l} x2={width - pad.r} y1={yOf(tick)} y2={yOf(tick)} stroke="#35413a" />
            <text x={pad.l - 8} y={yOf(tick) + 4} textAnchor="end" fill="#93a097" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              {yFormat(tick)}
            </text>
          </g>
        ))}
        {minY < 0 && maxY > 0 ? (
          <line x1={pad.l} x2={width - pad.r} y1={yOf(0)} y2={yOf(0)} stroke="#e39b8c" strokeDasharray="3 3" />
        ) : null}
        {years.map((year) => (
          <text key={year} x={xOf(year)} y={height - 8} textAnchor="middle" fill="#b7c0b6" fontSize="12" fontFamily="IBM Plex Mono, monospace">
            {year}
          </text>
        ))}
        {active.map((item) => {
          const color = COMPANY_COLOR[item.company.id] ?? "#ebe6db"
          const runs = annualRuns(item.points)
          return (
            <g key={item.company.id}>
              {runs.map((run) =>
                run.points.length < 2 ? null : (
                  <polyline
                    key={`${item.company.id}-${run.points[0]?.x}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeDasharray={item.proxySeries ? "5 4" : undefined}
                    points={run.points.map((point) => `${xOf(point.x)},${yOf(point.y)}`).join(" ")}
                  />
                ),
              )}
              {item.points.map((point) => (
                <circle
                  key={`${item.company.id}-${point.periodEnd}`}
                  cx={xOf(point.x)}
                  cy={yOf(point.y)}
                  r={point.kind === "reported" ? 3.5 : 4}
                  fill={point.kind === "reported" ? color : "#121614"}
                  stroke={color}
                  strokeWidth="2"
                >
                  <title>{`${item.company.nameZh} ${point.fiscalLabel} ${yFormat(point.y)} ${point.kind}`}</title>
                </circle>
              ))}
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {active.map((item) => (
          <span key={item.company.id} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-4"
              style={{
                background: item.proxySeries ? "transparent" : (COMPANY_COLOR[item.company.id] ?? "#ebe6db"),
                borderTop: item.proxySeries ? `2px dashed ${COMPANY_COLOR[item.company.id] ?? "#ebe6db"}` : undefined,
              }}
            />
            {item.company.nameZh}
            {item.proxySeries ? " · 含派生或代理" : ""}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
