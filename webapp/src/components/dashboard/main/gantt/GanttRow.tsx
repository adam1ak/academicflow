import { useState, useMemo } from "react"
import { LegendStatus } from "../GanttPanel"
import GanttTooltip, { GanttTooltipItem } from "./GanttTooltip"
import {
    TOTAL_WEEKS,
    LABEL_WIDTH,
    ROW_HEIGHT,
    BAR_HEIGHT,
    GanttRowData,
    GanttDeadlineMark,
} from "./ganttUtils"

interface GanttRowProps {
    row: GanttRowData
    deadlineMarks: GanttDeadlineMark[]
    assignedDeadlinesMap: Map<number, string>
    isDimmed: boolean
    isSelected: boolean
    onRowClick: () => void
    isMarkerDimmed: (d: GanttDeadlineMark) => boolean
    getBarLabel: (status: string) => string
    currentWeek: number | null
    rowIdx: number
    hoveredLegendStatus: LegendStatus
    hoveredCardDeadlineId: number | null
    isFullscreen: boolean
}

export default function GanttRow({
    row,
    deadlineMarks,
    assignedDeadlinesMap,
    isDimmed,
    isSelected,
    onRowClick,
    isMarkerDimmed,
    getBarLabel,
    currentWeek,
    hoveredLegendStatus,
    hoveredCardDeadlineId,
    isFullscreen,
}: GanttRowProps) {
    const [hoveredWeek, setHoveredWeek] = useState<number | null>(null)

    const leftPct = ((row.startWeek / TOTAL_WEEKS) * 100).toFixed(2)
    const widthPct = ((row.duration / TOTAL_WEEKS) * 100).toFixed(2)

    const rowDeadlines = deadlineMarks.filter((d) => assignedDeadlinesMap.get(d.id) === row.name)

    const weekEntries = useMemo(() => {
        const map = new Map<number, typeof rowDeadlines>()
        rowDeadlines.forEach((d) => {
            const list = map.get(d.week) || []
            list.push(d)
            map.set(d.week, list)
        })
        return Array.from(map.entries())
    }, [rowDeadlines])

    const rowHeight = isFullscreen ? 56 : Math.max(ROW_HEIGHT, 48)
    const barHeight = isFullscreen ? 32 : Math.max(BAR_HEIGHT, 26)

    const barStyle: React.CSSProperties =
        row.status === "completed"
            ? {
                  backgroundColor: "var(--color-status-done-bg)",
                  border: "1px solid var(--color-status-done)",
                  color: "var(--color-status-done)",
              }
            : row.status === "blocked"
              ? {
                    background:
                        "repeating-linear-gradient(135deg, transparent 0 4px, rgba(20,20,20,0.06) 4px 5px)",
                    border: "1px dashed var(--color-ink-secondary)",
                    color: "var(--color-ink-secondary)",
                }
              : {
                    backgroundColor: "var(--color-paper)",
                    border: "1px solid var(--color-ink)",
                    color: "var(--color-ink)",
                }

    return (
        <div
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            onClick={(e) => {
                e.stopPropagation()
                onRowClick()
            }}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onRowClick()
                }
            }}
            className={`gantt-row flex items-center border-b border-rule cursor-pointer ${
                isSelected ? "selected" : ""
            }`}
            style={{
                height: `${rowHeight}px`,
                opacity: isDimmed ? 0.2 : 1,
            }}
        >
            <div style={{ width: `${LABEL_WIDTH}px`, flexShrink: 0, paddingRight: "12px" }}>
                <div
                    className="gantt-row-name font-sans text-[13.5px] font-medium text-ink truncate"
                    title={row.name}
                >
                    {row.name}
                </div>
                <div className="font-mono text-[12px] text-ink-secondary truncate">
                    {row.classroom || "—"} · {row.duration}W
                </div>
            </div>

            <div className="flex-1 relative" style={{ height: "100%", marginRight: "16px" }}>
                <div className="absolute inset-0 flex pointer-events-none">
                    {Array.from({ length: TOTAL_WEEKS }, (_, i) => {
                        const isCurrentBoundary = currentWeek !== null && i + 1 === currentWeek
                        return (
                            <div
                                key={i}
                                className="flex-1"
                                style={{
                                    borderLeft:
                                        i === 0
                                            ? "none"
                                            : isCurrentBoundary
                                              ? "1.5px solid var(--color-accent)"
                                              : "1px solid var(--color-rule)",
                                }}
                            />
                        )
                    })}
                </div>

                <div
                    className={`gantt-bar-status-${row.status} rounded-[2px] flex items-center px-2.5 overflow-hidden`}
                    style={{
                        position: "absolute",
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        top: "50%",
                        transform: "translateY(-50%)",
                        height: `${barHeight}px`,
                        zIndex: 2,
                        ...barStyle,
                    }}
                >
                    <span className="font-mono text-[12px] font-medium whitespace-nowrap truncate">
                        {getBarLabel(row.status)} · W{row.startWeek + 1}–{row.endWeek}
                    </span>
                </div>

                {weekEntries.map(([week, list]) => {
                    const d = list[0]
                    const isFirstWeek = week === row.startWeek + 1
                    const targetWeek = isFirstWeek ? week : week - 0.5
                    const markerLeftPct = ((targetWeek / TOTAL_WEEKS) * 100).toFixed(2)

                    const hasCardHover = list.some((item) => hoveredCardDeadlineId === item.id)
                    const hasLegendHover = list.some(
                        (item) => hoveredLegendStatus === item.type.toLowerCase()
                    )
                    const isHighlighted = hasLegendHover || hasCardHover
                    const isHovered = hoveredWeek === week
                    const anyDimmed = list.every((item) => isMarkerDimmed(item))

                    return (
                        <div
                            key={week}
                            style={{
                                position: "absolute",
                                left: `${markerLeftPct}%`,
                                top: "50%",
                                transform: "translate(-50%, -50%)",
                                width: "24px",
                                height: "24px",
                                zIndex: isHovered ? 40 : isHighlighted ? 25 : 3,
                                pointerEvents: anyDimmed ? "none" : "auto",
                            }}
                            onMouseEnter={() => setHoveredWeek(week)}
                            onMouseLeave={() => setHoveredWeek(null)}
                            onClick={(e) => {
                                if (isSelected) e.stopPropagation()
                            }}
                        >
                            <div
                                className="gantt-deadline-marker"
                                style={{
                                    position: "absolute",
                                    left: "50%",
                                    top: "50%",
                                    transform:
                                        isHighlighted || isHovered
                                            ? "translate(-50%, -50%) rotate(45deg) scale(1.25)"
                                            : "translate(-50%, -50%) rotate(45deg)",
                                    width: "10px",
                                    height: "10px",
                                    background:
                                        d.type === "exam" ? "var(--color-accent)" : d.color,
                                    borderRadius: "1px",
                                    border: "2px solid var(--color-surface)",
                                    opacity: anyDimmed ? 0.15 : 1,
                                    cursor: "pointer",
                                }}
                            />
                            {isHovered && (
                                <GanttTooltip items={list as GanttTooltipItem[]} leftPct="50" />
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
