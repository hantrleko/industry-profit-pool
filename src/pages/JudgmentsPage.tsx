import { useSyncExternalStore } from "react"
import { Callout, Gate } from "../components/States.tsx"
import { cn } from "../lib/format.ts"
import {
  clearJudgmentInputs,
  judgmentInputs,
  setJudgmentInputs,
  subscribeJudgments,
} from "../lib/judgment-store.ts"
import { evaluateJudgment } from "../lib/judgments.ts"
import type { JudgmentSpec, VerdictStatus } from "../lib/types.ts"

const STATUS_LABEL: Record<VerdictStatus, string> = {
  pending: "待验证",
  incomplete: "数据不足",
  confirmed: "成立",
  rejected: "不成立",
}

export function JudgmentsPage() {
  return (
    <Gate>
      {(data) => (
        <div className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl">三条可核验的判断</h2>
            <p className="text-sm text-muted">
              规则在资料编译日 {data.meta.compiledAt} 已经写死。验证日之前填入的数字只留在这台浏览器，不会写回资料文件，也不会被当成已披露事实。
            </p>
          </div>
          <Callout title="怎么算成立">
            <p>缺披露是数据不足，不是不成立。等于预先写好的边界算不成立。三条判断分别看存货顺序、资本开支拐点和台积电毛利率路径。</p>
          </Callout>
          <div className="space-y-4">
            {data.judgments.map((judgment) => (
              <JudgmentCard key={judgment.id} spec={judgment} />
            ))}
          </div>
        </div>
      )}
    </Gate>
  )
}

function JudgmentCard({ spec }: { spec: JudgmentSpec }) {
  const raw = useSyncExternalStore(
    subscribeJudgments,
    () => judgmentInputs(spec.id),
    () => judgmentInputs(spec.id),
  )
  const verdict = evaluateJudgment(spec, raw)
  const waiting = spec.verificationDate > "2026-11-02"

  const write = (key: string, value: string) => {
    setJudgmentInputs(spec.id, { ...raw, [key]: value })
  }

  return (
    <article className="rounded-lg border border-line bg-panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] tracking-widest text-faint">{spec.titleEn}</p>
          <h3 className="font-serif text-xl">{spec.title}</h3>
        </div>
        <p
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-xs",
            verdict.status === "pending" && "border-line text-muted",
            verdict.status === "incomplete" && "border-mist text-mist",
            verdict.status === "confirmed" && "border-sage text-sage",
            verdict.status === "rejected" && "border-clay text-clay",
          )}
        >
          {STATUS_LABEL[verdict.status]}
        </p>
      </div>
      <p className="mt-3 text-sm">{spec.claim}</p>
      <p className="mt-2 text-xs text-faint">
        验证日 {spec.verificationDate}
        {waiting ? " · 尚未到来" : ""}
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="text-sm text-copper">已观察的锚</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
            {spec.observedBasis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h4 className="mt-3 text-sm text-copper">这条判断不声称</h4>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
            {spec.notClaimed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm text-copper">判定规则</h4>
          <p className="mt-2 text-sm text-muted">{spec.rule}</p>
          <div className="mt-3 space-y-3">
            {spec.inputs.map((input) => (
              <label key={input.key} className="block text-sm">
                <span>{input.label}</span>
                <span className="ml-2 font-mono text-xs text-faint">{input.unit}</span>
                <input
                  value={raw[input.key] ?? ""}
                  onChange={(event) => write(input.key, event.target.value)}
                  inputMode="decimal"
                  className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 font-mono"
                  placeholder={input.hint}
                />
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-paper">{verdict.detail}</p>
          <button type="button" onClick={() => clearJudgmentInputs(spec.id)} className="mt-3 text-sm text-muted underline">
            清空这张工作表
          </button>
        </div>
      </div>
    </article>
  )
}
