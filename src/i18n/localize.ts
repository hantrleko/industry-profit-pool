import type { Locale } from "../lib/locale.ts"
import type { ChainFile, Company, JudgmentSpec, Point, Segment } from "../lib/types.ts"
import { translateCitation } from "./citations.ts"
import { companyEn, gapsEn, judgmentEn, metaEn, scenarioEn, segmentEn } from "./desk-en.ts"

function localizePoint(point: Point): Point {
  return {
    ...point,
    source: translateCitation(point.source),
    note: point.note === undefined ? undefined : translateCitation(point.note),
    usdBridge: point.usdBridge
      ? { ...point.usdBridge, note: translateCitation(point.usdBridge.note) }
      : undefined,
  }
}

function localizeSegment(segment: Segment): Segment {
  const copy = segmentEn[segment.id]
  if (
    copy.profitChange.length !== segment.profitChange.length ||
    copy.capacityRhythm.length !== segment.capacityRhythm.length ||
    copy.risks.length !== segment.risks.length
  ) {
    throw new Error(`${segment.id} 的英文段落数量和中文不一致`)
  }
  return {
    ...segment,
    summary: copy.summary,
    profitChange: copy.profitChange,
    capacityRhythm: copy.capacityRhythm,
    risks: copy.risks,
    leftOut: copy.leftOut,
  }
}

function localizeCompany(company: Company): Company {
  const copy = companyEn[company.id]
  if (!copy) throw new Error(`${company.id} 没有英文口径`)
  if (copy.risks.length !== company.risks.length || copy.anchors.length !== company.anchors.length) {
    throw new Error(`${company.id} 的英文风险或锚数量和中文不一致`)
  }
  return {
    ...company,
    role: copy.role,
    exposure: copy.exposure,
    windowNote: company.windowNote === null ? null : copy.windowNote,
    risks: copy.risks,
    anchors: company.anchors.map((anchor, index) => {
      const translated = copy.anchors[index]
      const source = translateCitation(anchor.source)
      if (!translated) return { ...anchor, source }
      return {
        ...anchor,
        source,
        label: translated.label,
        value: translated.value,
        caution: translated.caution,
      }
    }),
    metrics: company.metrics.map((metric) => {
      const translated = copy.metrics[metric.id]
      if (!translated) throw new Error(`${company.id}.${metric.id} 没有英文定义`)
      if ((metric.gap === null) !== (translated.gap === null)) {
        throw new Error(`${company.id}.${metric.id} 的空白说明和中文不对称`)
      }
      return {
        ...metric,
        definition: translated.definition,
        gap: translated.gap,
        points: metric.points.map(localizePoint),
      }
    }),
  }
}

function localizeJudgment(spec: JudgmentSpec): JudgmentSpec {
  const copy = judgmentEn[spec.id]
  if (
    copy.notClaimed.length !== spec.notClaimed.length ||
    copy.observedBasis.length !== spec.observedBasis.length ||
    copy.inputs.length !== spec.inputs.length
  ) {
    throw new Error(`${spec.id} 的英文判断结构和中文不一致`)
  }
  return {
    ...spec,
    title: copy.title,
    claim: copy.claim,
    notClaimed: copy.notClaimed,
    observedBasis: copy.observedBasis,
    rule: copy.rule,
    inputs: spec.inputs.map((input, index) => {
      const translated = copy.inputs[index]
      if (!translated) return input
      return { ...input, label: translated.label, unit: translated.unit, hint: translated.hint }
    }),
  }
}

export function localizeChain(data: ChainFile, locale: Locale): ChainFile {
  if (locale === "zh") return data
  if (gapsEn.length !== data.gaps.length) throw new Error("英文留白条目数量和中文不一致")
  if (metaEn.notInScope.length !== data.meta.notInScope.length) throw new Error("英文范围外条目数量和中文不一致")
  return {
    ...data,
    meta: {
      ...data.meta,
      vintage: metaEn.vintage,
      alignment: metaEn.alignment,
      notInScope: metaEn.notInScope,
    },
    gaps: data.gaps.map((gap, index) => gapsEn[index] ?? gap),
    segments: data.segments.map(localizeSegment),
    companies: data.companies.map(localizeCompany),
    scenario: {
      ...data.scenario,
      label: scenarioEn.label,
      disclaimer: scenarioEn.disclaimer,
      segments: {
        equipment: { ...data.scenario.segments.equipment, rationale: scenarioEn.segments.equipment },
        materials: { ...data.scenario.segments.materials, rationale: scenarioEn.segments.materials },
        devices: { ...data.scenario.segments.devices, rationale: scenarioEn.segments.devices },
        design: { ...data.scenario.segments.design, rationale: scenarioEn.segments.design },
        systems: { ...data.scenario.segments.systems, rationale: scenarioEn.segments.systems },
      },
    },
    judgments: data.judgments.map(localizeJudgment),
  }
}
