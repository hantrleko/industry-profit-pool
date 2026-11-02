import { parseNumeric } from "./format.ts"
import type { Locale } from "./locale.ts"
import type { JudgmentSpec, Verdict } from "./types.ts"

function read(raw: Record<string, string>, key: string): number | null {
  return parseNumeric(raw[key] ?? "")
}

function anyFilled(raw: Record<string, string>, keys: string[]): boolean {
  return keys.some((key) => read(raw, key) !== null)
}

function text(locale: Locale, zh: string, en: string): string {
  return locale === "en" ? en : zh
}

export function evaluateJudgment(
  spec: JudgmentSpec,
  raw: Record<string, string>,
  locale: Locale = "zh",
): Verdict {
  const unreadable = spec.inputs.find((input) => {
    const entry = (raw[input.key] ?? "").trim()
    return entry !== "" && parseNumeric(entry) === null
  })
  if (unreadable) {
    return {
      status: "incomplete",
      detail: text(
        locale,
        `「${unreadable.label}」读不成数字。留空表示尚未披露，不要填文字。`,
        `"${unreadable.label}" does not read as a number. Leave a cell blank when it is not yet disclosed. Do not type words.`,
      ),
    }
  }
  const keys = spec.inputs.map((input) => input.key)
  if (!anyFilled(raw, keys)) {
    return {
      status: "pending",
      detail: text(
        locale,
        "还没有填入验证日之后的披露。判断保持待验证。",
        "No post-verification filing has been entered. The judgment stays pending.",
      ),
    }
  }
  if (spec.id === "inventory-sequence") {
    const baseline = spec.skInventory2025MillionKrw
    if (!baseline) {
      return {
        status: "incomplete",
        detail: text(locale, "资料里没有 SK 海力士 2025 存货基线。", "The fixture has no SK hynix 2025 inventory baseline."),
      }
    }
    const sk = read(raw, "sk2026")
    const dellPrior = read(raw, "dell2026")
    const dellNext = read(raw, "dell2027")
    if (sk === null || dellPrior === null || dellNext === null) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "三条披露要齐。缺任何一条都不判成立或不成立。",
          "All three filings are required. A missing one is neither confirmed nor rejected.",
        ),
      }
    }
    if (sk < 0 || dellPrior <= 0 || dellNext < 0) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "存货金额不能为负，戴尔的分母必须大于零。这条样本不适用时请留空。",
          "Inventory cannot be negative, and Dell's denominator must be greater than zero. Leave the cell blank when the sample does not apply.",
        ),
      }
    }
    const skYoy = sk / baseline - 1
    const dellYoy = dellNext / dellPrior - 1
    const ok = skYoy < dellYoy
    const detail = text(
      locale,
      `SK 海力士 2026 年末存货相对 2025 基线同比 ${(skYoy * 100).toFixed(1)}%，戴尔 FY2027 相对 FY2026 同比 ${(dellYoy * 100).toFixed(1)}%。规则要求前者小于后者。`,
      `SK hynix end-2026 inventory is ${(skYoy * 100).toFixed(1)}% versus the 2025 baseline. Dell FY2027 versus FY2026 is ${(dellYoy * 100).toFixed(1)}%. The rule requires the first to be smaller than the second.`,
    )
    return ok ? { status: "confirmed", detail } : { status: "rejected", detail }
  }
  if (spec.id === "capex-inflection") {
    const sumcoCap = read(raw, "sumco2026")
    const tsmcCap = read(raw, "tsmc2026")
    if (sumcoCap === null || tsmcCap === null) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "SUMCO 与台积电都要有 2026 年资本开支。只到一家时不判。",
          "Both SUMCO and TSMC need 2026 capital expenditure. One filing alone is not judged.",
        ),
      }
    }
    if (sumcoCap < 0 || tsmcCap < 0) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "资本开支为负时，这条规则不适用。不要把资产处置净额填进来。",
          "Negative capital expenditure does not fit this rule. Do not enter a net asset disposal.",
        ),
      }
    }
    const sumcoLimit = spec.sumcoCapex2024OkuJpy
    const tsmcFloor = spec.tsmcCapex2025UsdBn
    if (sumcoLimit === undefined || tsmcFloor === undefined) {
      return {
        status: "incomplete",
        detail: text(locale, "资料里缺少资本开支锚。", "The fixture is missing a capital-expenditure anchor."),
      }
    }
    const sumcoOk = sumcoCap < sumcoLimit
    const tsmcOk = tsmcCap > tsmcFloor
    const detail = text(
      locale,
      `SUMCO ${sumcoCap} 亿日元，规则要求低于 ${sumcoLimit}。台积电 ${tsmcCap} 十亿美元，规则要求高于 ${tsmcFloor}。两家都要满足。`,
      `SUMCO is ${sumcoCap} × 100 million yen. The rule requires it to be below ${sumcoLimit}. TSMC is ${tsmcCap} billion US dollars. The rule requires it to be above ${tsmcFloor}. Both must hold.`,
    )
    return sumcoOk && tsmcOk ? { status: "confirmed", detail } : { status: "rejected", detail }
  }
  const margin = read(raw, "tsmc2026gm")
  if (margin === null) {
    return {
      status: "pending",
      detail: text(locale, "还没有填入台积电 2026 全年毛利率。", "TSMC's 2026 full-year gross margin has not been entered."),
    }
  }
  const lower = spec.marginLowerExclusive
  const upper = spec.marginUpperExclusive
  if (lower === undefined || upper === undefined) {
    return {
      status: "incomplete",
      detail: text(locale, "资料里缺少毛利率上下锚。", "The fixture is missing the gross-margin anchors."),
    }
  }
  const ok = margin > lower && margin < upper
  const unitWarning =
    margin > 0 && margin < 5
      ? text(
          locale,
          " 这个数更像小数而不是百分点。请填 59.9，不要填 0.599。",
          " This looks like a decimal share, not percentage points. Enter 59.9, not 0.599.",
        )
      : ""
  const detail =
    text(
      locale,
      `填入 ${margin}%。规则是严格大于 ${lower} 且严格小于 ${upper}。等于边界算不成立。上锚是 2025 年第四季，不是 2025 全年。`,
      `Entered ${margin}%. The rule is strictly above ${lower} and strictly below ${upper}. Equal to a bound counts as rejected. The upper anchor is the fourth quarter of 2025, not full-year 2025.`,
    ) + unitWarning
  return ok ? { status: "confirmed", detail } : { status: "rejected", detail }
}
