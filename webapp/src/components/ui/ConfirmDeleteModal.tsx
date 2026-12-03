import { X } from "lucide-react"
import ModalOverlay from "./ModalOverlay"
import Button from "./Button"

interface ConfirmDeleteModalProps {
    isOpen: boolean
    title: string
    description: string
    itemName?: string
    confirmLabel?: string
    isDeleting?: boolean
    onClose: () => void
    onConfirm: () => void
}

export default function ConfirmDeleteModal({
    isOpen,
    title,
    description,
    itemName,
    confirmLabel = "Delete",
    isDeleting = false,
    onClose,
    onConfirm,
}: ConfirmDeleteModalProps) {
    if (!isOpen) return null

    return (
        <ModalOverlay onClose={onClose} ariaLabel={title} className="max-w-[420px]">
            <div className="px-5 py-3.5 border-b border-rule bg-paper flex items-center justify-between">
                <h2 className="font-serif text-[20px] font-medium text-ink">{title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isDeleting}
                    aria-label="Close modal"
                    className="p-1 text-ink-secondary hover:text-ink transition-colors"
                >
                    <X className="w-4 h-4" aria-hidden="true" />
                </button>
            </div>

            <div className="p-5 space-y-3">
                {itemName && (
                    <p className="text-[14px] text-ink">
                        Permanently delete <strong className="font-semibold">{itemName}</strong>?
                    </p>
                )}
                <div className="p-3 border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger text-[13px] leading-relaxed rounded-[2px]">
                    {description}
                </div>
            </div>

            <div className="px-5 py-3 border-t border-rule bg-paper flex justify-end gap-2">
                <Button variant="ghost" size="sm" fullWidth={false} onClick={onClose} disabled={isDeleting}>
                    Cancel
                </Button>
                <Button variant="danger" size="sm" fullWidth={false} onClick={onConfirm} disabled={isDeleting}>
                    {isDeleting ? "Deleting…" : confirmLabel}
                </Button>
            </div>
        </ModalOverlay>
    )
}
