import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { ShareUrl } from "./components/ShareUrl.tsx"
import { Shell } from "./components/Shell.tsx"
import { LocaleProvider } from "./i18n/locale-context.tsx"
import { ChainProvider } from "./lib/chain-context.tsx"
import { PAGES_BASE } from "./lib/site.ts"
import { useShareHash } from "./lib/use-share.ts"
import { ChainPage } from "./pages/ChainPage.tsx"
import { JudgmentsPage } from "./pages/JudgmentsPage.tsx"
import { ReportPage } from "./pages/ReportPage.tsx"
import { ScenarioPage } from "./pages/ScenarioPage.tsx"
import { TimelinePage } from "./pages/TimelinePage.tsx"

function Fallback() {
  const hash = useShareHash()
  return <Navigate to={{ pathname: "/", hash }} replace />
}

export default function App() {
  return (
    <BrowserRouter basename={PAGES_BASE}>
      <LocaleProvider>
        <ChainProvider>
          <ShareUrl />
          <Shell>
            <Routes>
              <Route path="/" element={<ChainPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/scenario" element={<ScenarioPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/judgments" element={<JudgmentsPage />} />
              <Route path="*" element={<Fallback />} />
            </Routes>
          </Shell>
        </ChainProvider>
      </LocaleProvider>
    </BrowserRouter>
  )
}
