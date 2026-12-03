import { X } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import ModalOverlay from "./ModalOverlay"
import Button from "./Button"

interface LogoutModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
}

function LogoutModal({ isOpen, onClose, onConfirm }: LogoutModalProps) {
    const { user } = useAuth()

    if (!isOpen) return null

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
        : user?.email?.slice(0, 2).toUpperCase() || "??"

    return (
        <ModalOverlay onClose={onClose} ariaLabel="Account and sign out" className="max-w-[380px]">
            <div className="px-5 py-3.5 border-b border-rule bg-paper flex items-center justify-between">
                <h2 className="font-serif text-[20px] font-medium text-ink">Account</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="p-1 text-ink-secondary hover:text-ink transition-colors"
                >
                    <X className="w-4 h-4" aria-hidden="true" />
                </button>
            </div>

            <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[2px] border border-rule-strong bg-paper flex items-center justify-center font-mono text-[13px] font-medium text-ink shrink-0">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[14px] font-medium text-ink truncate">
                            {user?.name || user?.email || "Account"}
                        </p>
                        {user?.name && (
                            <p className="font-mono text-[12px] text-ink-secondary truncate">
                                {user.email}
                            </p>
                        )}
                    </div>
                </div>

                <p className="text-[13px] text-ink-secondary leading-relaxed border-t border-rule pt-3">
                    Sign out of AcademicFlow on this device? Your saved study plans remain synced to your account.
                </p>
            </div>

            <div className="px-5 py-3 border-t border-rule bg-paper flex justify-end gap-2">
                <Button variant="ghost" size="sm" fullWidth={false} onClick={onClose}>
                    Cancel
                </Button>
                <Button variant="danger" size="sm" fullWidth={false} onClick={onConfirm}>
                    Sign out
                </Button>
            </div>
        </ModalOverlay>
    )
}

export default LogoutModal
