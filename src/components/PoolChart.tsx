import { useState, type CSSProperties } from "react"
import { tickers,type Ticker } from "../industry/comparison.ts"
import { biggestMove,type SharePoint } from "../lib/comparisonPool.ts"
import { delta,labels,pct,usd,type Translate } from "../lib/impliedPool.ts"
import { useLocale } from "../i18n/use-t.ts"

function periodLabel(year:number,t:Translate) {
  return year===0?t("基期","Base"):t("第 "+year+" 年","Year "+year)
}
function color(id:Ticker) { return "var(--cp-"+id+")" }
export function Dot({id}:{id:Ticker}) {
  return <span className="cp-dot" style={{background:color(id)}} aria-hidden="true"/>
}
export function SplitBar({point,amount=false,scale=1}:{point:SharePoint;amount?:boolean;scale?:number}) {
  return <div className="cp-track" aria-hidden="true">
    <div style={{width:(scale*100)+"%"}} className="cp-bars">
      {point.members.map(m=><span key={m.id} style={{width:(100*m.share)+"%",backgroundColor:color(m.id)}}>{m.share*scale>.14 &&
        <b>{amount?usd(m.grossProfit):pct(m.share,1)}</b>}</span>)}
    </div>
  </div>
}
export function PoolChart({years}:{years:SharePoint[]}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const [mode,setMode] = useState<"share"|"gross"|"revenue">("share")
  const [solo,setSolo] = useState<Ticker>()
  const amount = mode!=="share"
  const display = years.map(row=>mode!=="revenue"?row:{
    year:row.year,total:row.members.reduce((s,m)=>s+m.revenue,0),
    members:row.members.map(m=>({...m,grossProfit:m.revenue,share:m.revenue/row.members.reduce((s,v)=>s+v.revenue,0)})),
  })
  const scale = Math.max(...display.map(p=>p.total))
  const move = biggestMove(years)
  const change = (years[5].total/years[0].total)**.2-1
  const series = solo && display.map(p=>p.members.find(m=>m.id===solo)!)
  const top = series?Math.max(...series.map(m=>amount?m.grossProfit:m.share)):0
  return <section className="cp-chart" aria-labelledby="cp-chart-title">
    <div className="rs-section-title">
      <h3 id="cp-chart-title">{mode==="share"?t("三家毛利份额","Gross profit shares"):mode==="gross"?t("三家毛利","Gross profit"):t("三家合并收入","Revenue")}</h3>
      <div className="cp-picks" role="group" aria-label={t("切换指标","View metric")}>
        {(["share","gross","revenue"] as const).map(k=><button key={k} aria-pressed={k===mode} onClick={()=>setMode(k)}>
          {k==="share"?t("占比","Share"):k==="gross"?t("毛利","Gross profit"):t("收入","Revenue")}</button>)}
      </div>
    </div>
    <div className="cp-caption">
      <p>{t("基期取各自年报，其后为模型年。金额以百万美元计。","Reported base, then model years. Amounts in USD million.")}</p>
      <p>{t("合计毛利五年复合增速","Total gross profit CAGR")} <b>{pct(change)}</b></p>
    </div>
    <div className="cp-chart-grid">
      <div className="cp-chart-head">
        <span>{t("期间","Period")}</span><span>{t("选择公司可单独查看","Select an issuer to isolate it")}</span>
        {tickers.map(id=><button key={id} aria-pressed={solo===id} onClick={()=>setSolo(solo===id?undefined:id)}><Dot id={id}/>{id.toUpperCase()}</button>)}
        <span>{mode==="revenue"?t("总收入","Revenue"):t("总毛利","Total GP")}</span>
      </div>
      {display.map((row,i)=>{
        const value = series?.[i]
        return <div key={i} className={"cp-chart-row"+(i===0?" cp-base":"")+(i===5?" cp-last":"")}>
          <b>{periodLabel(i,t)}</b>
          {value?<div className="cp-track" aria-hidden="true"><div style={{width:100*(amount?value.grossProfit:value.share)/top+"%",backgroundColor:color(value.id)}} className="cp-solo"/></div>:
            <SplitBar point={row} amount={amount} scale={amount?row.total/scale:1}/>}
          {row.members.map(m=><span key={m.id} style={{"--cp-marker":color(m.id)} as CSSProperties} className={solo===m.id?"cp-active":""}>
            <span className="sr-only">{m.id.toUpperCase()} </span>{amount?usd(m.grossProfit):pct(m.share)}</span>)}
          <b>{usd(row.total)}</b>
        </div>
      })}
    </div>
    <p className="cp-comment">{solo?<><button type="button" className="rs-link" onClick={()=>setSolo(undefined)}>{t("显示全部公司","Show all")}</button>
      {"　"}{t("柱长按所选公司的六期最大值缩放，份额分母仍含三家。","Bars scale to the issuer’s maximum. Shares still use all three firms.")}</>:
      <>{move.id.toUpperCase()} {t("的毛利份额变化","gross profit share change")} <b>{delta(move.delta)} {t("个百分点","pp")}</b>　·　{t("每期用未舍入毛利计算占比，独立四舍五入后合计可能相差 0.01 个百分点。","Shares use full precision. Displayed totals may differ by 0.01 pp.")}</>}</p>
  </section>
}
