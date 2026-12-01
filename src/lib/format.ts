import type { Locale } from "./locale.ts"
import type { PointKind } from "./types.ts"

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

function digits(value: number, locale: Locale, places: number, fixed = false): string {
  const tag = locale === "en" ? "en-US" : "zh-CN"
  return value.toLocaleString(tag, {
    maximumFractionDigits: places,
    minimumFractionDigits: fixed ? places : 0,
  })
}

export function formatValue(value: number, unit: string, locale: Locale = "zh"): string {
  switch (unit) {
    case "usd_m": {
      const billions = value / 1000
      if (locale === "en") return `USD ${digits(billions, locale, 1, true)} billion`
      const yi = value / 100
      return `${digits(yi, locale, 1, true)} 亿美元`
    }
    case "jpy_m": {
      if (locale === "en") return `JPY ${digits(value / 1000, locale, 1, true)} billion`
      return `${digits(value / 100, locale, 1)} 亿日元`
    }
    case "krw_m": {
      const trillion = value / 1_000_000
      if (locale === "en") return `KRW ${digits(trillion, locale, 2)} trillion`
      return `${digits(trillion, locale, 2)} 万亿韩元`
    }
    case "twd_m": {
      if (Math.abs(value) >= 1_000_000) {
        const trillion = value / 1_000_000
        return locale === "en" ? `TWD ${digits(trillion, locale, 2)} trillion` : `${digits(trillion, locale, 2)} 兆新台币`
      }
      const oku = value / 100
      return locale === "en" ? `TWD ${digits(oku, locale, 1)} × 100 million` : `${digits(oku, locale, 1)} 亿新台币`
    }
    case "pct":
      return `${digits(value, locale, 1, true)}%`
    case "million_12in":
      return locale === "en"
        ? `${digits(value, locale, 1)} million 12-inch equivalent wafers`
        : `${digits(value, locale, 1)} 百万片 12 英寸约当`
    default:
      return value.toLocaleString(locale === "en" ? "en-US" : "zh-CN")
  }
}

export function formatUsdMillion(usdMillion: number, locale: Locale = "zh"): string {
  return formatValue(usdMillion, "usd_m", locale)
}

export function formatIndex(index: number, locale: Locale = "zh"): string {
  const tag = locale === "en" ? "en-US" : "zh-CN"
  return index.toLocaleString(tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
}

export function formatPct(ratio: number, locale: Locale = "zh"): string {
  const pct = ratio * 100
  const sign = pct > 0 ? "+" : ""
  const tag = locale === "en" ? "en-US" : "zh-CN"
  return `${sign}${pct.toLocaleString(tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`
}

export function kindLabel(kind: PointKind, locale: Locale = "zh"): string {
  if (locale === "en") {
    switch (kind) {
      case "reported":
        return "Reported"
      case "derived":
        return "Derived"
      case "proxy":
        return "Proxy"
    }
  }
  switch (kind) {
    case "reported":
      return "财报披露"
    case "derived":
      return "推算值"
    case "proxy":
      return "替代口径"
  }
}

export interface AxisScale {
  format: (value: number) => string
  caption: string
}

export function axisScale(unit: string, values: number[], locale: Locale): AxisScale {
  const tag = locale === "en" ? "en-US" : "zh-CN"
  const num = (value: number, places: number) =>
    value.toLocaleString(tag, { maximumFractionDigits: places, minimumFractionDigits: places })
  if (unit === "pct") {
    return { format: (value) => `${num(value, 1)}%`, caption: locale === "en" ? "Percentage points" : "百分点" }
  }
  if (unit === "index") {
    return {
      format: (value) => value.toLocaleString(tag, { maximumFractionDigits: 0 }),
      caption: locale === "en" ? "Index, first point = 100" : "指数，首点 = 100",
    }
  }
  if (unit === "million_12in") {
    return {
      format: (value) => num(value, 1),
      caption: locale === "en" ? "Million 12-inch equivalent wafers" : "百万片 12 英寸约当",
    }
  }
  const max = Math.max(...values.map((value) => Math.abs(value)), 0)
  if (unit === "usd_m") {
    const billions = max >= 1000
    return {
      format: (value) => num(billions ? value / 1000 : value, 1),
      caption: billions
        ? locale === "en" ? "Billion US dollars" : "十亿美元"
        : locale === "en" ? "Million US dollars" : "百万美元",
    }
  }
  if (unit === "jpy_m") {
    const billions = max >= 1000
    return {
      format: (value) => num(billions ? value / 1000 : value, 1),
      caption: billions
        ? locale === "en" ? "Billion yen" : "十亿日元"
        : locale === "en" ? "Million yen" : "百万日元",
    }
  }
  if (unit === "krw_m") {
    return {
      format: (value) => num(value / 1_000_000, 2),
      caption: locale === "en" ? "Trillion won" : "万亿韩元",
    }
  }
  if (unit === "twd_m") {
    const trillion = max >= 1_000_000
    return {
      format: (value) => num(trillion ? value / 1_000_000 : value / 100, trillion ? 2 : 1),
      caption: trillion
        ? locale === "en" ? "Trillion New Taiwan dollars" : "兆新台币"
        : locale === "en" ? "100 million New Taiwan dollars" : "亿新台币",
    }
  }
  return {
    format: (value) => value.toLocaleString(tag, { maximumFractionDigits: 1 }),
    caption: unit,
  }
}

export function parseNumeric(input: string): number | null {
  const trimmed = input.trim().replace(/,/g, "").replace(/%$/g, "")
  if (trimmed === "" || trimmed === "—" || trimmed === "-" || trimmed === "–") return null
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : null
}
