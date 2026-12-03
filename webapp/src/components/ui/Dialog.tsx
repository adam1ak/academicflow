import React from "react"
import * as RadixDialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"

export const Dialog = RadixDialog.Root
export const DialogTrigger = RadixDialog.Trigger
export const DialogClose = RadixDialog.Close

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof RadixDialog.Content> {
    children: React.ReactNode
    className?: string
    showCloseButton?: boolean
}

export function DialogContent({
    children,
    className = "",
    showCloseButton = false,
    ...props
}: DialogContentProps) {
    return (
        <RadixDialog.Portal>
            <RadixDialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
            <RadixDialog.Content
                {...props}
                className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 bg-surface border border-rule-strong rounded-[2px] shadow-lg focus:outline-none flex flex-col max-h-[90dvh] overflow-hidden ${className}`}
            >
                {children}
                {showCloseButton && (
                    <RadixDialog.Close
                        aria-label="Close dialog"
                        className="absolute right-3.5 top-3.5 p-1 text-ink-secondary hover:text-ink transition-colors rounded-[2px]"
                    >
                        <X className="w-4 h-4" />
                    </RadixDialog.Close>
                )}
            </RadixDialog.Content>
        </RadixDialog.Portal>
    )
}

export function DialogHeader({
    children,
    className = "",
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <div className={`px-5 py-3.5 border-b border-rule bg-paper flex items-center justify-between gap-3 shrink-0 ${className}`}>
            {children}
        </div>
    )
}

export function DialogTitle({
    children,
    className = "",
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <RadixDialog.Title className={`font-serif text-[20px] font-medium leading-tight text-ink ${className}`}>
            {children}
        </RadixDialog.Title>
    )
}

export function DialogDescription({
    children,
    className = "",
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <RadixDialog.Description className={`text-[13px] text-ink-secondary leading-relaxed ${className}`}>
            {children}
        </RadixDialog.Description>
    )
}

export function DialogFooter({
    children,
    className = "",
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <div className={`px-5 py-3 border-t border-rule bg-paper flex items-center justify-end gap-2 shrink-0 ${className}`}>
            {children}
        </div>
    )
}
