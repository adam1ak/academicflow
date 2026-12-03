import React, { useEffect, useRef } from "react"

interface ModalOverlayProps {
    onClose: () => void
    children: React.ReactNode
    className?: string
    ariaLabel?: string
}

const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function ModalOverlay({ onClose, children, className = "", ariaLabel }: ModalOverlayProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const previousFocusRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        previousFocusRef.current = document.activeElement as HTMLElement | null

        const container = containerRef.current
        if (container) {
            const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
            if (firstFocusable) {
                firstFocusable.focus()
            } else {
                container.focus()
            }
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose()
                return
            }

            if (e.key === "Tab" && containerRef.current) {
                const focusables = Array.from(
                    containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
                )
                if (focusables.length === 0) {
                    e.preventDefault()
                    return
                }
                const first = focusables[0]
                const last = focusables[focusables.length - 1]
                const active = document.activeElement

                if (e.shiftKey) {
                    if (active === first || !containerRef.current.contains(active)) {
                        e.preventDefault()
                        last.focus()
                    }
                } else {
                    if (active === last || !containerRef.current.contains(active)) {
                        e.preventDefault()
                        first.focus()
                    }
                }
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => {
            window.removeEventListener("keydown", handleKeyDown)
            previousFocusRef.current?.focus?.()
        }
    }, [onClose])

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            onClick={onClose}
            className="modal-overlay"
        >
            <div
                ref={containerRef}
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                className={`modal-container focus:outline-none ${className}`}
            >
                {children}
            </div>
        </div>
    )
}
