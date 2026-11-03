import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { hasHan, translateCitation } from "./citations.ts"
import { localizeChain } from "./localize.ts"
import { messages } from "./messages.ts"
import { formatValue } from "../lib/format.ts"
import { DESK_VERSION } from "../lib/site.ts"
import { parseChain } from "../lib/parse.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))

function significantNumbers(input: string): string[] {
  return (input.match(/\d[\d,.]*/g) ?? []).filter((token) => {
    const digits = token.replace(/[^\d]/g, "")
    return digits.length >= 3 || token.includes(".") || token.includes(",")
  })
}

describe("language switch", () => {
  it("gives both languages the same interface keys", () => {
    expect(Object.keys(messages.en).sort()).toEqual(Object.keys(messages.zh).sort())
    expect(messages.zh.langButton).toBe("EN")
    expect(messages.en.langButton).toBe("中文")
    expect(messages.zh.brandKicker).toContain(DESK_VERSION)
    expect(messages.en.brandKicker).toContain(DESK_VERSION)
    expect(messages.en.noLocalVerification).toBe("No local verification yet")
    expect(messages.zh.noLocalVerification).toBe("尚无本地核验")
    expect(messages.zh.fixtureChip).toContain("{date}")
    expect(messages.en.fixtureChip).toContain("{date}")
    expect(messages.en.brandAside.toLowerCase()).toContain("not a screener")
    expect(messages.zh.brandAside).toContain("不是选股器")
  })

  it("translates the desk without moving companies, points, or blank series", () => {
    expect(localizeChain(data, "zh")).toBe(data)
    const localized = localizeChain(data, "en")
    expect(localized.companies.map((company) => company.id)).toEqual(data.companies.map((company) => company.id))
    expect(localized.companies.map((company) => [company.ticker, company.segment, company.poolBasis])).toEqual(
      data.companies.map((company) => [company.ticker, company.segment, company.poolBasis]),
    )
    for (const [index, company] of localized.companies.entries()) {
      const source = data.companies[index]
      expect(source).toBeDefined()
      if (!source) continue
      for (const [metricIndex, metric] of company.metrics.entries()) {
        const original = source.metrics[metricIndex]
        expect(metric.points.map((point) => point.value)).toEqual(original?.points.map((point) => point.value))
        if (metric.id === "capacity" || metric.id === "orders") expect(metric.points).toEqual([])
      }
    }
    expect(localized.judgments.map((item) => item.marginLowerExclusive ?? item.sumcoCapex2024OkuJpy ?? item.skInventory2025MillionKrw)).toEqual(
      data.judgments.map((item) => item.marginLowerExclusive ?? item.sumcoCapex2024OkuJpy ?? item.skInventory2025MillionKrw),
    )
    expect(localized.meta.compiledAt).toBe("2026-11-02")
    expect(localized.companies.map((company) => company.ticker)).toEqual(data.companies.map((company) => company.ticker))
    expect(formatValue(56.1, "pct", "en")).toBe("56.1%")
    expect(formatValue(56.1, "pct", "zh")).toBe("56.1%")
    expect(formatValue(62.3, "pct", "en")).toBe(formatValue(62.3, "pct", "zh"))
    expect(localized.scenario.segments.devices.elasticity).toBe(1.7)
    expect(localized.judgments.find((item) => item.id === "margin-path")?.rule).toContain("56.1")
    expect(localized.judgments.find((item) => item.id === "margin-path")?.rule).toContain("62.3")
    expect(localized.judgments.find((item) => item.id === "capex-inflection")?.rule).toContain("40.9")
  })

  it("keeps the figures inside translated citations", () => {
    const misses: string[] = []
    for (const company of data.companies) {
      for (const metric of company.metrics) {
        for (const point of metric.points) {
          for (const text of [point.source, point.note, point.usdBridge?.note]) {
            if (!text || !hasHan(text)) continue
            const translated = translateCitation(text)
            if (hasHan(translated)) misses.push(translated)
            for (const token of significantNumbers(text)) {
              if (!translated.includes(token)) misses.push(`${token} missing from ${translated}`)
            }
          }
        }
      }
    }
    expect(misses).toEqual([])
  })

  it("carries the three dates and bounds in the English note", () => {
    const note = readFileSync(resolve("docs/semiconductor-profit-pool-note.en.md"), "utf8")
    expect(note).toContain("2027-04-30")
    expect(note).toContain("2027-03-31")
    expect(note).toContain("2027-01-31")
    expect(note).toContain("56.1")
    expect(note).toContain("62.3")
    expect(note).toContain("40.9")
    expect(note).toContain("14,289,390")
    expect(note.toLowerCase()).not.toContain("target price")
  })
})
