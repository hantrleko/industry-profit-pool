import "../industry/research.css"
import { useLocale } from "../i18n/use-t.ts"
import { delta, designChange, labels, pct, usd } from "../lib/impliedPool.ts"
import type { ChainFile } from "../lib/types.ts"

export function DesignChange({data,axis,selected,open}:{data:ChainFile;axis:number;selected:boolean;open:()=>void}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const change = designChange(data,axis)
  const nv = change?.rows.find(r => r.id === "nvda")
  return <section className="rs-change">
    <div className="rs-section-title">
      <div>
        <p className="kicker">{t("设计环节 · 四家公司","Design · Four companies")}　{axis-1} → {axis}</p>
        <h2>{t("谁拿走了新增毛利？","Who captured the increase in gross profit?")}</h2>
      </div>
      <button type="button" id="nvda-replay-open" className="btn btn-copper press" onClick={open}>{t("查看英伟达的价格要求","Explore NVIDIA’s implied growth")}　→</button>
    </div>
    {!change || !nv ? <p>{t("两年可比成员不齐，暂停计算。","Both periods require the same four companies.")}</p> : <>
      <p>{t("英伟达毛利占比","NVIDIA share")} <b>{pct(nv.prior)} → {pct(nv.share)}</b>
        {nv.contribution != null && <>　·　{t("占四家毛利净增额的 ","Share of net increase ")}<b>{pct(nv.contribution)}</b></>}</p>
      <details key={String(selected)} open={selected}>
        <summary>{t("查看四家公司明细","View four-company figures")}　·　{t("百万美元","USD million")}</summary>
        <div className="rs-overflow" role="region" aria-label={t("四家公司历史毛利","Historical gross profit")} tabIndex={0}>
          <table className="rs-table">
            <thead><tr><th>{t("公司","Issuer")}</th><th>{axis-1}</th><th>{axis}</th><th>{t("增量","Change")}</th>
              <th>{t("新增贡献","Contribution")}</th><th>{t("期末占比","End share")}</th><th>{t("变化 / 百分点","Change / pp")}</th></tr></thead>
            <tbody>{change.rows.map(row => <tr key={row.id}>
              <th scope="row">{row.id.toUpperCase()}</th><td>{usd(row.before)}</td><td>{usd(row.after)}</td><td>{usd(row.increase)}</td>
              <td>{row.contribution == null ? "—" : pct(row.contribution)}</td><td>{pct(row.share)}</td><td>{delta(row.change)}</td>
            </tr>)}</tbody>
            <tfoot><tr><th>{t("合计","Total")}</th><td>{usd(change.before)}</td><td>{usd(change.after)}</td>
              <td>{usd(change.increase)}</td><td>{change.increase > 0 ? "100%" : "—"}</td><td>100%</td><td>—</td></tr></tfoot>
          </table>
        </div>
        <p>{t("这是含高通的历史统计。按研究日回放时，只有英伟达、AMD 和博通具备已核对的申报时点。","Historical figures include QCOM. Only NVIDIA, AMD and Broadcom have verified filing times for replay.")}</p>
      </details>
    </>}
  </section>
}
