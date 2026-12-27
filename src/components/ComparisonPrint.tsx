import { quoteSource } from "../industry/quoteSource.ts"
import type { Study } from "../industry/comparisonCases.ts"
import { followed } from "../industry/comparisonCases.ts"
import { peerScenario,type Pool } from "../lib/comparisonPool.ts"
import { delta,pct,usd,type Translate } from "../lib/impliedPool.ts"
import { Dot,SplitBar } from "./PoolChart.tsx"

const short = (s:string)=>s.trim().length>105?s.trim().slice(0,102)+"…":s.trim()||"—"
export function ComparisonPrint({pool,study,t}:{pool:Pool;study:Study;t:Translate}) {
  const {priced,years} = pool
  const {request:req,resultId} = study.result
  const single = priced.length===1 && peerScenario(pool,priced[0].run,study.peerGrowth)
  const updates = followed(study)
  return <div className="cp-print">
    <div className="cp-print-top"><b>Eugene Finance　 /　{t("产业链利润池","Industry profit pool")}</b><span>{req.date} · {req.time} ET　 /　{t("历史回放","Historical replay")}</span></div>
    <h2>{t("股价隐含增长与毛利份额","Implied growth and gross profit shares")}</h2>
    {years&&<div className="cp-print-key">{t("基期毛利合计","Base gross profit")} <b>{usd(years[0].total)}</b>　→　{t("第五年","Year 5")} <b>{usd(years[5].total)}</b>
      <span>{t("五年毛利复合增速","Gross profit CAGR")}　<b>{pct((years[5].total/years[0].total)**.2-1)}</b></span></div>}
    <p>{t("合并收入模型　·　金额为百万美元，股价为美元　·　对齐年","Consolidated revenue · USD million except per share · Cohort")} {req.axis}</p>
    <h3>01　　 {t("相同时点，各自反解","Independent solutions at one cutoff")}</h3>
    <table><thead><tr><th>{t("公司","Issuer")}</th><th>{t("财年末","FY end")}</th><th>{t("股价","Price")}</th>
      <th>WACC</th><th>{t("目标毛利率","Target GM")}</th><th>{t("收入年增 1–5","CAGR 1–5")}</th><th>{t("6–10 年","Y6–10")}</th>
      <th>{t("永续","Term. g")}</th><th>{t("代回误差","Residual")}</th></tr></thead>
      <tbody>{priced.map(({run:r,row})=><tr key={r.id}><td><Dot id={r.id}/><b>{r.id.toUpperCase()}</b></td><td>{row.end}</td>
        <td>{r.price.toFixed(2)}</td><td>{pct(r.input.wacc)}</td><td>{pct(r.input.targetGrossMargin)}</td><td><b>{pct(r.growth)}</b></td>
        <td>{pct(r.input.volumeGrowthYears6to10)}</td><td>{pct(r.input.terminalGrowthRate)}</td><td>{r.residualPerShare.toFixed(5)}</td></tr>)}</tbody></table>
    {years?<><h3>02　　 {t("三家合并毛利与份额","Gross profit and shares")}</h3>
      <table><thead><tr><th>{t("期间","Period")}</th><th>{t("合计","Total")}</th><th>{t("毛利构成","Share mix")}</th>
        {years[0].members.map(m=><th key={m.id}><Dot id={m.id}/>{m.id.toUpperCase()}</th>)}</tr></thead>
      <tbody>{years.map(p=><tr key={p.year}><td>{p.year?t("第 "+p.year+" 年","Year "+p.year):t("基期","Base")}</td><td>{usd(p.total)}</td>
        <td style={{width:"27%"}}><SplitBar point={p}/></td>{p.members.map(m=><td key={m.id}>{usd(m.grossProfit)} · <b>{pct(m.share)}</b></td>)}</tr>)}</tbody></table>
      <div className="cp-print-change"><span>{t("第五年相对基期","Year 5 vs. base")}</span>
        {years[5].members.map((m,i)=><b key={m.id}>{m.id.toUpperCase()}　{delta(m.share-years[0].members[i].share)} pp</b>)}</div>
    </>:single?<><h3>02　　 {t("单家公司情景","Single issuer scenario")}</h3>
      <p>{t("同行合计毛利年增假设","Assumed peer GP growth")} {pct(study.peerGrowth)} · {t("第五年份额","Year 5 share")} {pct(single[5].share)}</p>
    </>:<p>{t("三家公司未齐，未计算共同份额。","Incomplete coverage. Joint shares withheld.")}</p>}
    <h3>03　　 {t("基期与可追溯来源","Reported bases and sources")}</h3>
    <table><thead><tr><th>{t("公司","Issuer")}</th><th>{t("收入","Revenue")}</th><th>{t("毛利","GP")}</th>
      <th>{t("净债务","Net debt")}</th><th>{t("股数（百万）","Shares (m)")}</th><th>{t("EV/收入","EV/Sales")}</th><th>{t("EV/毛利","EV/GP")}</th><th>10-K ↗</th><th>{t("报价依据","Price")} ↗</th></tr></thead>
      <tbody>{priced.map(({row,run:r,evSales,evGross})=><tr key={r.id}><td>{r.id.toUpperCase()} FY{row.fy}</td><td>{usd(row.revenue)}</td><td>{usd(row.grossProfit)}</td>
        <td>{usd(r.basis.netDebt)}</td><td>{usd(r.basis.shares)}</td><td>{evSales.toFixed(2)}×</td><td>{evGross.toFixed(2)}×</td><td><a href={row.sources[0].url}>{row.sources[0].accession}</a></td>
        <td><a href={quoteSource(r.quote.sourceUrl)}>{r.quoteOrigin==="filing"?"SEC":"CSV"} · {r.quote.price.toFixed(2)}</a></td></tr>)}</tbody></table>
    <p>{t("企业价值估算（EV）取股价乘基期股数，加基期净债务。倍数按基期年报计算。各项差额和份额按未舍入值计算。","EV uses price × base shares plus base net debt. Multiples use annual bases. Changes and shares use unrounded inputs.")}</p>
    <p>{t("基期取各自选定的年报，后续为相对模型年。博通含 VMware。分母只覆盖三家合并毛利，不能代表整个行业。","The base uses each selected annual filing, then relative model years. Broadcom includes VMware. Shares cover these three firms only.")}</p>
    <p>{t("按研究日折现，期末股数与净债务沿用基期。报价取当时交易价，佐证文件可能稍后提交。假设不代表分析师共识，回放不计入预测成绩。","Discounted at the cutoff with base debt and shares. Filings may document a close later. Assumptions are conditional. Replay is excluded from forecast scores.")}</p>
    <h3>04　　 {t("判断与下一次复核","Thesis and next review")}</h3>
    <p><b>{t("依据","Thesis")}　</b>{study.rationale?short(study.rationale):t("前五年收入增长与目标毛利率共同决定各公司毛利路径。","Revenue CAGR and target gross margin jointly drive each path.")}</p>
    <p><b>{t("跟踪","Monitor")}　</b>{study.watch?short(study.watch):t("下一次披露的合并 GAAP 毛利率。一个季度的偏离不足以检验五年增长。","Compare the next quarterly GAAP margin with the assumption. A quarter cannot settle a five-year thesis.")}</p>
    <p>{t("关联预测","Linked forecasts")} {updates.length} · {study.external?t("含外部数据，需复核","External data, verify sources"):t("历史情景，非投资建议","Historical scenario only")}</p>
    <footer>{req.cohort}　·　{req.model}　·　{req.version}　·　{req.tape}<br/>{resultId}</footer>
  </div>
}
