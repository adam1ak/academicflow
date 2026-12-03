import { useState, useRef } from "react"
import { X, GripVertical } from "lucide-react"
import { useAdvisor } from "../context/AdvisorContext"
import { AdvisorChat } from "./AdvisorChat"

export function AdvisorPanel() {
    const { isOpen, closeAdvisor } = useAdvisor()
    const [desktopWidth, setDesktopWidth] = useState<number>(360)
    const isDraggingRef = useRef<boolean>(false)

    const clampWidth = (w: number) => Math.max(300, Math.min(560, w))

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault()
        isDraggingRef.current = true
        document.body.style.cursor = "col-resize"
        document.body.style.userSelect = "none"

        const onMouseMove = (moveEvent: MouseEvent) => {
            if (!isDraggingRef.current) return
            setDesktopWidth(clampWidth(window.innerWidth - moveEvent.clientX))
        }

        const onMouseUp = () => {
            isDraggingRef.current = false
            document.body.style.cursor = ""
            document.body.style.userSelect = ""
            window.removeEventListener("mousemove", onMouseMove)
            window.removeEventListener("mouseup", onMouseUp)
        }

        window.addEventListener("mousemove", onMouseMove)
        window.addEventListener("mouseup", onMouseUp)
    }

    const handleResizeKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowLeft") {
            e.preventDefault()
            setDesktopWidth((w) => clampWidth(w + 24))
        } else if (e.key === "ArrowRight") {
            e.preventDefault()
            setDesktopWidth((w) => clampWidth(w - 24))
        }
    }

    if (!isOpen) return null

    return (
        <>
            {/* Mobile & Tablet full-height sheet inside SPA frame */}
            <aside
                aria-label="AI Academic Advisor"
                className="lg:hidden absolute inset-0 z-40 bg-surface flex flex-col"
            >
                <div className="h-12 px-4 border-b border-rule bg-paper flex items-center justify-between shrink-0">
                    <h2 className="font-serif text-[18px] font-medium text-ink">Academic Advisor</h2>
                    <button
                        type="button"
                        onClick={closeAdvisor}
                        aria-label="Close advisor"
                        className="w-8 h-8 flex items-center justify-center text-ink-secondary hover:text-ink border border-rule rounded-[2px] bg-surface transition-colors"
                    >
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                    <AdvisorChat />
                </div>
            </aside>

            {/* Desktop docked right panel (never breaks dashboard into 1 column) */}
            <aside
                aria-label="AI Academic Advisor"
                style={{ width: `${desktopWidth}px` }}
                className="hidden lg:flex relative h-full bg-surface border-l border-rule-strong flex-col shrink-0"
            >
                <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize advisor panel"
                    aria-valuemin={300}
                    aria-valuemax={560}
                    aria-valuenow={desktopWidth}
                    tabIndex={0}
                    onMouseDown={handleMouseDown}
                    onKeyDown={handleResizeKeyDown}
                    title="Drag or use arrow keys to resize"
                    className="group absolute -left-2 top-0 bottom-0 w-4 cursor-col-resize flex items-center justify-center z-20 select-none"
                >
                    <span className="w-3.5 h-7 bg-paper border border-rule group-hover:border-ink rounded-[2px] flex items-center justify-center transition-colors">
                        <GripVertical className="w-2.5 h-3 text-ink-secondary group-hover:text-ink" aria-hidden="true" />
                    </span>
                </div>

                <div className="h-12 px-4 border-b border-rule bg-paper flex items-center justify-between shrink-0">
                    <h2 className="font-serif text-[18px] font-medium text-ink">Academic Advisor</h2>
                    <button
                        type="button"
                        onClick={closeAdvisor}
                        aria-label="Close advisor"
                        className="w-7 h-7 flex items-center justify-center text-ink-secondary hover:text-ink border border-rule rounded-[2px] bg-surface transition-colors"
                    >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex-1 min-h-0 overflow-hidden">
                    <AdvisorChat />
                </div>
            </aside>
        </>
    )
}
