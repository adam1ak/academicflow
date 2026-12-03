import { useState, useCallback, useEffect } from "react"
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react"
import { useError, ToastMessage } from "../../context/ErrorContext"

const toastVariants = {
    info: {
        border: "border-l-status-info",
        icon: <Info className="w-4 h-4 text-status-info shrink-0 mt-0.5" aria-hidden="true" />,
    },
    success: {
        border: "border-l-status-done",
        icon: <CheckCircle2 className="w-4 h-4 text-status-done shrink-0 mt-0.5" aria-hidden="true" />,
    },
    warning: {
        border: "border-l-status-warn",
        icon: <AlertTriangle className="w-4 h-4 text-status-warn shrink-0 mt-0.5" aria-hidden="true" />,
    },
    error: {
        border: "border-l-status-danger",
        icon: <XCircle className="w-4 h-4 text-status-danger shrink-0 mt-0.5" aria-hidden="true" />,
    },
}

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
    const [isExiting, setIsExiting] = useState(false)
    const styles = toastVariants[toast.type] || toastVariants.error

    const handleDismiss = useCallback(() => {
        if (isExiting) return
        setIsExiting(true)
        window.setTimeout(() => {
            onDismiss()
        }, 150)
    }, [isExiting, onDismiss])

    useEffect(() => {
        const timeout = window.setTimeout(handleDismiss, Math.max(1500, toast.duration || 4500))
        return () => window.clearTimeout(timeout)
    }, [handleDismiss, toast.duration])

    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2.5 px-3.5 py-3 rounded-[2px] bg-surface border border-rule-strong border-l-[3px] ${styles.border} shadow-md max-w-sm w-full select-none ${
                isExiting ? "animate-toast-out" : "animate-toast-in"
            }`}
        >
            {styles.icon}
            <p className="text-[13px] font-sans text-ink flex-1 leading-snug break-words">
                {toast.message}
            </p>
            <button
                type="button"
                aria-label="Dismiss notification"
                onClick={handleDismiss}
                className="text-ink-secondary hover:text-ink transition-colors p-0.5 shrink-0"
            >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
        </div>
    )
}

function ToastContainer() {
    const { toasts, removeToast } = useError()

    if (toasts.length === 0) return null

    return (
        <div
            aria-label="Notifications"
            className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-auto"
        >
            {toasts.map((toast) => (
                <ToastItem
                    key={toast.id}
                    toast={toast}
                    onDismiss={() => removeToast(toast.id)}
                />
            ))}
        </div>
    )
}

export default ToastContainer
