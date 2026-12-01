import { useId } from "react"
import { useT } from "../i18n/use-t.ts"
import type { ApplicationScenarioId, CompareSlot } from "../lib/application.ts"
import { buildDeskExport, deskCsv, exportFilename, triggerDownload } from "../lib/export-desk.ts"
import { htmlLang, type Locale } from "../lib/locale.ts"
import { DESK_VERSION_LABEL } from "../lib/site.ts"
import type { ChainFile } from "../lib/types.ts"
import { useShare } from "../lib/use-share.ts"

export function DeskExport({
  data,
  locale,
  shock,
  loadedId,
  compareLeft,
  compareRight,
  memo,
  onMemo,
  onReset,
  onStarted,
}: {
  data: ChainFile
  locale: Locale
  shock: number
  loadedId: ApplicationScenarioId | null
  compareLeft: CompareSlot
  compareRight: CompareSlot
  memo: string
  onMemo: (memo: string) => void
  onReset: () => void
  onStarted: (message: string) => void
}) {
  const t = useT()
  const titleId = useId()
  const hintId = useId()
  const overrides = useShare().elasticity

  const save = (kind: "json" | "csv" | "memo") => {
    const doc = buildDeskExport({
      data,
      version: DESK_VERSION_LABEL,
      locale,
      shockPct: shock,
      loadedScenarioId: loadedId,
      compareLeft,
      compareRight,
      memo,
      exportedAt: new Date().toISOString(),
      shareUrl: typeof window === "undefined" ? undefined : window.location.href,
      overrides,
    })
    const filename = exportFilename(kind, DESK_VERSION_LABEL, doc.compiledAt)
    if (kind === "json") {
      triggerDownload(filename, "application/json", `${JSON.stringify(doc, null, 2)}\n`)
    } else if (kind === "csv") {
      triggerDownload(filename, "text/csv;charset=utf-8", `\uFEFF${deskCsv(doc)}`)
    } else {
      triggerDownload(filename, "text/plain;charset=utf-8", doc.memo)
    }
    onStarted(t.exportStarted)
  }

  return (
    <section className="space-y-4" id="desk-export" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId} className="section-title">
          {t.exportTitle}
        </h2>
        <p className="section-lede">{t.exportLede}</p>
      </div>
      <div className="panel p-4">
        <label className="text-sm text-muted" htmlFor="research-memo" lang={htmlLang(locale)}>
          {t.memoLabel}
        </label>
        <textarea
          id="research-memo"
          className="field memo-field"
          value={memo}
          onChange={(event) => onMemo(event.target.value)}
          aria-describedby={hintId}
          spellCheck
        />
        <p id={hintId} className="mt-2 text-xs text-faint">
          {t.memoHint}
        </p>
        <div className="no-print mt-3 flex flex-wrap gap-2">
          <button type="button" id="export-json" className="btn btn-copper press" onClick={() => save("json")}>
            {t.exportJson}
          </button>
          <button type="button" id="export-csv" className="btn press" onClick={() => save("csv")}>
            {t.exportCsv}
          </button>
          <button type="button" id="export-memo" className="btn press" onClick={() => save("memo")}>
            {t.exportMemo}
          </button>
          <button type="button" className="btn press" onClick={onReset}>
            {t.memoReset}
          </button>
        </div>
      </div>
    </section>
  )
}
