import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Shell } from "./components/Shell.tsx"
import { ChainProvider } from "./lib/chain-context.tsx"
import { ChainPage } from "./pages/ChainPage.tsx"
import { JudgmentsPage } from "./pages/JudgmentsPage.tsx"
import { ReportPage } from "./pages/ReportPage.tsx"
import { ScenarioPage } from "./pages/ScenarioPage.tsx"
import { TimelinePage } from "./pages/TimelinePage.tsx"

export default function App() {
  return (
    <BrowserRouter basename="/industry-profit-pool">
      <ChainProvider>
        <Shell>
          <Routes>
            <Route path="/" element={<ChainPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/scenario" element={<ScenarioPage />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/judgments" element={<JudgmentsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
      </ChainProvider>
    </BrowserRouter>
  )
}
