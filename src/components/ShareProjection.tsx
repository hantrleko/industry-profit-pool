import { useEffect, useRef, useState } from "react"
import { useLocale } from "../i18n/use-t.ts"
import type { StudyResult } from "../industry/contract.ts"
import { labels, pct, delta, usd, type Projection, type Translate } from "../lib/impliedPool.ts"

function Trend({p,t}: {p:Projection;t:Translate}) {
  const frame = useRef<HTMLDivElement>(null)
  const [width,setWidth] = useState(600)
  useEffect(() => {
    if (!frame.current || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(entries => setWidth(Math.max(240,Math.floor(entries[0].contentRect.width))))
    observer.observe(frame.current)
    return () => observer.disconnect()
  },[])
  const h = width < 420 ? 210 : 239
  const x = (year:number) => 42 + year * (width-65)/5
  const lower = Math.max(0,Math.min(.5,Math.floor(Math.min(...p.path.map(a=>a.share)) * 10 - .4) / 10))
  const y = (ratio:number) => 20 + (1-ratio)/(1-lower)*(h-60)
  const ticks = Array.from({length:Math.round((1-lower)*10)+1},(_,i)=>1-i/10)
  const points = p.path.map(d=>x(d.year)+","+y(d.share)).join(" ")
  const up = p.difference >= 0
  const color = up ? "var(--color-copper)" : "var(--color-sage)"
  return <div ref={frame} className="rs-trend">
    <svg viewBox={`0 0 ${width} ${h}`} role="img" aria-labelledby="trend-title trend-desc">
      <title id="trend-title">{t("英伟达在三家公司毛利中的占比","NVIDIA share of cohort gross profit")}</title>
      <desc id="trend-desc">{p.path.map(d=>pct(d.share)).join(" → ")}</desc>
      {ticks.map((value,i)=><g key={i}>
        <line x1="38" x2={width-8} y1={y(value)} y2={y(value)} stroke="var(--color-line)" opacity=".68"/>
        <text x="31" y={y(value)+4} textAnchor="end">{pct(value,0)}</text>
      </g>)}
      <line x1="42" x2={width-8} y1={y(p.start.share)} y2={y(p.start.share)}
        stroke="#73695a" strokeDasharray="5 5" strokeWidth="1.4"/>
      <polyline stroke={color} strokeWidth="2.7" strokeLinejoin="round" fill="none" points={points}/>
      {p.path.map((d,i)=><g key={d.year}>
        <circle cx={x(i)} cy={y(d.share)} r={i === 0 || i === 5 ? 5.1 : 3.5}
          fill={i === 0 ? "var(--color-paper)" : color} stroke="var(--color-panel)" strokeWidth="1.5"/>
        <text x={x(i)} y={h-11} textAnchor="middle">{i ? (width < 400 ? "Y"+i : t(`第 ${i} 年`,"Y"+i)) : t("基期","Base")}</text>
      </g>)}
      <text x="40" y={y(p.start.share)+(up ? 20 : -13)} className="rs-label">{pct(p.start.share)}</text>
      <text x={width-10} textAnchor="end" y={y(p.end.share)+(up || y(p.end.share)>h-54 ? -13 : 20)}
        className="rs-label" style={{fill:color}}>{pct(p.end.share)}</text>
    </svg>
  </div>
}

export function PathTable({p,t}:{p:Projection;t:Translate}) {
  return <div className="rs-overflow" tabIndex={0} role="region" aria-label={t("逐年路径","Annual path")}>
    <table className="rs-table">
      <thead><tr><th>{t("模型期","Period")}</th><th>{t("英伟达收入","NVDA revenue")}</th>
        <th>{t("英伟达毛利","NVDA GP")}</th><th>{t("同行毛利","Peer GP")}</th>
        <th>{t("三家毛利","Total GP")}</th><th>{t("英伟达占比","Share")}</th></tr></thead>
      <tbody>{p.path.map(d=><tr key={d.year}>
        <th scope="row">{d.year ? "Y"+d.year : t("基期","Base")}</th>
        <td>{usd(d.revenue)}</td><td>{usd(d.grossProfit)}</td><td>{usd(d.peerProfit)}</td>
        <td>{usd(d.total)}</td><td>{pct(d.share)}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

export function ShareProjection({p,result,change,again}:{
  p: Projection; result:StudyResult; change:(rate:number)=>void; again:()=>void
}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const h = Number((p.peerGrowth*100).toFixed(3))
  return <>
    <div className="rs-board">
      <section className="rs-chart">
        <div className="rs-section-title">
          <h3>{t("英伟达第五年毛利占比","NVIDIA gross profit share in year five")}</h3>
          <span>NVDA / AMD / AVGO</span>
        </div>
        <div className="rs-figure" aria-live="polite">
          <strong data-testid="end-share">{pct(p.end.share)}</strong>
          <span>{t("较基期","vs.")} {pct(p.start.share)}　<b data-testid="share-delta">{delta(p.difference)} {t("个百分点","pp")}</b></span>
        </div>
        <Trend p={p} t={t}/>
        <p>{t("虚线标出基期占比。各公司从自己的财年末起算，模型年并非同一自然年。","Dashed line shows the base. Model years advance from each issuer’s fiscal year-end.")}</p>
        <div className="rs-threshold">
          {t("要维持基期份额，AMD 与博通的合计毛利需年增 ","For a flat share, AMD and Broadcom combined gross profit must grow ")}
          <b data-testid="threshold">{pct(p.threshold)}</b>{t("。"," a year.")}
        </div>
      </section>
      <section className="rs-controls">
        <div className="rs-section-title">
          <h3>{t("同行情景","Peer scenario")}</h3>
          <button type="button" className="rs-link" onClick={()=>change(.15)}>{t("恢复默认","Reset")}</button>
        </div>
        <label htmlFor="peer-rate" className="rs-range-head">
          <span>{t("合计毛利年增速","Peer GP growth")}</span>
          <output htmlFor="peer-rate">{h}%</output>
        </label>
        <input id="peer-rate" type="range" min="0" max="35" step=".5" value={h} aria-valuetext={h+"%"}
          onChange={e=>change(Number(e.target.value)/100)}/>
        <div className="rs-presets">
          {[10,15,20,25].map(rate=><button type="button" key={rate} aria-pressed={h === rate}
            onClick={()=>change(rate/100)}>{rate}%</button>)}
        </div>
        <p>{t("只调整 AMD 与博通合计毛利。股价和英伟达的反解路径保持不变。","This changes the peer denominator only. NVIDIA’s price and implied path stay fixed.")}</p>
        <div className="rs-fixed">
          <div><span>{t("折现率 WACC","WACC")}</span><b>{pct(result.input.wacc,1)}</b></div>
          <div><span>{t("目标毛利率","Target margin")}</span><b>{pct(result.input.targetGrossMargin,1)}</b></div>
          <button type="button" className="rs-link" onClick={again}>{t("回估值台调整假设","Edit in valuation")} ↗</button>
        </div>
      </section>
    </div>
    <div className="rs-metrics">
      <div><p>{t("前五年隐含收入年增速","Implied annual revenue growth")}</p><b data-testid="result-growth">{pct(result.growth)}</b></div>
      <div><p>{t("英伟达第五年毛利 · 百万美元","Y5 NVDA gross profit · USD million")}</p><b>{usd(p.end.grossProfit)}</b></div>
      <div><p>{t("代回价格 · 美元 / 股","Repriced · USD per share")}</p><b>{result.repriced.toFixed(4)}</b></div>
    </div>
    <details className="rs-disclose" open>
      <summary>{t("逐年计算","Annual calculation")}　·　{t("百万美元","USD million")}</summary>
      <PathTable p={p} t={t}/>
      <p>{t("占比 = 英伟达毛利 ÷（英伟达毛利 + 同行基期毛利 × (1 + 同行年增速)ᵗ）。使用未舍入值，表中金额四舍五入。","Share = NVDA GP / (NVDA GP + initial peer GP × (1 + peer growth)ᵗ). Calculations use unrounded amounts.")}</p>
    </details>
  </>
}
