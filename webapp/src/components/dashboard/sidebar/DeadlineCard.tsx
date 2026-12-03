import { DeadlineResponse } from "../../../types/deadline"

interface DeadlineCardProps {
    deadline: DeadlineResponse
    onDelete: (deadline: DeadlineResponse) => void
}

function DeadlineCard({ deadline, onDelete }: DeadlineCardProps) {
    const dateObj = new Date(deadline.due_date)
    const isValidDate = !isNaN(dateObj.getTime())
    const monthShort = isValidDate
        ? dateObj.toLocaleDateString("en-US", { month: "short" })
        : "—"
    const dayNum = isValidDate ? String(dateObj.getDate()) : "—"
    const timeStr = isValidDate
        ? dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })
        : null

    let daysLeftText = ""
    let isUrgent = false

    if (isValidDate) {
        const diffTime = dateObj.getTime() - Date.now()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffTime < 0) {
            daysLeftText = "Overdue"
            isUrgent = true
        } else if (diffTime <= 48 * 60 * 60 * 1000) {
            const totalMinutes = Math.max(1, Math.ceil(diffTime / (60 * 1000)))
            const hours = Math.floor(totalMinutes / 60)
            const minutes = totalMinutes % 60
            daysLeftText = hours > 0 ? `in ${hours}h ${minutes}m` : `in ${minutes}m`
            isUrgent = true
        } else if (diffDays === 1) {
            daysLeftText = "Tomorrow"
            isUrgent = true
        } else {
            daysLeftText = `in ${diffDays} days`
            isUrgent = diffDays <= 3
        }
    }

    const typeLabel = deadline.type.charAt(0).toUpperCase() + deadline.type.slice(1)

    return (
        <li className="grid grid-cols-[54px_1fr_auto] gap-3.5 items-center py-3 border-b border-rule last:border-b-0">
            <div className="border-r border-rule pr-3">
                <div className="text-[12px] text-ink-secondary leading-tight">{monthShort}</div>
                <div className="font-mono text-[19px] font-medium text-ink leading-tight">{dayNum}</div>
            </div>

            <div className="min-w-0">
                <p className="text-[14px] font-medium text-ink truncate">
                    {deadline.title || "Untitled deadline"}
                </p>
                <p className="text-[12.5px] text-ink-secondary mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    {timeStr && <span className="font-mono">{timeStr}</span>}
                    {deadline.classroom && (
                        <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{deadline.classroom}</span>
                        </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className={deadline.type === "exam" ? "text-accent font-medium" : ""}>
                        {typeLabel}
                    </span>
                    {daysLeftText && (
                        <>
                            <span aria-hidden="true">·</span>
                            <span className={isUrgent ? "text-accent font-medium" : ""}>
                                {daysLeftText}
                            </span>
                        </>
                    )}
                </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    onClick={() => onDelete(deadline)}
                    className="text-[12px] text-ink-secondary hover:text-status-danger underline underline-offset-2 px-1 py-0.5 transition-colors"
                    aria-label={`Delete ${deadline.title}`}
                >
                    Delete
                </button>
            </div>
        </li>
    )
}

export default DeadlineCard
