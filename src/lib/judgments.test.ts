import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { evaluateJudgment } from "./judgments.ts"
import { parseNumeric } from "./format.ts"
import { parseChain } from "./parse.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))
const byId = Object.fromEntries(data.judgments.map((judgment) => [judgment.id, judgment]))

describe("judgment bounds", () => {
  it("keeps the written anchors", () => {
    expect(byId["inventory-sequence"].skInventory2025MillionKrw).toBe(14_289_390)
    expect(byId["capex-inflection"].sumcoCapex2024OkuJpy).toBe(2149.27)
    expect(byId["capex-inflection"].tsmcCapex2025UsdBn).toBe(40.9)
    expect(byId["margin-path"].marginLowerExclusive).toBe(56.1)
    expect(byId["margin-path"].marginUpperExclusive).toBe(62.3)
  })

  it("rejects an equal inventory growth rate", () => {
    const spec = byId["inventory-sequence"]
    expect(evaluateJudgment(spec, { sk2026: "15718329", dell2026: "100", dell2027: "110" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sk2026: "15718328", dell2026: "100", dell2027: "110" }).status).toBe("confirmed")
  })

  it("rejects each capex bound on its own and accepts a pair inside", () => {
    const spec = byId["capex-inflection"]
    expect(evaluateJudgment(spec, { sumco2026: "2150", tsmc2026: "41" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sumco2026: "2149.26", tsmc2026: "40.9" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sumco2026: "2149.26", tsmc2026: "40.91" }).status).toBe("confirmed")
    expect(evaluateJudgment(spec, { sumco2026: "-1", tsmc2026: "50" }).status).toBe("incomplete")
  })

  it("treats a decimal share as outside the margin band", () => {
    const spec = byId["margin-path"]
    const decimal = evaluateJudgment(spec, { tsmc2026gm: "0.599" })
    expect(decimal.status).toBe("rejected")
    expect(decimal.detail).toContain("0.599")
    expect(evaluateJudgment(spec, { tsmc2026gm: "56.1%" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { tsmc2026gm: "56.11" }).status).toBe("confirmed")
    expect(evaluateJudgment(spec, { tsmc2026gm: "62.29" }).status).toBe("confirmed")
  })

  it("does not treat words as a filing", () => {
    const spec = byId["margin-path"]
    expect(evaluateJudgment(spec, { tsmc2026gm: "about 60" }).status).toBe("incomplete")
    expect(evaluateJudgment(spec, { tsmc2026gm: "  " }).status).toBe("pending")
  })

  it("speaks the same bounds in English", () => {
    const margin = evaluateJudgment(byId["margin-path"], { tsmc2026gm: "59" }, "en")
    expect(margin.status).toBe("confirmed")
    expect(margin.detail).toContain("56.1")
    expect(margin.detail).toContain("62.3")
    const capex = evaluateJudgment(byId["capex-inflection"], { sumco2026: "2149.27", tsmc2026: "41" }, "en")
    expect(capex.status).toBe("rejected")
    expect(capex.detail).toContain("40.9")
    expect(capex.detail).toContain("2149.27")
  })
})

describe("numeric entry", () => {
  it("accepts commas and a trailing percent, and rejects a dash", () => {
    expect(parseNumeric("1,234.5")).toBe(1234.5)
    expect(parseNumeric("59.9%")).toBe(59.9)
    expect(parseNumeric("—")).toBeNull()
    expect(parseNumeric("-")).toBeNull()
  })
})
