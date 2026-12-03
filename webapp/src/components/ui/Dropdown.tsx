import React from "react"
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"

export const Dropdown = DropdownMenu.Root
export const DropdownTrigger = DropdownMenu.Trigger

export function DropdownContent({
    children,
    className = "",
    align = "end",
    sideOffset = 4,
    ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenu.Content>) {
    return (
        <DropdownMenu.Portal>
            <DropdownMenu.Content
                align={align}
                sideOffset={sideOffset}
                {...props}
                className={`z-50 min-w-[220px] bg-surface border border-rule-strong rounded-[2px] shadow-md py-1 text-ink focus:outline-none ${className}`}
            >
                {children}
            </DropdownMenu.Content>
        </DropdownMenu.Portal>
    )
}

export function DropdownItem({
    children,
    className = "",
    destructive = false,
    ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenu.Item> & { destructive?: boolean }) {
    return (
        <DropdownMenu.Item
            {...props}
            className={`flex items-center justify-between gap-3 px-3.5 py-2 text-[13px] outline-none cursor-pointer select-none transition-colors data-[highlighted]:bg-paper data-[disabled]:opacity-40 data-[disabled]:pointer-events-none ${
                destructive ? "text-status-danger data-[highlighted]:bg-status-danger-bg" : "text-ink"
            } ${className}`}
        >
            {children}
        </DropdownMenu.Item>
    )
}

export function DropdownLabel({
    children,
    className = "",
}: {
    children: React.ReactNode
    className?: string
}) {
    return (
        <DropdownMenu.Label className={`px-3.5 py-1.5 text-[12px] font-medium text-ink-secondary ${className}`}>
            {children}
        </DropdownMenu.Label>
    )
}

export function DropdownSeparator({ className = "" }: { className?: string }) {
    return <DropdownMenu.Separator className={`my-1 h-px bg-rule ${className}`} />
}
