import { useState } from "react"
import { Plus } from "lucide-react"
import { usePlan } from "../../../context/PlanContext"
import { useError } from "../../../context/ErrorContext"
import { deleteDeadline } from "../../../api/deadlines"
import { DeadlineResponse } from "../../../types/deadline"
import DeadlineCard from "./DeadlineCard"
import AddDeadlineModal from "../../plan/AddDeadlineModal"
import ConfirmDeleteModal from "../../ui/ConfirmDeleteModal"
import Skeleton from "../../ui/Skeleton"
import Button from "../../ui/Button"

function Deadlines() {
    const { deadlines, isLoadingDetails, refreshDetails } = usePlan()
    const { showSuccess, showError } = useError()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [deletingDeadline, setDeletingDeadline] = useState<DeadlineResponse | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleConfirmDelete = async () => {
        if (!deletingDeadline) return
        try {
            setIsDeleting(true)
            await deleteDeadline(deletingDeadline.id)
            await refreshDetails()
            showSuccess(`Deleted deadline "${deletingDeadline.title}".`)
            setDeletingDeadline(null)
        } catch {
            showError("Failed to delete deadline.")
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <section className="px-4 md:px-6 py-5 border-b border-rule">
            <div className="flex items-baseline justify-between gap-3 mb-4 flex-wrap">
                <h2 className="font-serif text-[22px] font-medium text-ink leading-tight">
                    Upcoming deadlines
                </h2>

                <Button
                    variant="primary"
                    size="sm"
                    fullWidth={false}
                    onClick={() => setIsModalOpen(true)}
                >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Deadline
                </Button>
            </div>

            {isLoadingDetails ? (
                <div className="space-y-3 border-t border-rule-strong pt-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-12 w-full" />
                    ))}
                </div>
            ) : deadlines.length === 0 ? (
                <div className="py-8 text-center border-t border-rule-strong">
                    <p className="text-[13.5px] text-ink-secondary">
                        No upcoming deadlines yet. Add an exam, project, or assignment to track it here.
                    </p>
                </div>
            ) : (
                <ul className="border-t border-rule-strong">
                    {deadlines.map((deadline) => (
                        <DeadlineCard
                            key={deadline.id}
                            deadline={deadline}
                            onDelete={(d) => setDeletingDeadline(d)}
                        />
                    ))}
                </ul>
            )}

            {isModalOpen && (
                <AddDeadlineModal
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={refreshDetails}
                />
            )}

            {deletingDeadline && (
                <ConfirmDeleteModal
                    isOpen={!!deletingDeadline}
                    title="Delete Deadline"
                    description="This deadline will be permanently removed from your schedule and calendar exports."
                    itemName={deletingDeadline.title}
                    isDeleting={isDeleting}
                    onClose={() => setDeletingDeadline(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </section>
    )
}

export default Deadlines
