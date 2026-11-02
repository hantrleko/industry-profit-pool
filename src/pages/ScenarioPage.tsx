import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { Gate } from "../components/States.tsx"

export function ScenarioPage() {
  return <Gate>{(data) => <ScenarioBoard data={data} detail />}</Gate>
}
