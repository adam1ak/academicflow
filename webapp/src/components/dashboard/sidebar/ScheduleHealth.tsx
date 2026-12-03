import { usePlanStats } from "../../../hooks/usePlanStats"
import { usePlan } from "../../../context/PlanContext"
import Skeleton from "../../ui/Skeleton"

function ScheduleHealth() {
    const { isLoadingDetails } = usePlan()
    const { scheduleHealth } = usePlanStats()

    const rows = [
        { label: "Load balance", weight: "40%", value: scheduleHealth.loadBalance },
        { label: "Deadline spacing", weight: "35%", value: scheduleHealth.deadlineSpacing },
        { label: "Prereq coverage", weight: "25%", value: scheduleHealth.prereqCoverage },
    ]

    const standingColor =
        scheduleHealth.score >= 75
            ? "text-status-done"
            : scheduleHealth.score >= 50
              ? "text-status-warn"
              : "text-accent"

    return (
        <section className="px-4 md:px-6 py-5">
            <h2 className="font-serif text-[22px] font-medium text-ink leading-tight mb-3">
                Schedule health
            </h2>

            {isLoadingDetails ? (
                <div className="space-y-3 border-t border-rule-strong pt-4">
                    <Skeleton className="h-9 w-32" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
            ) : (
                <div className="border-t border-rule-strong pt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                        <div className="font-mono text-[32px] font-medium leading-none text-ink">
                            {scheduleHealth.score}
                            <span className="text-[14px] text-ink-secondary font-normal"> / 100</span>
                        </div>
                        <span className={`text-[13px] font-medium ${standingColor}`}>
                            {scheduleHealth.label}
                        </span>
                    </div>

                    <p className="text-[13px] text-ink-secondary mt-2 mb-4 leading-relaxed">
                        {scheduleHealth.description}. Weighted score of weekly balance, deadline spacing, and prerequisite coverage.
                    </p>

                    <div className="space-y-3">
                        {rows.map((row) => {
                            const isLow = row.value < 75
                            return (
                                <div
                                    key={row.label}
                                    className="grid grid-cols-[155px_1fr_42px] gap-2.5 items-center text-[13px]"
                                >
                                    <span className="text-ink">
                                        {row.label}{" "}
                                        <span className="text-[12px] text-ink-secondary">({row.weight})</span>
                                    </span>
                                    <div className="h-[5px] bg-rule overflow-hidden">
                                        <div
                                            className={`h-full ${isLow ? "bg-status-warn" : "bg-ink"}`}
                                            style={{ width: `${row.value}%` }}
                                        />
                                    </div>
                                    <span className="font-mono text-[12.5px] text-right text-ink">
                                        {row.value}%
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </section>
    )
}

export default ScheduleHealth
