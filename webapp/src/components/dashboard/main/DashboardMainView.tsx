import { DAGPanel, GanttPanel } from ".."
import Deadlines from "../sidebar/Deadlines"
import WeeklyLoad from "../sidebar/WeeklyLoad"
import AlertsPanel from "../sidebar/AlertsPanel"
import ScheduleHealth from "../sidebar/ScheduleHealth"
import { useDashboardView } from "../../../context/DashboardViewContext"

function DashboardMainView() {
    const { activeView } = useDashboardView()

    if (activeView === "timeline") {
        return (
            <main className="min-h-full bg-surface">
                <GanttPanel />
            </main>
        )
    }

    if (activeView === "graph") {
        return (
            <main className="min-h-full bg-surface">
                <DAGPanel />
            </main>
        )
    }

    return (
        <main className="min-h-full grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] items-stretch">
            <div className="border-b lg:border-b-0 lg:border-r border-rule min-w-0 flex flex-col">
                <Deadlines />
                <WeeklyLoad />
            </div>
            <div className="min-w-0 flex flex-col">
                <AlertsPanel />
                <ScheduleHealth />
            </div>
        </main>
    )
}

export default DashboardMainView
