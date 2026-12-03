import { PillVariant } from "../../hooks/useStatusStyles"

interface PillTabProps {
    label: string
    variant?: PillVariant
    isActive?: boolean
    onClick?: () => void
}

function PillTab({ label, isActive = false, onClick }: PillTabProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={isActive}
            className={`capitalize px-3 py-1.5 border rounded-[2px] text-[12.5px] font-medium transition-colors ${
                isActive
                    ? "border-rule-strong bg-surface text-ink shadow-[inset_2px_0_0_var(--color-accent)]"
                    : "border-rule bg-paper text-ink-secondary hover:border-ink hover:text-ink"
            }`}
        >
            {label}
        </button>
    )
}

export default PillTab
