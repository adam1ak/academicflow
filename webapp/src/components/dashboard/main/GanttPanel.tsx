import { useRef, useState } from "react"
import { Maximize2, Minimize2, Plus } from "lucide-react"
import { useFullscreen } from "../../../hooks/useFullscreen"
import { usePlan } from "../../../context/PlanContext"
import { formatSemester } from "../../../utils/formatters"
import GanttChart from "./gantt/GanttChart"
import AddSubjectModal from "../../plan/AddSubjectModal"
import Skeleton from "../../ui/Skeleton"
import Button from "../../ui/Button"

export type LegendStatus = "active" | "upcoming" | "assignment" | "exam" | "project" | "task" | null

export function GanttPanel() {
    const ganttRef = useRef<HTMLElement>(null)
    const { isFullscreen, toggle } = useFullscreen(ganttRef)
    const { activePlan, subjects, isLoadingDetails } = usePlan()
    const [hoveredLegendStatus, setHoveredLegendStatus] = useState<LegendStatus>(null)
    const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false)

    const semesterLabel = activePlan?.semester ? formatSemester(activePlan.semester) : "Current Semester"
    const creditEstimate = subjects.length * 3

    const legendItems: { key: Exclude<LegendStatus, null>; label: string; swatchClass: string }[] = [
        { key: "active", label: "Active", swatchClass: "bg-paper border border-ink" },
        { key: "upcoming", label: "Blocked", swatchClass: "border border-dashed border-ink-secondary" },
        { key: "exam", label: "Exam", swatchClass: "bg-accent rotate-45" },
        { key: "assignment", label: "Assignment", swatchClass: "bg-status-warn" },
        { key: "project", label: "Project", swatchClass: "bg-accent-purple" },
        { key: "task", label: "Task", swatchClass: "bg-accent-pink" },
    ]

    return (
        <>
            {isAddSubjectOpen && <AddSubjectModal onClose={() => setIsAddSubjectOpen(false)} />}

            <section
                ref={ganttRef}
                className={`bg-surface flex flex-col min-w-0 ${isFullscreen ? "panel-full-screen" : "min-h-full"}`}
            >
                <header className="w-full flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-4 border-b border-rule bg-paper shrink-0">
                    <div>
                        <h1 className="font-serif text-[22px] font-medium text-ink leading-tight">
                            Semester timeline
                        </h1>
                        <p className="text-[12.5px] text-ink-secondary mt-0.5">
                            Weeks 1–12 · {semesterLabel} · <span className="font-mono">{creditEstimate}</span> ECTS
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="hidden lg:flex items-center gap-4 text-[12px] text-ink-secondary mr-1">
                            {legendItems.map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onMouseEnter={() => setHoveredLegendStatus(item.key)}
                                    onMouseLeave={() => setHoveredLegendStatus(null)}
                                    className="flex items-center gap-1.5 hover:text-ink transition-colors"
                                >
                                    <span className={`w-2.5 h-2.5 inline-block ${item.swatchClass}`} aria-hidden="true" />
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <Button
                            variant="primary"
                            size="sm"
                            fullWidth={false}
                            onClick={() => setIsAddSubjectOpen(true)}
                        >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Add subject
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            fullWidth={false}
                            onClick={toggle}
                            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                        >
                            {isFullscreen ? (
                                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                        </Button>
                    </div>
                </header>

                <div className="flex-1 min-h-0 overflow-x-auto p-4 md:p-6">
                    {isLoadingDetails ? (
                        <Skeleton className="w-full h-[240px]" />
                    ) : (
                        <GanttChart hoveredLegendStatus={hoveredLegendStatus} isFullscreen={isFullscreen} />
                    )}
                </div>
            </section>
        </>
    )
}
