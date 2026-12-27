import type { StudyResult } from "./contract.ts"
import { pct, usd, delta, labels, type Projection } from "../lib/impliedPool.ts"
import type { Current, Notes, ResearchCase } from "./cases.ts"

function text(value:string) {
  // Notes and source links from files must not create raw HTML or Markdown links.
  return value.replace(/\s+/gu," ").replace(/[\\`*_[\]<>|!#~]/g,"\\$&").trim()
}

export function peerScenarios(p:Projection) {
  return [.10,.15,.20,.25].map(h => {
    const gp = p.start.peerProfit * (1+h)**5
    return {rate:h, share:p.end.grossProfit / (p.end.grossProfit + gp)}
  })
}

export function assumptionLine(r:StudyResult,locale:string) {
  const t = labels(locale)
  const v = r.input
  return [
    "WACC " + pct(v.wacc), t("目标毛利率 ","Target margin ") + pct(v.targetGrossMargin),
    t("第 6–10 年收入增速 ","Revenue growth Y6–10 ") + pct(v.volumeGrowthYears6to10),
    t("永续增长 ","Terminal growth ") + pct(v.terminalGrowthRate),
    t("终值 ROIC ","Terminal ROIC ") + pct(v.terminalRoic), t("税率 ","Tax ") + pct(v.taxRate),
    t("研发 ","R&D ") + pct(v.rdRatioOfRevenue), t("销售管理 ","SG&A ") + pct(v.sgaRatioOfRevenue),
    t("折旧 ","D&A ") + pct(v.depreciationRatioOfRevenue), t("资本开支 ","Capex ") + pct(v.capexRatioOfRevenue),
    "ΔNWC " + pct(v.deltaNwcRatioOfRevenue), t("已过年数 ","Elapsed years ") + v.elapsedYears.toFixed(4),
  ].join(" · ")
}

export function makeMemo(current:Current, p:Projection, notes:Notes, locale:string, record?:ResearchCase) {
  const t = labels(locale)
  const r = current.result
  const req = r.request
  const url = new URL(r.quote.sourceUrl).href
  const body = [
    "# " + t("英伟达股价隐含的样本毛利份额","NVIDIA and the implied gross profit share"),
    "",
    `**NVDA · ${req.date} ${req.time} ET · $${r.price} · ${t("历史回放","Historical replay")}**`,
    "",
    t("问题是在给定报价和模型假设下，英伟达需要怎样的合并收入增长，这又意味着多大的样本毛利份额？",
      "What consolidated revenue growth does this price require and what share of cohort gross profit would that imply?"),
    "",
    t(`固定目标毛利率 ${pct(r.input.targetGrossMargin)} 和 WACC ${pct(r.input.wacc)}，前五年隐含收入年增速为 **${pct(r.growth)}**。若 AMD 与博通合计毛利年增 ${pct(p.peerGrowth)}，英伟达毛利占比从 ${pct(p.start.share)} 变为第五年的 **${pct(p.end.share)}**（${delta(p.difference)} 个百分点）。`,
      `At ${pct(r.input.targetGrossMargin)} margin and ${pct(r.input.wacc)} WACC the price implies **${pct(r.growth)}** annual growth for five years. At ${pct(p.peerGrowth)} peer GP growth, NVIDIA moves from ${pct(p.start.share)} to **${pct(p.end.share)}** (${delta(p.difference)} pp).`),
    "",
    t("## 年报与基期 · 百万美元","## Annual filings and base · USD million"),
    "",
    t("| 公司 | 财年 | 期末 | 毛利 | 占比 | 10-K |","| Issuer | FY | Period end | Gross profit | Share | 10-K |"),
    "|---|---|---|---:|---:|---|",
    ...p.cohort.members.map(m => {
      const a = m.row!
      return `| ${a.id.toUpperCase()} | ${a.fy} | ${a.end} | ${usd(a.grossProfit)} | ${pct(a.grossProfit/p.start.total)} | ${a.sources.map(s=>"["+s.accession+"]("+s.url+")").join(", ")} |`
    }),
    "",
    t(`对齐年 ${req.axis}，三家毛利合计 ${usd(p.start.total)}。财年末错位，并购和业务组合变化会影响可比性。样本为公司合并报表，不能解读为芯片市场份额。`,
      `Cohort ${req.axis}, combined gross profit ${usd(p.start.total)}. Fiscal year ends, acquisitions and business mix differ. These are consolidated results of three companies, not chip market shares.`),
    "",
    ...(req.axis === 2024 ? [t("博通 FY2024 年报指出，毛利增加主要来自 VMware。因此需要单独核对软件业务的贡献。","Broadcom attributed much of FY2024 gross profit growth to VMware. The combined change cannot be attributed to chips alone."),""] : []),
    t("## 股价与五年路径 · 百万美元","## Price and five-year path · USD million"),
    "",
    t("| 模型期 | 英伟达收入 | 英伟达毛利 | 同行毛利 | 三家毛利 | 英伟达占比 |","| Period | NVDA revenue | NVDA GP | Peer GP | Total GP | Share |"),
    "|---|---:|---:|---:|---:|---:|",
    ...p.path.map(d=>`| ${d.year ? "Y"+d.year : t("基期","Base")} | ${usd(d.revenue)} | ${usd(d.grossProfit)} | ${usd(d.peerProfit)} | ${usd(d.total)} | ${pct(d.share)} |`),
    "",
    t("各项独立四舍五入，合计可能有尾差。","Independently rounded amounts may not sum to the displayed total."),
    "",
    t(`维持基期份额的同行毛利临界年增速为 **${pct(p.threshold)}**。高于它则英伟达份额下降。同行假设只改变分母。`,
      `The peer GP growth threshold is **${pct(p.threshold)}**. A higher rate reduces NVIDIA’s share. Peer growth affects the denominator only.`),
    "",
    t("同行毛利年增速与第五年占比","Peer GP growth and year-five share") + "　" +
      peerScenarios(p).map(x=>pct(x.rate,0) + " → " + pct(x.share)).join("　·　"),
    "",
    t(`[原始报价](<${url}>) $${r.quote.price} · ${r.quote.observedAt} · ${r.quote.shareBasis}。按 ${r.shareBasis} 换算，代回 $${r.repriced.toFixed(4)}，误差 $${r.residualPerShare.toFixed(6)} / 股。`,
      `[Source price](<${url}>) $${r.quote.price} · ${r.quote.observedAt} · ${r.quote.shareBasis}. On ${r.shareBasis} basis, repriced $${r.repriced.toFixed(4)}, residual $${r.residualPerShare.toFixed(6)} per share.`),
    "",
    assumptionLine(r,locale),
    "",
    t("## 研究判断与下一次核验","## Research notes and next check"),
    "",
    "- " + t("同行假设与反证　","Peer assumption and counterevidence — ") + (text(notes.thesis) || t("未填写","Unspecified")),
    "- " + t("下次核验　","Next check — ") + (text(notes.check) || t("未填写","Unspecified")),
    "",
    t("公司组合与模型预设为事后选定。价格证明文件可能晚于报价。仅为条件推算，不计入前瞻预测成绩。",
      "The cohort and model defaults were selected retrospectively. Quote evidence may be later. This conditional replay is excluded from forecast scores."),
    current.external ? t("外部文件导入，未在本机重算估值。","External file. Valuation was not recalculated locally.") : "",
    r.quoteOrigin === "csv" ? t("自带 CSV 报价，来源待研究者核查。","User-supplied CSV price. Please check its source.") : "",
    "",
    [req.pack,req.version,req.cohort,r.model].join(" · "),
    "",
    [r.createdAt, "Result "+r.resultId, r.snapshotId && "Snapshot "+r.snapshotId,record && "Case "+record.id].filter(Boolean).join(" · "),
  ]
  return body.join("\n") + "\n"
}

export function downloadFile(name:string, body:string, type:string) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([body],{type}))
  link.download = name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
