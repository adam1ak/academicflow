import { useEffect, useMemo, useRef, useState } from "react"
import { usePlan } from "../../../../context/PlanContext"
import { LegendStatus } from "../GanttPanel"
import GanttRow from "./GanttRow"
import GanttDetailsCard from "./GanttDetailsCard"
import {
    TOTAL_WEEKS,
    LABEL_WIDTH,
    GanttRowData,
    GanttDeadlineMark,
    buildRows,
    mapDeadlines,
    hashCode,
} from "./ganttUtils"

interface GanttChartProps {
    hoveredLegendStatus: LegendStatus
    isFullscreen: boolean
}

export default function GanttChart({ hoveredLegendStatus, isFullscreen }: GanttChartProps) {
    const { activePlan, subjects, deadlines } = usePlan()
    const schedule = activePlan?.schedule ?? []
    const [selectedRowName, setSelectedRowName] = useState<string | null>(null)
    const [hoveredCardDeadlineId, setHoveredCardDeadlineId] = useState<number | null>(null)

    const rows = useMemo(() => buildRows(schedule, subjects), [schedule, subjects])

    const deadlineMarks = useMemo(
        () => mapDeadlines(deadlines, activePlan?.start_date),
        [deadlines, activePlan?.start_date]
    )

    const assignedDeadlinesMap = useMemo(() => {
        const map = new Map<number, string>()
        deadlineMarks.forEach((d) => {
            const activeRows = rows.filter((r) => d.week > r.startWeek && d.week <= r.endWeek)
            if (activeRows.length > 0) {
                const selectedRow = activeRows[hashCode(d.label) % activeRows.length]
                map.set(d.id, selectedRow.name)
            }
        })
        return map
    }, [deadlineMarks, rows])

    const currentWeek = useMemo(() => {
        if (!activePlan?.start_date) return null
        const startDate = new Date(activePlan.start_date)
        const today = new Date()
        const diffMs = today.getTime() - startDate.getTime()
        const diffDays = Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)))
        const week = Math.floor(diffDays / 7) + 1
        return week >= 1 && week <= TOTAL_WEEKS ? week : null
    }, [activePlan?.start_date])

    const isRowDimmed = (row: GanttRowData) => {
        if (selectedRowName !== null) return selectedRowName !== row.name
        if (!hoveredLegendStatus) return false
        if (hoveredLegendStatus === "active") return row.status !== "ready"
        if (hoveredLegendStatus === "upcoming") return row.status !== "blocked"
        const rowDeadlines = deadlineMarks.filter((d) => assignedDeadlinesMap.get(d.id) === row.name)
        return !rowDeadlines.some((d) => d.type.toLowerCase() === hoveredLegendStatus)
    }

    const isMarkerDimmed = (d: GanttDeadlineMark) => {
        if (hoveredCardDeadlineId !== null) return d.id !== hoveredCardDeadlineId
        if (!hoveredLegendStatus) return false
        if (["active", "upcoming"].includes(hoveredLegendStatus)) return false
        return d.type !== hoveredLegendStatus
    }

    const containerRef = useRef<HTMLDivElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const [displayedRow, setDisplayedRow] = useState<GanttRowData | null>(null)

    useEffect(() => {
        let startedInside = false
        const handleMouseDown = (e: MouseEvent) => {
            startedInside = containerRef.current?.contains(e.target as Node) || false
        }
        const handleMouseUp = (e: MouseEvent) => {
            const endedInside = containerRef.current?.contains(e.target as Node) || false
            if (!startedInside && !endedInside) {
                setSelectedRowName(null)
            }
        }
        document.addEventListener("mousedown", handleMouseDown)
        document.addEventListener("mouseup", handleMouseUp)
        return () => {
            document.removeEventListener("mousedown", handleMouseDown)
            document.removeEventListener("mouseup", handleMouseUp)
        }
    }, [])

    const selectedRow = useMemo(
        () => rows.find((r) => r.name === selectedRowName) || null,
        [selectedRowName, rows]
    )

    useEffect(() => {
        if (selectedRow) {
            setDisplayedRow(selectedRow)
        }
    }, [selectedRow])

    const getBarLabel = (status: string): string => {
        switch (status) {
            case "completed":
                return "Completed"
            case "blocked":
                return "Blocked"
            case "ready":
                return "Active"
            default:
                return ""
        }
    }

    if (rows.length === 0) {
        return (
            <div className="flex items-center justify-center text-ink-secondary text-[13.5px] min-h-[160px] text-center">
                No schedule data yet. Add subjects to build your semester timeline.
            </div>
        )
    }

    return (
        <div
            ref={containerRef}
            className={`gantt-container min-w-[680px] w-full ${selectedRowName !== null ? "gantt-has-selection" : ""}`}
        >
            {/* Week header */}
            <div
                className="flex pb-2 mb-1 border-b border-rule-strong"
                style={{ paddingLeft: `${LABEL_WIDTH + 8}px`, paddingRight: "16px" }}
            >
                {Array.from({ length: TOTAL_WEEKS }, (_, i) => {
                    const weekNum = i + 1
                    const isNow = currentWeek === weekNum
                    return (
                        <div
                            key={weekNum}
                            className={`flex-1 text-center font-mono text-[12px] ${
                                isNow ? "text-accent font-semibold" : "text-ink-secondary"
                            }`}
                        >
                            W{weekNum}
                        </div>
                    )
                })}
            </div>

            <div className="relative">
                {rows.map((row, idx) => (
                    <GanttRow
                        key={row.name}
                        row={row}
                        deadlineMarks={deadlineMarks}
                        assignedDeadlinesMap={assignedDeadlinesMap}
                        isDimmed={isRowDimmed(row)}
                        isSelected={selectedRowName === row.name}
                        onRowClick={() =>
                            setSelectedRowName((prev) => (prev === row.name ? null : row.name))
                        }
                        isMarkerDimmed={isMarkerDimmed}
                        getBarLabel={getBarLabel}
                        currentWeek={currentWeek}
                        rowIdx={idx}
                        hoveredLegendStatus={hoveredLegendStatus}
                        hoveredCardDeadlineId={hoveredCardDeadlineId}
                        isFullscreen={isFullscreen}
                    />
                ))}
            </div>

            <GanttDetailsCard
                cardRef={cardRef}
                selectedRowName={selectedRowName}
                displayedRow={displayedRow}
                getBarLabel={getBarLabel}
                deadlineMarks={deadlineMarks}
                assignedDeadlinesMap={assignedDeadlinesMap}
                setHoveredCardDeadlineId={setHoveredCardDeadlineId}
                isFullscreen={isFullscreen}
            />
        </div>
    )
}
