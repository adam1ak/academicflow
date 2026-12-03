import { RefObject } from "react"
import { GanttRowData, GanttDeadlineMark } from "./ganttUtils"
import { usePlan } from "../../../../context/PlanContext"
import { useToggleCompleteMutation } from "../../../../hooks/queries/useToggleCompleteMutation"
import Button from "../../../ui/Button"

interface GanttDetailsCardProps {
    cardRef: RefObject<HTMLDivElement | null>
    selectedRowName: string | null
    displayedRow: GanttRowData | null
    getBarLabel: (status: string) => string
    deadlineMarks: GanttDeadlineMark[]
    assignedDeadlinesMap: Map<number, string>
    setHoveredCardDeadlineId: (id: number | null) => void
    isFullscreen: boolean
}

export default function GanttDetailsCard({
    cardRef,
    selectedRowName,
    displayedRow,
    getBarLabel,
    deadlineMarks,
    assignedDeadlinesMap,
    setHoveredCardDeadlineId,
}: GanttDetailsCardProps) {
    const { activePlanId, subjects } = usePlan()
    const toggleMutation = useToggleCompleteMutation(activePlanId)

    if (!selectedRowName || !displayedRow) return null

    const targetSubject = subjects.find((s) => s.name === displayedRow.name)
    const rowDeadlines = deadlineMarks.filter(
        (d) => assignedDeadlinesMap.get(d.id) === displayedRow.name
    )

    return (
        <div
            ref={cardRef}
            onClick={(e) => e.stopPropagation()}
            className="mt-4 p-4 border border-rule-strong bg-paper rounded-[2px] flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
            <div>
                <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="font-serif text-[20px] font-medium text-ink leading-tight">
                        {displayedRow.name}
                    </h3>
                    <span className="font-mono text-[12px] text-ink-secondary">
                        {getBarLabel(displayedRow.status)}
                    </span>

                    {targetSubject && (
                        <Button
                            variant={displayedRow.status === "completed" ? "secondary" : "primary"}
                            size="sm"
                            fullWidth={false}
                            disabled={toggleMutation.isPending}
                            onClick={() => toggleMutation.mutate(targetSubject.id)}
                        >
                            {displayedRow.status === "completed" ? "Done (Click to undo)" : "Mark Complete"}
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-ink-secondary text-[13px]">
                    <span>
                        Room: <strong className="font-mono font-medium text-ink">{displayedRow.classroom || "—"}</strong>
                    </span>
                    <span>
                        Schedule:{" "}
                        <strong className="font-mono font-medium text-ink">
                            W{displayedRow.startWeek + 1}–W{displayedRow.endWeek}
                        </strong>
                    </span>
                    <span>
                        Duration:{" "}
                        <strong className="font-mono font-medium text-ink">{displayedRow.duration} weeks</strong>
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-1.5 md:items-end">
                <span className="text-[12px] font-medium text-ink-secondary">Deadlines</span>
                <div className="flex flex-wrap gap-2 md:justify-end">
                    {rowDeadlines.length === 0 ? (
                        <span className="text-[12.5px] text-ink-secondary">No deadlines for this subject</span>
                    ) : (
                        rowDeadlines.map((d) => (
                            <span
                                key={d.id}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-rule bg-surface text-[12px] font-mono text-ink cursor-default"
                                onMouseEnter={() => setHoveredCardDeadlineId(d.id)}
                                onMouseLeave={() => setHoveredCardDeadlineId(null)}
                            >
                                <span
                                    className="w-2 h-2 inline-block shrink-0"
                                    style={{ background: d.type === "exam" ? "var(--color-accent)" : d.color }}
                                    aria-hidden="true"
                                />
                                {d.label} (W{d.week})
                            </span>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
