type AlertType = "info" | "success" | "warning" | "danger"

const severityMeta: Record<AlertType, { label: string; className: string }> = {
    danger: { label: "Critical", className: "text-accent" },
    warning: { label: "Warning", className: "text-status-warn" },
    info: { label: "Note", className: "text-ink-secondary" },
    success: { label: "Good", className: "text-status-done" },
}

interface AlertCardProps {
    type: AlertType
    title: string
    description: string
    actionLabel?: string
    onAction?: () => void
}

function AlertCard({ type = "danger", title, description, actionLabel, onAction }: AlertCardProps) {
    const sev = severityMeta[type] || severityMeta.info

    return (
        <li className="py-3 border-b border-rule last:border-b-0 flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
                <span className={`text-[12px] font-semibold ${sev.className}`}>{sev.label}</span>
                {actionLabel && onAction && (
                    <button
                        type="button"
                        onClick={onAction}
                        className="text-[12px] text-ink-secondary hover:text-ink underline underline-offset-2 transition-colors"
                    >
                        {actionLabel}
                    </button>
                )}
            </div>
            <p className="text-[14px] font-medium text-ink leading-snug">{title}</p>
            <p className="text-[13px] text-ink-secondary leading-relaxed">{description}</p>
        </li>
    )
}

export default AlertCard
