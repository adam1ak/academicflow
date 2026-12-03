import AlertCard from "./AlertCard"
import { useAlerts } from "./useAlerts"
import { usePlan } from "../../../context/PlanContext"
import { useDashboardView } from "../../../context/DashboardViewContext"
import Skeleton from "../../ui/Skeleton"

function AlertsPanel() {
    const { isLoadingDetails } = usePlan()
    const { setActiveView } = useDashboardView()
    const activeAlerts = useAlerts()

    const criticalCount = activeAlerts.filter((a) => a.type === "danger").length
    const warningCount = activeAlerts.filter((a) => a.type === "warning").length

    return (
        <section className="px-4 md:px-6 py-5 border-b border-rule">
            <div className="flex items-baseline justify-between gap-3 mb-4">
                <h2 className="font-serif text-[22px] font-medium text-ink leading-tight">
                    Alerts
                </h2>
                {!isLoadingDetails && (
                    <span className="text-[12.5px] text-ink-secondary font-mono">
                        {criticalCount} critical · {warningCount} warning
                    </span>
                )}
            </div>

            {isLoadingDetails ? (
                <div className="space-y-3 border-t border-rule-strong pt-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-14 w-full" />
                    ))}
                </div>
            ) : activeAlerts.length === 0 ? (
                <div className="py-6 border-t border-rule-strong">
                    <p className="text-[13.5px] text-ink-secondary">
                        No scheduling conflicts or bottlenecks detected.
                    </p>
                </div>
            ) : (
                <ul className="border-t border-rule-strong">
                    {activeAlerts.map((alert, index) => {
                        const isGraphAlert = /bottleneck|cycle|blocked|prereq/i.test(
                            `${alert.title} ${alert.description}`
                        )
                        const isTimelineAlert = /week|exam|deadline|load|overload|cluster/i.test(
                            `${alert.title} ${alert.description}`
                        )

                        return (
                            <AlertCard
                                key={`${alert.title}-${index}`}
                                type={alert.type}
                                title={alert.title}
                                description={alert.description}
                                actionLabel={
                                    isGraphAlert
                                        ? "Inspect in graph →"
                                        : isTimelineAlert
                                          ? "View timeline →"
                                          : undefined
                                }
                                onAction={
                                    isGraphAlert
                                        ? () => setActiveView("graph")
                                        : isTimelineAlert
                                          ? () => setActiveView("timeline")
                                          : undefined
                                }
                            />
                        )
                    })}
                </ul>
            )}
        </section>
    )
}

export default AlertsPanel
