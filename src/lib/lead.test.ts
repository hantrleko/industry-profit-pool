import { describe, expect, it } from "vitest"
import { lastSentence, ruleLead } from "./lead.ts"

describe("method leads", () => {
  it("keeps the decision sentence of a sealed rule", () => {
    const zh =
      "设 S 为 SK 海力士 2026-12-31 存货（百万韩元），基线 B = 14,289,390。成立当且仅当 S/B − 1 < D2/D1 − 1。缺任一披露则为数据不足。"
    expect(ruleLead(zh)).toBe("成立当且仅当 S/B − 1 < D2/D1 − 1。")
    const en =
      "Let S be SK hynix inventory on 2026-12-31 (million won) and baseline B = 14,289,390. Confirmed if and only if S/B − 1 < D2/D1 − 1. Any missing filing is incomplete."
    expect(ruleLead(en)).toBe("Confirmed if and only if S/B − 1 < D2/D1 − 1.")
    const capex =
      "成立当且仅当 SUMCO 2026 检收资本开支 < 2,149.27 亿日元，且台积电 2026 资本开支 > 40.9 十亿美元。边界值算不成立。"
    expect(ruleLead(capex)).toContain("2,149.27")
    expect(ruleLead(capex)).toContain("40.9")
    expect(ruleLead(capex)).not.toContain("边界值")
  })

  it("uses the last sentence of a layer summary", () => {
    expect(lastSentence("晶圆代工和存储器。利润对价格和稼动率敏感，但稼动率本身没有数字。")).toBe(
      "利润对价格和稼动率敏感，但稼动率本身没有数字。",
    )
    expect(
      lastSentence(
        "Foundry and memory. The sample is TSMC, Samsung DS, SK hynix, and Micron. Profit is sensitive to price and utilization, but utilization itself has no figure.",
      ),
    ).toBe("Profit is sensitive to price and utilization, but utilization itself has no figure.")
  })
})