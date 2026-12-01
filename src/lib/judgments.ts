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
        `「${unreadable.label}」无法识别为有效数字；若财报尚未披露请直接留空。`,
        `"${unreadable.label}" isn't a valid number—leave the field blank if the filing isn't out yet.`,
      ),
    }
  }
  const keys = spec.inputs.map((input) => input.key)
  if (!anyFilled(raw, keys)) {
    return {
      status: "pending",
      detail: text(
        locale,
        "尚未填入核验期财报数据，当前保持「待验证」。",
        "No verification-period figures entered yet; status remains Pending.",
      ),
    }
  }
  if (spec.id === "inventory-sequence") {
    const baseline = spec.skInventory2025MillionKrw
    if (!baseline) {
      return {
        status: "incomplete",
        detail: text(locale, "数据文件中缺少 SK 海力士 2025 年存货基准值。", "Dataset is missing the SK hynix 2025 inventory baseline."),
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
          "需填齐全部三项期末存货后才能判定结果，缺项暂记为「数据不足」。",
          "All three ending-inventory figures are needed before scoring; missing filings stay Incomplete.",
        ),
      }
    }
    if (sk < 0 || dellPrior <= 0 || dellNext < 0) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "存货金额不能为负，且戴尔基期存货须大于零；口径异常时请留空。",
          "Inventory cannot be negative and Dell's prior-year base must be positive.",
        ),
      }
    }
    const skYoy = sk / baseline - 1
    const dellYoy = dellNext / dellPrior - 1
    const ok = skYoy < dellYoy
    const detail = text(
      locale,
      `SK 海力士 2026 年末存货较 2025 年末变动 ${(skYoy * 100).toFixed(1)}%，戴尔 FY2027 较 FY2026 变动 ${(dellYoy * 100).toFixed(1)}%。判定标准要求前者严格低于后者。`,
      `SK hynix end-2026 inventory changed ${(skYoy * 100).toFixed(1)}% vs. end-2025, while Dell FY2027 changed ${(dellYoy * 100).toFixed(1)}% vs. FY2026. Confirmation requires SK hynix's rate to be strictly lower.`,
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
          "需同时填入 SUMCO 与台积电 2026 年资本开支后才能判定，单边数据暂不做结论。",
          "Both SUMCO and TSMC 2026 capex figures are required before scoring.",
        ),
      }
    }
    if (sumcoCap < 0 || tsmcCap < 0) {
      return {
        status: "incomplete",
        detail: text(
          locale,
          "资本开支不应为负数，请勿填入资产处置净回流金额。",
          "Capex cannot be negative—do not enter net proceeds from asset disposals.",
        ),
      }
    }
    const sumcoLimit = spec.sumcoCapex2024OkuJpy
    const tsmcFloor = spec.tsmcCapex2025UsdBn
    if (sumcoLimit === undefined || tsmcFloor === undefined) {
      return {
        status: "incomplete",
        detail: text(locale, "数据文件中缺少资本开支对比基准。", "Dataset is missing capex benchmark constants."),
      }
    }
    const sumcoOk = sumcoCap < sumcoLimit
    const tsmcOk = tsmcCap > tsmcFloor
    const detail = text(
      locale,
      `当前填入：SUMCO ${sumcoCap} 亿日元（需低于 ${sumcoLimit}），台积电 ${tsmcCap} 十亿美元（需高于 ${tsmcFloor}），两项须同时满足。`,
      `Entered: SUMCO at ${sumcoCap} × 100M JPY (must stay below ${sumcoLimit}) and TSMC at USD ${tsmcCap}B (must exceed ${tsmcFloor}); both conditions must hold.`,
    )
    return sumcoOk && tsmcOk ? { status: "confirmed", detail } : { status: "rejected", detail }
  }
  const margin = read(raw, "tsmc2026gm")
  if (margin === null) {
    return {
      status: "pending",
      detail: text(locale, "尚未填入台积电 2026 全年毛利率。", "TSMC's 2026 full-year gross margin has not been entered yet."),
    }
  }
  const lower = spec.marginLowerExclusive
  const upper = spec.marginUpperExclusive
  if (lower === undefined || upper === undefined) {
    return {
      status: "incomplete",
      detail: text(locale, "数据文件中缺少毛利率区间上下界。", "Dataset is missing the gross-margin bounds."),
    }
  }
  const ok = margin > lower && margin < upper
  const unitWarning =
    margin > 0 && margin < 5
      ? text(
          locale,
          "（提示：当前数值像是小数比例，请按百分数填写，例如 59.9% 填 59.9。）",
          " (Tip: looks like a decimal ratio—enter percentage points such as 59.9 instead of 0.599.)",
        )
      : ""
  const detail =
    text(
      locale,
      `当前填入 ${margin}%。判定区间为严格高于 ${lower}% 且严格低于 ${upper}%（压线算不成立；上限取自 2025Q4 单季毛利率，非 2025 全年）。`,
      `Entered ${margin}%. Must fall strictly between ${lower}% and ${upper}% (exact boundary ties count as Rejected; the ${upper}% ceiling is 4Q25 single-quarter gross margin, not full-year 2025).`,
    ) + unitWarning
  return ok ? { status: "confirmed", detail } : { status: "rejected", detail }
}
