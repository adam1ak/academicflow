import React, { useEffect } from "react"
import { Plus } from "lucide-react"
import PlanSelectorItem from "./PlanSelectorItem"
import { usePlan } from "../../context/PlanContext"
import { PlanData } from "../../types/plan"

interface PlanSelectorProps {
    isOpen: boolean
    onClose: () => void
    createPlanModal: () => void
    onEditPlan: (plan: PlanData) => void
    onDeletePlan: (plan: PlanData) => void
    position: { top: number; left: number }
    innerRef: React.RefObject<HTMLDivElement | null>
}

function PlanSelector({
    isOpen,
    onClose,
    createPlanModal,
    onEditPlan,
    onDeletePlan,
    position,
    innerRef,
}: PlanSelectorProps) {
    const { plans, activePlanId, setActivePlanId } = usePlan()

    useEffect(() => {
        if (!isOpen) return
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        window.addEventListener("keydown", handleKey)
        return () => window.removeEventListener("keydown", handleKey)
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <div
            ref={innerRef}
            role="menu"
            aria-label="Study plans"
            style={{ top: position.top, left: Math.max(8, Math.min(position.left, window.innerWidth - 308)) }}
            className="fixed z-50 w-[300px] max-w-[calc(100vw-16px)] bg-surface border border-rule-strong rounded-[2px] shadow-lg overflow-hidden"
        >
            <div className="max-h-[300px] overflow-y-auto">
                {plans.length === 0 ? (
                    <p className="px-3.5 py-4 text-[13px] text-ink-secondary">No study plans yet.</p>
                ) : (
                    plans.map((plan) => (
                        <PlanSelectorItem
                            key={plan.id}
                            plan={plan}
                            isActive={plan.id === activePlanId}
                            onSelect={() => {
                                setActivePlanId(plan.id)
                                onClose()
                            }}
                            onEdit={() => {
                                onEditPlan(plan)
                                onClose()
                            }}
                            onDelete={() => {
                                onDeletePlan(plan)
                                onClose()
                            }}
                        />
                    ))
                )}
            </div>

            <button
                type="button"
                onClick={createPlanModal}
                className="flex gap-1.5 items-center justify-center w-full text-[13px] text-ink font-medium py-2.5 bg-paper hover:bg-surface border-t border-rule transition-colors"
            >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                New study plan
            </button>
        </div>
    )
}

export default PlanSelector
