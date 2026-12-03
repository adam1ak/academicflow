import { useState } from "react"
import { Plus } from "lucide-react"
import { usePlan } from "../../context/PlanContext"
import CreatePlanModal from "../plan/CreatePlanModal"
import Button from "../ui/Button"

export function EmptyPlansState() {
    const { refreshPlans, setActivePlanId } = usePlan()
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    return (
        <div className="flex items-center justify-center min-h-full px-4 py-10">
            <div className="w-full max-w-[540px] bg-surface border border-rule-strong rounded-[2px] p-6 md:p-8">
                <h1 className="font-serif text-[26px] font-medium text-ink leading-tight">
                    Start your semester plan
                </h1>
                <p className="text-[14px] text-ink-secondary mt-2 leading-relaxed">
                    You do not have any study plans yet. Create your first plan to unlock the prerequisite graph, semester timeline, and AI Academic Advisor.
                </p>

                <ol className="border-t border-rule mt-5 mb-6 divide-y divide-rule text-[13.5px]">
                    <li className="grid grid-cols-[28px_1fr] gap-2.5 py-3">
                        <span className="font-mono text-accent font-medium">1</span>
                        <div>
                            <strong className="font-medium text-ink">Name your semester</strong> — set your target concurrent course limit.
                        </div>
                    </li>
                    <li className="grid grid-cols-[28px_1fr] gap-2.5 py-3">
                        <span className="font-mono text-accent font-medium">2</span>
                        <div>
                            <strong className="font-medium text-ink">Add subjects and prerequisites</strong> — AcademicFlow checks for dependency cycles automatically.
                        </div>
                    </li>
                    <li className="grid grid-cols-[28px_1fr] gap-2.5 py-3">
                        <span className="font-mono text-accent font-medium">3</span>
                        <div>
                            <strong className="font-medium text-ink">Track deadlines and export</strong> — download iCalendar (.ics) or printable A4 PDF reports anytime.
                        </div>
                    </li>
                </ol>

                <Button
                    variant="primary"
                    size="md"
                    fullWidth={false}
                    onClick={() => setIsCreateOpen(true)}
                >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Create first study plan
                </Button>
            </div>

            {isCreateOpen && (
                <CreatePlanModal
                    onClose={() => setIsCreateOpen(false)}
                    onSuccess={async (newPlanId) => {
                        await refreshPlans()
                        setActivePlanId(newPlanId)
                    }}
                />
            )}
        </div>
    )
}
