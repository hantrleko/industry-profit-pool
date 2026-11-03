import { ChainCue } from "./States.tsx"
import { useLocale, useT } from "../i18n/use-t.ts"
import { annualRuns, chartEdge, type PlotSeries } from "../lib/analytics.ts"
import { COMPANY_COLOR } from "../lib/colors.ts"
import { chartTag, companyLabel } from "../lib/labels.ts"

function niceTicks(min: number, max: number): number[] {
  const span = max - min
  if (!Number.isFinite(span) || span <= 0) return [min, max]
  const rough = span / 4
  const pow = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / pow
  const nice = fraction >= 7.5 ? 10 : fraction >= 3 ? 5 : fraction >= 1.5 ? 2 : 1
  const step = nice * pow
  const ticks: number[] = []
  for (let value = Math.ceil(min / step) * step; value <= max + step * 1e-6; value += step) {
    ticks.push(Number(value.toFixed(6)))
    if (ticks.length > 8) break
  }
  return ticks.length > 0 ? ticks : [min, max]
}

export function AnnualChart({
  series,
  yFormat,
  unitCaption,
}: {
  series: PlotSeries[]
  yFormat: (value: number) => string
  unitCaption: string
}) {
  const { locale } = useLocale()
  const t = useT()
  const edge = chartEdge(series)
  const active = series.filter((item) => item.points.length > 0)
  if (edge !== "plot") {
    const listed = series.flatMap((item) =>
      item.points
        .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
        .map((point) => ({ company: item.company, point })),
    )
    return (
      <div role="status" aria-live="polite" className="empty-state">
        <p className="section-title">{edge === "single-year" ? t.chartSingleYearTitle : t.chartEmptyTitle}</p>
        <p className="mt-2 max-w-2xl text-sm text-muted">{edge === "single-year" ? t.chartSingleYearBody : t.chartEmptyBody}</p>
        <ChainCue lead={edge === "single-year" ? t.chartSingleYearNext : t.emptyChartNext} />
        {edge === "single-year" ? (
          <ul className="mt-3 space-y-1 text-sm">
            {listed.map(({ company, point }) => (
              <li key={`${company.id}-${point.periodEnd}`}>
                <span className="text-paper">{companyLabel(company, locale)}</span>
                <span className="ml-2 font-mono text-xs text-faint">{point.fiscalLabel}</span>
                <span className="ml-2 font-mono">{yFormat(point.y)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    )
  }

  const width = 820
  const height = 320
  const padT = 18
  const padB = 32
  const padR = 58
  const ys = active.flatMap((item) => item.points.map((point) => point.y))
  const xs = active.flatMap((item) => item.points.map((point) => point.x))
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  let minY = Math.min(...ys)
  let maxY = Math.max(...ys)
  if (minY === maxY) {
    minY -= 1
    maxY += 1
  }
  const span = maxY - minY
  minY -= span * 0.12
  maxY += span * 0.12
  const yTicks = niceTicks(minY, maxY)
  const longest = Math.max(...yTicks.map((tick) => yFormat(tick).length), 2)
  const padL = Math.min(128, Math.max(52, longest * 6.6 + 14))

  const xOf = (year: number) => {
    if (minX === maxX) return padL + (width - padL - padR) / 2
    return padL + ((year - minX) / (maxX - minX)) * (width - padL - padR)
  }
  const yOf = (value: number) => padT + (1 - (value - minY) / (maxY - minY)) * (height - padT - padB)

  const years: number[] = []
  for (let year = minX; year <= maxX; year += 1) years.push(year)

  const endLabels = active
    .map((item) => {
      const last = item.points.reduce((best, point) => (point.x > best.x ? point : best))
      return {
        id: item.company.id,
        ticker: chartTag(item.company),
        y: yOf(last.y),
        color: COMPANY_COLOR[item.company.id] ?? "#ebe6db",
      }
    })
    .sort((a, b) => a.y - b.y)
  const labelGap = 16
  for (let index = 1; index < endLabels.length; index += 1) {
    const prev = endLabels[index - 1]
    const label = endLabels[index]
    if (!prev || !label) continue
    if (label.y < prev.y + labelGap) label.y = prev.y + labelGap
  }
  const labelTop = padT + 8
  const labelBottom = height - padB - 2
  const lastLabel = endLabels.at(-1)
  if (lastLabel && lastLabel.y > labelBottom) {
    const shift = lastLabel.y - labelBottom
    for (const label of endLabels) label.y -= shift
  }
  const firstLabel = endLabels[0]
  if (firstLabel && firstLabel.y < labelTop) {
    const shift = labelTop - firstLabel.y
    for (const label of endLabels) label.y += shift
  }

  return (
    <figure>
      <p className="chart-caption">{unitCaption}</p>
      <p className="mb-1 text-xs text-faint md:hidden">{t.chartScrollHint}</p>
      <div className="chart-scroll">
        <div className="min-w-[40rem] md:min-w-0">
      <svg viewBox={`0 0 ${width} ${height}`} className="desk-chart h-auto w-full" role="img" aria-label={t.chartAria}>
        {yTicks.map((tick) => (
          <g key={tick}>
            <line className="chart-grid" x1={padL} x2={width - padR} y1={yOf(tick)} y2={yOf(tick)} />
            <text className="chart-tick" x={padL - 8} y={yOf(tick) + 4} textAnchor="end" fontSize="11">
              {yFormat(tick)}
            </text>
          </g>
        ))}
        {minY < 0 && maxY > 0 ? (
          <line className="chart-zero" x1={padL} x2={width - padR} y1={yOf(0)} y2={yOf(0)} />
        ) : null}
        {years.map((year) => (
          <text key={year} className="chart-tick" x={xOf(year)} y={height - 8} textAnchor="middle" fontSize="12">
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
                  className="plot-dot"
                >
                  <title>{`${companyLabel(item.company, locale)} ${point.fiscalLabel} ${yFormat(point.y)} ${point.kind}`}</title>
                </circle>
              ))}
            </g>
          )
        })}
        {endLabels.map((label) => (
          <text
            key={label.id}
            x={width - padR + 8}
            y={label.y + 3}
            fill={label.color}
            className="chart-tag"
            fontSize="10"
          >
            {label.ticker}
          </text>
        ))}
      </svg>
        </div>
      </div>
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
            {companyLabel(item.company, locale)}
            <span className="font-mono text-[10px] text-faint">{item.company.ticker}</span>
            {item.proxySeries ? (locale === "en" ? " · derived or proxy" : " · 含派生或代理") : ""}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
