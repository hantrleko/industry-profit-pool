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
    expect(messages.zh.brandKicker).toBe("Eugene Finance · 研究台")
    expect(messages.en.brandKicker).toBe("Eugene Finance · Research Desk")
    expect(messages.zh.brandTitle).toBe("产业链利润池与资本开支周期研究台")
    expect(messages.en.brandTitle).toBe("Industry Profit Pool & Capex Cycle Lab")
    expect(messages.zh.footerLead).toContain("MIT")
    expect(messages.en.footerLead).toContain("MIT")
    expect(messages.zh.footerLead).toContain(messages.zh.brandTitle)
    expect(messages.en.footerLead).toContain(messages.en.brandTitle)
    expect(messages.zh.footer).toContain("离线资料")
    expect(messages.en.footer.toLowerCase()).toContain("offline fixture")
    expect(messages.zh.welcomeStep1).toContain("不是选股器")
    expect(messages.zh.welcomeStep1).toContain("折")
    expect(messages.en.welcomeStep1.toLowerCase()).toContain("not a screener")
    expect(messages.en.welcomeStep1.toLowerCase()).toContain("fold")
    expect(messages.zh.welcomeStep2).toContain("产业链")
    expect(messages.zh.welcomeStep2).toContain("时间线")
    expect(messages.zh.welcomeStep2).toContain("三条判断")
    expect(messages.en.welcomeStep2.toLowerCase()).toContain("chain")
    expect(messages.en.welcomeStep2.toLowerCase()).toContain("timeline")
    expect(messages.en.welcomeStep2.toLowerCase()).toContain("judgment")
    expect(messages.zh.welcomeStep3).toContain("{date}")
    expect(messages.en.welcomeStep3).toContain("{date}")
    expect(messages.zh.replayGuide).toBe("重新指引")
    expect(messages.en.replayGuide).toBe("Replay guide")
    expect(messages.zh.packBadge).toBe("教学 / 应用夹具，不是预测")
    expect(messages.en.packBadge).toBe("Teaching / application fixture, not a forecast")
    expect(messages.zh.scenarioMidName).toContain("周期中段")
    expect(messages.zh.scenarioLateName).toContain("周期后段")
    expect(messages.en.scenarioMidName).toBe("Mid-cycle")
    expect(messages.en.scenarioLateName.toLowerCase()).toContain("late")
    expect(messages.zh.exportLede).toContain("浏览器")
    expect(messages.en.exportLede.toLowerCase()).toContain("browser")
    expect(messages.zh.siblingLead).not.toContain("门户")
    expect(messages.en.siblingLead.toLowerCase()).not.toContain("portal")
    expect(messages.en.noLocalVerification).toBe("No local verification yet")
    expect(messages.zh.noLocalVerification).toBe("尚无本地核验")
    expect(messages.zh.fixtureChip).toContain("{date}")
    expect(messages.en.fixtureChip).toContain("{date}")
    expect(messages.en.brandAside.toLowerCase()).toContain("not a screener")
    expect(messages.zh.brandAside).toContain("不是选股器")
    const chrome = [
      messages.zh.brandKicker,
      messages.en.brandKicker,
      messages.zh.footerLead,
      messages.en.footerLead,
      messages.zh.welcomeTitle,
      messages.en.welcomeTitle,
      messages.zh.packBadge,
      messages.en.packBadge,
      messages.zh.siblingLead,
      messages.en.siblingLead,
      messages.zh.exportLede,
      messages.en.exportLede,
    ].join("\n")
    expect(chrome).not.toContain("EF LAB")
    expect(chrome).not.toContain("QuantLab")
    expect(chrome).not.toContain("Market Pulse")
    expect(chrome.toLowerCase()).not.toContain("portal")
    expect(chrome).not.toContain("门户")
    expect(DESK_VERSION).toBe("V1.8")
    expect(messages.zh.showDetails).toBe("展开细节")
    expect(messages.en.showDetails).toBe("Show details")
    expect(messages.zh.concludeElastic).toContain("1.7")
    expect(messages.en.concludeElastic).toContain("1.7")
    expect(messages.zh.concludeElastic).toContain("0.45")
    expect(messages.en.welcomeStep1).toContain("address")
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
