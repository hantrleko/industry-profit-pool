import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { ShareUrl } from "./components/ShareUrl.tsx"
import { Shell } from "./components/Shell.tsx"
import { RoutePending } from "./components/States.tsx"
import { LocaleProvider } from "./i18n/locale-context.tsx"
import { ChainProvider } from "./lib/chain-context.tsx"
import { PAGES_BASE } from "./lib/site.ts"
import { useShareHash } from "./lib/use-share.ts"
import { ChainPage } from "./pages/ChainPage.tsx"

const RollingPage = lazy(() => import("./pages/RollingPage.tsx"))
const ComparisonPage = lazy(() => import("./pages/ComparisonPage.tsx"))
const ExpectationsPage = lazy(() => import("./pages/ExpectationsPage.tsx"))
const TimelinePage = lazy(() => import("./pages/TimelinePage.tsx").then((module) => ({ default: module.TimelinePage })))
const ScenarioPage = lazy(() => import("./pages/ScenarioPage.tsx").then((module) => ({ default: module.ScenarioPage })))
const ReportPage = lazy(() => import("./pages/ReportPage.tsx").then((module) => ({ default: module.ReportPage })))
const JudgmentsPage = lazy(() => import("./pages/JudgmentsPage.tsx").then((module) => ({ default: module.JudgmentsPage })))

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
            <Suspense fallback={<RoutePending />}>
              <Routes>
                <Route path="/" element={<ChainPage />} />
                <Route path="/expectations/rolling" element={<RollingPage />} />
                <Route path="/expectations/compare" element={<ComparisonPage />} />
                <Route path="/expectations" element={<ExpectationsPage />} />
                <Route path="/timeline" element={<TimelinePage />} />
                <Route path="/scenario" element={<ScenarioPage />} />
                <Route path="/report" element={<ReportPage />} />
                <Route path="/judgments" element={<JudgmentsPage />} />
                <Route path="*" element={<Fallback />} />
              </Routes>
            </Suspense>
          </Shell>
        </ChainProvider>
      </LocaleProvider>
    </BrowserRouter>
  )
}
