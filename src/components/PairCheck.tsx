import { useState } from "react"
import type { Pool } from "../lib/comparisonPool.ts"
import { getShare } from "../lib/share.ts"
import { delta,pct,type Translate } from "../lib/impliedPool.ts"
import { Dot } from "./PoolChart.tsx"

export function PairCheck({pool,t}:{pool:Pool;t:Translate}) {
  const {priced,years}=pool
  const pairs=priced.flatMap((_,i)=>priced.flatMap((_,j)=>j>i?[[i,j]]:[]))
  const [selection,select]=useState(()=>{
    const {duelLeft,duelRight}=getShare()
    return Math.max(0,pairs.findIndex(([a,b])=>[priced[a].run.id,priced[b].run.id].every(id=>id===duelLeft||id===duelRight)))
  })
  const [a,b]=pairs[selection]??pairs[0]
  const left=priced[a],right=priced[b]
  const rows:[string,number,number,"pp"|"x"][]=[
    [t("前五年收入年增","Revenue CAGR"),left.run.growth,right.run.growth,"pp"],
    [t("五年毛利复合增速","Gross profit CAGR"),left.grossCagr,right.grossCagr,"pp"],
    ["WACC",left.run.input.wacc,right.run.input.wacc,"pp"],
    [t("目标毛利率","Target margin"),left.run.input.targetGrossMargin,right.run.input.targetGrossMargin,"pp"],
    [t("EV / 收入","EV / sales"),left.evSales,right.evSales,"x"],
    [t("EV / 毛利","EV / gross profit"),left.evGross,right.evGross,"x"],
  ]
  if (years) {
    const shares=(year:number,i:number)=>years[year].members[i].share
    rows.push([t("基期毛利份额","Base share"),shares(0,a),shares(0,b),"pp"],
      [t("第五年毛利份额","Year 5 share"),shares(5,a),shares(5,b),"pp"])
  }
  return <details className="cp-details" data-testid="pair-check">
    <summary>{t("两两对照估值和增长要求","Compare two firms in detail")}</summary>
    {pairs.length>1&&<div className="cp-picks" role="group" aria-label={t("选择公司组合","Select pair")}>
      {pairs.map(([i,j],k)=><button key={k} aria-pressed={selection===k} onClick={()=>select(k)}>
        {priced[i].run.id.toUpperCase()} / {priced[j].run.id.toUpperCase()}</button>)}
    </div>}
    <p className="cp-footnote">{t("差额按左侧公司减右侧公司计算。","Spread is left minus right. ")}
      {years?t("仅切换展示对象，份额分母始终包含三家。","The denominator still includes all three firms."):
        t("缺少第三条路径，份额不予计算。","Missing third path. Shares withheld.")}</p>
    <table className="cp-pair"><thead><tr>
      <th>{t("指标","Metric")}</th>
      {[left,right].map(({run:r})=><th key={r.id}><Dot id={r.id}/>{r.id.toUpperCase()}</th>)}
      <th>{t("差额","Spread")}</th>
    </tr></thead><tbody>{rows.map(([name,x,y,unit])=><tr key={name}>
      <th scope="row">{name}</th><td>{unit==="pp"?pct(x):x.toFixed(2)+"×"}</td><td>{unit==="pp"?pct(y):y.toFixed(2)+"×"}</td>
      <td>{unit==="pp"?delta(x-y)+" pp":(x>=y?"+":"")+(x-y).toFixed(2)+"×"}</td>
    </tr>)}</tbody></table>
  </details>
}
