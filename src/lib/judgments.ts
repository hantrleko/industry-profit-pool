import { parseNumeric } from "./format.ts"
import type { JudgmentSpec, Verdict } from "./types.ts"

function read(raw: Record<string, string>, key: string): number | null {
  return parseNumeric(raw[key] ?? "")
}

function anyFilled(raw: Record<string, string>, keys: string[]): boolean {
  return keys.some((key) => read(raw, key) !== null)
}

export function evaluateJudgment(spec: JudgmentSpec, raw: Record<string, string>): Verdict {
  const keys = spec.inputs.map((input) => input.key)
  if (!anyFilled(raw, keys)) {
    return { status: "pending", detail: "还没有填入验证日之后的披露。判断保持待验证。" }
  }
  if (spec.id === "inventory-sequence") {
    const baseline = spec.skInventory2025MillionKrw
    if (!baseline) return { status: "incomplete", detail: "资料里没有 SK 海力士 2025 存货基线。" }
    const sk = read(raw, "sk2026")
    const dellPrior = read(raw, "dell2026")
    const dellNext = read(raw, "dell2027")
    if (sk === null || dellPrior === null || dellNext === null) {
      return { status: "incomplete", detail: "三条披露要齐。缺任何一条都不判成立或不成立。" }
    }
    if (sk < 0 || dellPrior <= 0 || dellNext < 0) {
      return { status: "incomplete", detail: "存货金额不能为负，戴尔的分母必须大于零。这条样本不适用时请留空。" }
    }
    const skYoy = sk / baseline - 1
    const dellYoy = dellNext / dellPrior - 1
    const ok = skYoy < dellYoy
    const detail = `SK 海力士 2026 年末存货相对 2025 基线同比 ${(skYoy * 100).toFixed(1)}%，戴尔 FY2027 相对 FY2026 同比 ${(dellYoy * 100).toFixed(1)}%。规则要求前者小于后者。`
    return ok
      ? { status: "confirmed", detail }
      : { status: "rejected", detail }
  }
  if (spec.id === "capex-inflection") {
    const sumcoCap = read(raw, "sumco2026")
    const tsmcCap = read(raw, "tsmc2026")
    if (sumcoCap === null || tsmcCap === null) {
      return { status: "incomplete", detail: "SUMCO 与台积电都要有 2026 年资本开支。只到一家时不判。" }
    }
    if (sumcoCap < 0 || tsmcCap < 0) {
      return { status: "incomplete", detail: "资本开支为负时，这条规则不适用。不要把资产处置净额填进来。" }
    }
    const sumcoLimit = spec.sumcoCapex2024OkuJpy
    const tsmcFloor = spec.tsmcCapex2025UsdBn
    if (sumcoLimit === undefined || tsmcFloor === undefined) {
      return { status: "incomplete", detail: "资料里缺少资本开支锚。" }
    }
    const sumcoOk = sumcoCap < sumcoLimit
    const tsmcOk = tsmcCap > tsmcFloor
    const detail = `SUMCO ${sumcoCap} 亿日元，规则要求低于 ${sumcoLimit}。台积电 ${tsmcCap} 十亿美元，规则要求高于 ${tsmcFloor}。两家都要满足。`
    return sumcoOk && tsmcOk
      ? { status: "confirmed", detail }
      : { status: "rejected", detail }
  }
  const margin = read(raw, "tsmc2026gm")
  if (margin === null) return { status: "pending", detail: "还没有填入台积电 2026 全年毛利率。" }
  const lower = spec.marginLowerExclusive
  const upper = spec.marginUpperExclusive
  if (lower === undefined || upper === undefined) {
    return { status: "incomplete", detail: "资料里缺少毛利率上下锚。" }
  }
  const ok = margin > lower && margin < upper
  const detail = `填入 ${margin}%。规则是严格大于 ${lower} 且严格小于 ${upper}。等于边界算不成立。上锚是 2025 年第四季，不是 2025 全年。`
  return ok ? { status: "confirmed", detail } : { status: "rejected", detail }
}
