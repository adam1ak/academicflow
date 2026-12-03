import { usePlan } from "../../context/PlanContext"
import { usePlanStats } from "../../hooks/usePlanStats"
import { formatSemester } from "../../utils/formatters"

export function ContextStrip() {
    const { activePlan, isLoadingDetails } = usePlan()
    const { completion, creditLoad, activeCourses } = usePlanStats()

    if (!activePlan) return null

    return (
        <div className="h-9 shrink-0 px-4 md:px-6 border-b border-rule bg-surface flex items-center justify-between gap-4 text-[12.5px] text-ink-secondary">
            <div className="flex items-center gap-2 min-w-0 truncate">
                {activePlan.semester && (
                    <>
                        <strong className="font-medium text-ink">{formatSemester(activePlan.semester)}</strong>
                        <span aria-hidden="true">·</span>
                    </>
                )}
                {isLoadingDetails ? (
                    <span>Loading schedule…</span>
                ) : (
                    <span className="truncate">
                        <span className="font-mono text-ink">{activeCourses.value}</span> subjects ({completion.description})
                    </span>
                )}
            </div>

            {!isLoadingDetails && (
                <div className="hidden sm:flex items-center gap-3 shrink-0 font-mono text-[12px]">
                    <span>{creditLoad.value}</span>
                    <span aria-hidden="true">·</span>
                    <span>Max {activePlan.max_concurrent} concurrent</span>
                </div>
            )}
        </div>
    )
}
