import { quoteSource } from "./quoteSource.ts"
import { delta,pct,usd,type Translate } from "../lib/impliedPool.ts"
import { peerScenario,type Pool } from "../lib/comparisonPool.ts"
import { followed,type Study } from "./comparisonCases.ts"
import { saveText } from "./comparison.ts"

export const stem = (s:Study)=>s.result.runs.map(run=>run.id.toUpperCase()).join("-")+"-"+s.result.request.date+"-"+s.result.resultId.slice(0,8)
export function studyCSV(pool:Pool,peerGrowth?:number) {
  const peer = pool.priced.length===1&&peerGrowth!==undefined ? peerScenario(pool,pool.priced[0].run,peerGrowth) : null
  const fields = ["research_date_ET","cutoff_ET","observed_at","cohort","axis","ticker","fy","end","model_year",
    "close_basis_usd","WACC","target_GM","implied_sales_CAGR","Y6_10","terminal_g","repriced_usd","residual_usd",
    "sales_usdm","gross_profit_usdm","pool_gp_usdm","share","share_change_pp","baseline","result_id","base_shares_m","base_net_debt_usdm","equity_proxy_usdm","EV_proxy_usdm","EV_base_sales","EV_base_GP","path_basis","assumed_peer_growth","assumed_peer_gp_usdm"]
  const rows = pool.priced.flatMap(({run:r,row,baseShare,equity,ev,evSales,evGross})=>[{year:0,...r.basis},...r.path].map(p=>{
    const req = pool.result.request
    const total = p.year===0?pool.audit.total:pool.years?.[p.year].total??peer?.[p.year].total
    const share = total?p.grossProfit/total:null
    return [req.date,req.time,r.quote.observedAt,req.cohort,req.axis,r.id.toUpperCase(),row.fy,row.end,p.year,
      r.price,r.input.wacc,r.input.targetGrossMargin,r.growth,r.input.volumeGrowthYears6to10,r.input.terminalGrowthRate,
      r.repriced,r.residualPerShare,p.revenue,p.grossProfit,total,share,share!==null&&baseShare!==null?100*(share-baseShare):null,
      r.baselineId,pool.result.resultId,r.basis.shares,r.basis.netDebt,equity,ev,evSales,evGross,
      pool.years?"joint":peer?"assumed_peers":"incomplete",peer?peerGrowth:null,peer?.[p.year].peerGross].join(",")
  }))
  return [fields.join(","),...rows].join("\r\n")+"\r\n"
}
const escapeNote = (x:string)=>x.replace(/[\\*_[\]\x60<>!#|()]/g,"\\$&").replace(/\r?\n/g,"\n> ")
export function comparisonMemo(pool:Pool,s:Study,t:Translate) {
  const {request:r,resultId} = s.result
  const lines = [
    "# "+t("股价隐含增长与毛利份额","Implied growth and gross profit shares"),
    "",r.date+" · "+r.time+" ET · "+t("历史回放","Historical replay")+" · "+r.cohort+" · USD million","",
    t("按公司合并报表计算。各公司按自己的财年推进，博通包含 VMware。份额仅指这三家公司的合计毛利。","Consolidated figures on issuer-specific fiscal calendars. Broadcom includes VMware. The denominator is the three firms’ gross profit."),
    "",t("以下为固定假设下的反解。事后申报文件用于核对历史报价，预设不代表当日共识。","Conditional reverse DCF. Later filings document the historical close. Presets are scenario assumptions."),
    "",t("| 公司 | 财年末 | 股价 USD | WACC | 目标毛利率 | 前五年收入年增 | 后五年 | 永续增长 | 代回误差 USD |",
       "| Ticker | FY end | USD | WACC | GM | CAGR Y1–5 | Y6–10 | Terminal g | Residual USD |"),
    "|---|---|---:|---:|---:|---:|---:|---:|---:|",
    ...pool.priced.map(({run:x,row})=>[x.id.toUpperCase(),row.end,x.price.toFixed(2),pct(x.input.wacc),pct(x.input.targetGrossMargin),
      pct(x.growth),pct(x.input.volumeGrowthYears6to10),pct(x.input.terminalGrowthRate),x.residualPerShare.toFixed(6)].join(" | ")),
    "",
  ]
  if (pool.years) {
    lines.push(t("## 三条独立路径，共同分母","## One denominator across three paths"),"",
      t("| 期 | 毛利合计 | NVDA | AMD | AVGO |","| Period | Total GP | NVDA | AMD | AVGO |"),"|---|---:|---:|---:|---:|")
    for (const p of pool.years) lines.push([p.year||t("基期","Base"),usd(p.total),...p.members.map(m=>usd(m.grossProfit)+" · "+pct(m.share))].join(" | "))
    const y0 = pool.years[0]
    lines.push("",t("第五年相对基期的份额变化（百分点）","Year 5 share change vs base (pp)")+"　"+
      pool.years[5].members.map((m,i)=>m.id.toUpperCase()+" "+delta(m.share-y0.members[i].share)).join(" · "))
  } else if (pool.priced.length===1 && pool.audit.complete) {
    const scenario = peerScenario(pool,pool.priced[0].run,s.peerGrowth)!
    lines.push(t("外生同行毛利年增","Assumed peer GP growth")+" "+pct(s.peerGrowth)+"　·　"+
      t("目标公司第五年份额","Target share in year 5")+" "+pct(scenario[5].share))
  } else lines.push(t("三家结果不全，暂停联合份额计算。","Incomplete group. Joint shares unavailable."))
  lines.push("","## "+t("证据与口径","Evidence and scope"),"")
  lines.push(t("企业价值估算取每股价格乘基期股数，再加基期净债务。倍数按各自基期年报计算。","EV proxy uses price times base shares plus base net debt. Multiples use each issuer’s annual base."),"")
  for (const {run:x,row,evSales,evGross} of pool.priced) {
    const a = row.sources[0]
    const source = new URL(quoteSource(x.quote.sourceUrl)).href.replace(/\(/g,"%28").replace(/\)/g,"%29")
    lines.push("- "+x.id.toUpperCase()+" · EV / "+t("收入","sales")+" "+evSales.toFixed(2)+"× · EV / "+t("毛利","GP")+" "+evGross.toFixed(2)+"× · [10-K "+a.accession+"]("+a.url+") · ["+t("报价","Quote")+" "+x.quote.observedAt+"]("+source+") · "+x.quote.shareBasis+" · "+(x.snapshotId??"—"))
  }
  lines.push("","## "+t("判断与跟踪","Thesis and follow-up"),"","> "+escapeNote(s.rationale||"—"),"","> "+escapeNote(s.watch||"—"),"")
  for (const e of followed(s)) lines.push("- "+escapeNote([e.companyId.toUpperCase(),e.period,e.metric,e.lower+"–"+e.upper+e.unit,e.outcome,e.reviews.at(-1)?.conclusion??"—"].join(" · ")))
  if (s.external) lines.push("",t("含外部文件，来源需另核。","Includes external data. Verify provenance."))
  lines.push("",r.model+" · "+r.version+" · "+r.tape+" · "+resultId,"")
  return lines.join("\n")
}
export function downloadStudy(pool:Pool,s:Study,format:"md"|"csv"|"json",t:Translate) {
  if (format==="csv") saveText("\ufeff"+studyCSV(pool,s.peerGrowth),stem(s)+".csv","text/csv")
  if (format==="md") saveText(comparisonMemo(pool,s,t),stem(s)+".md","text/markdown")
  if (format==="json") saveText(JSON.stringify(s.result,null,2)+"\n",stem(s)+".json")
}
