import type { Locale } from "./locale.ts"

export function companyLabel(company: { name: string; nameZh: string }, locale: Locale): string {
  return locale === "en" ? company.name : company.nameZh
}

export function segmentLabel(segment: { nameEn: string; nameZh: string }, locale: Locale): string {
  return locale === "en" ? segment.nameEn : segment.nameZh
}

export function segmentKicker(segment: { nameEn: string; nameZh: string }, locale: Locale): string {
  return locale === "en" ? segment.nameZh : segment.nameEn
}

const CHART_TAG: Record<string, string> = {
  tsmc: "TSMC",
  samsung: "SMSN",
  "sk-hynix": "HXS",
  micron: "MU",
  apple: "AAPL",
  "hon-hai": "HNH",
  dell: "DELL",
  lenovo: "LNV",
  "shin-etsu": "4063",
  sumco: "SUMCO",
  entegis: "ENTG",
  "tokyo-ohka": "TOK",
}

export function chartTag(company: { id: string; ticker: string }): string {
  return CHART_TAG[company.id] ?? company.ticker
}
