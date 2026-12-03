import { usePlanHealth } from "../../hooks/usePlanHealth"
import { PlanData } from "../../types/plan"

interface PlanItemInterface {
    isActive?: boolean
    plan: PlanData
    onSelect: () => void
    onEdit: () => void
    onDelete: () => void
}

function PlanSelectorItem({ isActive, plan, onSelect, onEdit, onDelete }: PlanItemInterface) {
    const { score } = usePlanHealth(plan)

    return (
        <div
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-rule transition-colors ${
                isActive ? "bg-paper border-l-[3px] border-l-accent pl-[11px]" : "hover:bg-paper"
            }`}
        >
            <button
                type="button"
                onClick={onSelect}
                className="flex-1 min-w-0 text-left focus:outline-none"
            >
                <div className="flex items-center gap-2">
                    <span
                        className="w-2 h-2 rounded-[1px] shrink-0"
                        style={{
                            backgroundColor: plan.accent_color
                                ? `var(--color-accent-${plan.accent_color})`
                                : "var(--color-ink)",
                        }}
                        aria-hidden="true"
                    />
                    <span className={`text-[13px] truncate text-ink ${isActive ? "font-semibold" : "font-medium"}`}>
                        {plan.name}
                    </span>
                </div>
                <p className="font-mono text-[12px] text-ink-secondary mt-0.5 pl-4">
                    {plan.schedule.length} subject{plan.schedule.length !== 1 ? "s" : ""} · Health {score}
                </p>
            </button>

            <div className="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        onEdit()
                    }}
                    className="text-[12px] text-ink-secondary hover:text-ink underline underline-offset-2 px-1 py-0.5"
                    aria-label={`Edit ${plan.name}`}
                >
                    Edit
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        onDelete()
                    }}
                    className="text-[12px] text-ink-secondary hover:text-status-danger underline underline-offset-2 px-1 py-0.5"
                    aria-label={`Delete ${plan.name}`}
                >
                    Delete
                </button>
            </div>
        </div>
    )
}

export default PlanSelectorItem
