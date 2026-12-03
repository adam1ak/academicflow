import React, { useState, forwardRef } from "react"
import { Eye, EyeOff } from "lucide-react"

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    id: string
    label: string
    type?: "text" | "password" | "email" | "number" | "date" | "time"
    placeholder?: string
    hasError?: boolean
    errorMessage?: string
    labelClassName?: string
}

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
    ({ id, label, type = "text", placeholder, hasError, errorMessage, labelClassName, ...props }, ref) => {
        const [isPasswordVisible, setIsPasswordVisible] = useState(false)
        const isPasswordType = type === "password"
        const inputType = isPasswordType && isPasswordVisible ? "text" : type
        const showError = Boolean(hasError || errorMessage)
        const errorId = `${id}-error`

        return (
            <div className="flex flex-col text-left mb-4">
                <label
                    htmlFor={id}
                    className={`${labelClassName || "af-label"} flex items-center justify-between`}
                >
                    <span>{label}</span>
                    {hasError && !errorMessage && (
                        <span className="text-status-danger text-[12px] font-medium">Required</span>
                    )}
                </label>

                <div className="relative">
                    <input
                        id={id}
                        type={inputType}
                        placeholder={placeholder}
                        ref={ref}
                        aria-invalid={showError || undefined}
                        aria-describedby={errorMessage ? errorId : undefined}
                        {...props}
                        className={`${showError ? "input-af-error" : "input-af"} ${isPasswordType ? "pr-10" : ""}`}
                    />

                    {isPasswordType && (
                        <button
                            type="button"
                            onClick={() => setIsPasswordVisible((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink transition-colors p-1"
                            aria-label="Toggle password visibility"
                        >
                            {isPasswordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    )}
                </div>

                {errorMessage && (
                    <span id={errorId} role="alert" className="text-status-danger text-[12px] mt-1">
                        {errorMessage}
                    </span>
                )}
            </div>
        )
    }
)

InputField.displayName = "InputField"

export default InputField
