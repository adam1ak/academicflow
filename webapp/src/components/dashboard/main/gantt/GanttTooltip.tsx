import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

export interface GanttTooltipItem {
    id: number
    week: number
    label: string
    type: string
    color: string
}

interface GanttTooltipProps {
    items: GanttTooltipItem[]
    leftPct: string
}

export default function GanttTooltip({ items, leftPct }: GanttTooltipProps) {
    const [activeIndex, setActiveIndex] = useState(0)

    if (items.length === 0) return null
    const d = items[activeIndex]

    return (
        <div
            className="absolute bg-surface border border-rule-strong rounded-[2px] p-2.5 shadow-md z-50 min-w-[180px]"
            style={{
                left: `${leftPct}%`,
                top: "50%",
                transform: "translate(-50%, -84px)",
                pointerEvents: items.length > 1 ? "auto" : "none",
            }}
        >
            <div className="flex items-center gap-1.5 mb-1">
                <span
                    className="w-2 h-2 inline-block shrink-0"
                    style={{ background: d.type === "exam" ? "var(--color-accent)" : d.color }}
                    aria-hidden="true"
                />
                <span className="font-mono text-[12px] text-ink-secondary capitalize">
                    {d.type} · W{d.week}
                </span>
            </div>
            <div className="font-sans text-[13px] font-medium text-ink leading-snug">{d.label}</div>

            {items.length > 1 && (
                <div className="flex items-center justify-between border-t border-rule mt-2 pt-1.5">
                    <button
                        type="button"
                        aria-label="Previous deadline"
                        onClick={(e) => {
                            e.stopPropagation()
                            setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
                        }}
                        className="text-ink-secondary hover:text-ink p-0.5"
                    >
                        <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-[12px] text-ink-secondary">
                        {activeIndex + 1} / {items.length}
                    </span>
                    <button
                        type="button"
                        aria-label="Next deadline"
                        onClick={(e) => {
                            e.stopPropagation()
                            setActiveIndex((prev) => (prev + 1) % items.length)
                        }}
                        className="text-ink-secondary hover:text-ink p-0.5"
                    >
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    )
}
