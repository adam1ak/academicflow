import React from "react"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "accent"
export type ButtonSize = "sm" | "md"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    size?: ButtonSize
    fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: "bg-ink text-surface border-ink hover:bg-[#2B2B2B]",
    secondary: "bg-transparent text-ink border-rule-strong hover:bg-surface",
    ghost: "bg-transparent text-ink-secondary border-rule hover:border-ink hover:text-ink",
    danger: "bg-status-danger text-surface border-status-danger hover:bg-[#942320]",
    accent: "bg-accent text-surface border-accent hover:bg-accent-hover",
}

const sizeClasses: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-[12.5px]",
    md: "px-4 py-2.5 text-[13.5px]",
}

function Button({
    children,
    type = "button",
    variant = "primary",
    size = "md",
    fullWidth = true,
    className = "",
    disabled,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`inline-flex items-center justify-center gap-2 font-sans font-medium rounded-[2px] border transition-colors duration-120 disabled:opacity-45 disabled:pointer-events-none ${
                fullWidth ? "w-full" : ""
            } ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}

export default Button
