import { useMemo, useState } from "react"
import { usePlan } from "../../../context/PlanContext"
import { useDashboardView } from "../../../context/DashboardViewContext"
import Skeleton from "../../ui/Skeleton"
import Button from "../../ui/Button"

const TOTAL_WEEKS = 12

function WeeklyLoad() {
    const { activePlan, subjects, isLoadingDetails } = usePlan()
    const { setActiveView } = useDashboardView()
    const schedule = activePlan?.schedule ?? []
    const maxConcurrent = activePlan?.max_concurrent ?? 3

    const currentWeek = useMemo(() => {
        if (!activePlan?.start_date) return 1
        const startDate = new Date(activePlan.start_date)
        const diffDays = Math.max(0, Math.floor((Date.now() - startDate.getTime()) / (24 * 60 * 60 * 1000)))
        const wk = Math.floor(diffDays / 7) + 1
        return wk >= 1 && wk <= TOTAL_WEEKS ? wk : 1
    }, [activePlan?.start_date])

    const [selectedWeek, setSelectedWeek] = useState<number>(currentWeek)

    const weekEntries = useMemo(() => {
        const subjectStatusMap = new Map(subjects.map((s) => [s.name, s.is_completed]))
        const weeks = Array.from({ length: TOTAL_WEEKS }, (_, i) => ({
            week: i + 1,
            count: 0,
            activeSubjects: [] as string[],
        }))

        schedule.forEach((item) => {
            const isCompleted = subjectStatusMap.get(item.name) ?? false
            if (!isCompleted) {
                for (let w = item.start_time; w < item.end_time; w++) {
                    if (w >= 0 && w < TOTAL_WEEKS) {
                        weeks[w].count += 1
                        weeks[w].activeSubjects.push(item.name)
                    }
                }
            }
        })
        return weeks
    }, [schedule, subjects])

    const maxScale = Math.max(maxConcurrent + 2, ...weekEntries.map((w) => w.count), 5)
    const thresholdTopPct = (((maxScale - maxConcurrent) / maxScale) * 100).toFixed(1)
    const selectedData = weekEntries.find((w) => w.week === selectedWeek) ?? weekEntries[0]

    return (
        <section className="px-4 md:px-6 py-5">
            <div className="flex items-baseline justify-between gap-3 mb-4 flex-wrap">
                <h2 className="font-serif text-[22px] font-medium text-ink leading-tight">
                    Weekly load
                </h2>
                <Button
                    variant="ghost"
                    size="sm"
                    fullWidth={false}
                    onClick={() => setActiveView("timeline")}
                >
                    Open timeline →
                </Button>
            </div>

            {isLoadingDetails ? (
                <Skeleton className="h-[160px] w-full" />
            ) : (
                <>
                    {/* Live selected-week readout */}
                    <div className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2.5 bg-surface border border-rule rounded-[2px] mb-4 text-[13px]">
                        <div className="min-w-0">
                            <strong className="font-medium text-ink">
                                Week {selectedData.week}
                                {selectedData.week === currentWeek ? " (Current)" : ""}
                            </strong>
                            <span className="text-ink-secondary"> — </span>
                            <span className="font-mono text-ink">
                                {selectedData.count} of {maxConcurrent} concurrent limit
                            </span>
                            <p className="text-[12.5px] text-ink-secondary mt-0.5 truncate">
                                {selectedData.activeSubjects.length > 0
                                    ? selectedData.activeSubjects.join(", ")
                                    : "No active subjects scheduled"}
                            </p>
                        </div>

                        <span
                            className={`text-[12px] font-semibold shrink-0 ${
                                selectedData.count > maxConcurrent
                                    ? "text-status-warn"
                                    : selectedData.week === currentWeek
                                      ? "text-accent"
                                      : "text-status-done"
                            }`}
                        >
                            {selectedData.count > maxConcurrent
                                ? `+${selectedData.count - maxConcurrent} over limit`
                                : selectedData.week === currentWeek
                                  ? "Current week"
                                  : "Within limit"}
                        </span>
                    </div>

                    {/* Desktop upright plot with Y-axis & headroom above dashed limit */}
                    <div className="hidden sm:grid grid-cols-[36px_1fr] gap-2">
                        <div className="relative h-[112px] font-mono text-[12px] text-ink-secondary text-right pr-1" aria-hidden="true">
                            <span className="absolute right-1 top-0 -translate-y-1/2 leading-none">{maxScale}</span>
                            <span
                                className="absolute right-1 -translate-y-1/2 leading-none text-status-warn font-medium"
                                style={{ top: `${thresholdTopPct}%` }}
                            >
                                {maxConcurrent}
                            </span>
                            <span className="absolute right-1 bottom-0 translate-y-1/2 leading-none">0</span>
                        </div>

                        <div className="relative h-[112px] border-l border-rule border-b border-b-rule-strong">
                            <div
                                className="absolute left-0 right-0 border-t border-dashed border-status-warn pointer-events-none z-10"
                                style={{ top: `${thresholdTopPct}%` }}
                            />
                            <div className="absolute inset-0 grid grid-cols-12 gap-1.5 px-1.5 items-end">
                                {weekEntries.map((entry) => {
                                    const isNow = entry.week === currentWeek
                                    const isOver = entry.count > maxConcurrent
                                    const isSel = entry.week === selectedWeek
                                    const heightPct = Math.min(100, (entry.count / maxScale) * 100)

                                    const fillClass = isOver
                                        ? "bg-status-warn"
                                        : isNow
                                          ? "bg-accent"
                                          : "bg-[#2B2A27]"

                                    return (
                                        <button
                                            key={entry.week}
                                            type="button"
                                            onClick={() => setSelectedWeek(entry.week)}
                                            title={`Week ${entry.week}: ${entry.count} active subject${entry.count !== 1 ? "s" : ""}`}
                                            aria-label={`Week ${entry.week}: ${entry.count} active subjects`}
                                            aria-pressed={isSel}
                                            className="h-full flex items-end p-0 group"
                                        >
                                            <span
                                                className={`w-full rounded-t-[1px] transition-all duration-150 ${fillClass} ${
                                                    isSel ? "ring-2 ring-ink ring-offset-1" : "group-hover:opacity-80"
                                                }`}
                                                style={{ height: entry.count === 0 ? "2px" : `${heightPct}%` }}
                                            />
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="col-start-2 grid grid-cols-12 gap-1.5 px-1.5 pt-1 font-mono text-[12px] text-ink-secondary text-center">
                            {weekEntries.map((entry) => (
                                <span
                                    key={entry.week}
                                    className={entry.week === currentWeek ? "text-accent font-semibold" : ""}
                                >
                                    {entry.week}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Mobile 4x3 compact grid */}
                    <div className="grid grid-cols-4 gap-1.5 sm:hidden">
                        {weekEntries.map((entry) => {
                            const isNow = entry.week === currentWeek
                            const isOver = entry.count > maxConcurrent
                            const isSel = entry.week === selectedWeek
                            return (
                                <button
                                    key={entry.week}
                                    type="button"
                                    onClick={() => setSelectedWeek(entry.week)}
                                    className={`p-2 text-left border rounded-[2px] ${
                                        isOver
                                            ? "border-status-warn bg-status-warn-bg"
                                            : isNow
                                              ? "border-accent bg-accent-soft"
                                              : "border-rule bg-surface"
                                    } ${isSel ? "ring-1 ring-ink" : ""}`}
                                >
                                    <span className="block font-mono text-[12px] text-ink-secondary">
                                        W{entry.week}
                                    </span>
                                    <span className="block font-mono text-[13px] font-semibold text-ink">
                                        {entry.count} subj
                                    </span>
                                </button>
                            )
                        })}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-[12px] text-ink-secondary">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-[#2B2A27] inline-block" aria-hidden="true" />
                            Within limit
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-accent inline-block" aria-hidden="true" />
                            Current week
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-status-warn inline-block" aria-hidden="true" />
                            Over limit (&gt;{maxConcurrent})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-4 border-t border-dashed border-status-warn inline-block" aria-hidden="true" />
                            {maxConcurrent}-course limit
                        </span>
                    </div>
                </>
            )}
        </section>
    )
}

export default WeeklyLoad
