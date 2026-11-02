import type { PointKind } from "./types.ts"

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

export function formatValue(value: number, unit: string): string {
  switch (unit) {
    case "usd_m": {
      const yi = value / 100
      return `${yi.toLocaleString("zh-CN", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} 亿美元`
    }
    case "jpy_m": {
      const oku = value / 100
      return `${oku.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 亿日元`
    }
    case "krw_m": {
      const trillion = value / 1_000_000
      return `${trillion.toLocaleString("zh-CN", { maximumFractionDigits: 2 })} 万亿韩元`
    }
    case "twd_m": {
      if (Math.abs(value) >= 1_000_000) {
        return `${(value / 1_000_000).toLocaleString("zh-CN", { maximumFractionDigits: 2 })} 兆新台币`
      }
      return `${(value / 100).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 亿新台币`
    }
    case "pct":
      return `${value.toLocaleString("zh-CN", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
    case "million_12in":
      return `${value.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 百万片 12 英寸约当`
    default:
      return value.toLocaleString("zh-CN")
  }
}

export function formatUsdMillion(usdMillion: number): string {
  return formatValue(usdMillion, "usd_m")
}

export function formatIndex(index: number): string {
  return index.toLocaleString("zh-CN", { maximumFractionDigits: 1, minimumFractionDigits: 1 })
}

export function formatPct(ratio: number): string {
  const pct = ratio * 100
  const sign = pct > 0 ? "+" : ""
  return `${sign}${pct.toLocaleString("zh-CN", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
}

export function kindLabel(kind: PointKind): string {
  switch (kind) {
    case "reported":
      return "已观察"
    case "derived":
      return "派生"
    case "proxy":
      return "代理"
  }
}

export function parseNumeric(input: string): number | null {
  const trimmed = input.trim().replace(/,/g, "").replace(/%$/g, "")
  if (trimmed === "" || trimmed === "—" || trimmed === "-" || trimmed === "–") return null
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : null
}
