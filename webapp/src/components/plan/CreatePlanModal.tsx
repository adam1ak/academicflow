import React, { useEffect, useMemo, useState } from "react"
import { X } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "../../api/client"
import InputField from "../ui/InputField"
import ModalOverlay from "../ui/ModalOverlay"
import Button from "../ui/Button"

interface CreatePlanModalProps {
    onClose: () => void
    onSuccess: (planId: number) => void
}

const PLAN_ACCENT_COLORS = [
    { id: "red", label: "Vermilion", color: "var(--color-accent)" },
    { id: "blue", label: "Cobalt", color: "var(--color-accent-blue)" },
    { id: "green", label: "Forest", color: "var(--color-accent-green)" },
    { id: "teal", label: "Petrol", color: "var(--color-accent-teal)" },
    { id: "amber", label: "Ochre", color: "var(--color-accent-amber)" },
    { id: "purple", label: "Iris", color: "var(--color-accent-purple)" },
]

const createPlanSchema = z.object({
    name: z.string().min(1, "Plan name is required").max(50, "Name is too long"),
    semester: z.string().min(1, "Semester is required"),
    max_concurrent: z
        .number({ error: "Enter a number between 1 and 10" })
        .min(1, "Minimum 1 subject")
        .max(10, "Maximum 10 subjects"),
    start_date: z
        .string()
        .min(1, "Start date is required")
        .refine(
            (val) => {
                const inputYear = new Date(val).getFullYear()
                const currentYear = new Date().getFullYear()
                return inputYear >= currentYear && inputYear <= currentYear + 2
            },
            { message: "Year must be current or within next 2 years" }
        ),
    accent_color: z.string().min(1, "Required"),
})

type CreatePlanFormData = z.infer<typeof createPlanSchema>

function CreatePlanModal({ onClose, onSuccess }: CreatePlanModalProps) {
    const [apiError, setApiError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreatePlanFormData>({
        resolver: zodResolver(createPlanSchema),
        defaultValues: {
            name: "",
            semester: "",
            max_concurrent: 4,
            start_date: new Date().toISOString().split("T")[0],
            accent_color: "red",
        },
    })

    const watchedColorId = watch("accent_color")

    const semesterOptions = useMemo(() => {
        const options = []
        const now = new Date()
        let isFall = now.getMonth() >= 8
        let targetYear = now.getFullYear()
        for (let i = 0; i < 4; i++) {
            const shortYear = String(targetYear).slice(-2)
            options.push({
                value: isFall ? `fall${shortYear}` : `spr${shortYear}`,
                label: isFall ? `Fall ${targetYear}` : `Spring ${targetYear}`,
            })
            if (isFall) {
                isFall = false
                targetYear++
            } else {
                isFall = true
            }
        }
        return options
    }, [])

    useEffect(() => {
        if (semesterOptions.length > 0) {
            setValue("semester", semesterOptions[0].value)
        }
    }, [semesterOptions, setValue])

    const dateBounds = useMemo(() => {
        const currentYear = new Date().getFullYear()
        return {
            min: `${currentYear}-01-01`,
            max: `${currentYear + 2}-12-31`,
        }
    }, [])

    const handleDateAutofix = (e: React.FocusEvent<HTMLInputElement>) => {
        const value = e.target.value
        if (!value) return
        const parts = value.split("-")
        const typedYear = parseInt(parts[0], 10)
        const minYear = parseInt(dateBounds.min.split("-")[0], 10)
        const maxYear = parseInt(dateBounds.max.split("-")[0], 10)
        if (typedYear < minYear) {
            parts[0] = String(minYear)
            setValue("start_date", parts.join("-"))
        } else if (typedYear > maxYear) {
            parts[0] = String(maxYear)
            setValue("start_date", parts.join("-"))
        }
    }

    const onSubmitForm = async (data: CreatePlanFormData) => {
        setIsSubmitting(true)
        setApiError("")
        try {
            const response = await api.post("/api/v1/plans", data)
            onSuccess(response.data.id)
            onClose()
        } catch (error: unknown) {
            const detail = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setApiError(detail || "Failed to create study plan")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <ModalOverlay onClose={onClose} ariaLabel="New Study Plan">
            <form onSubmit={handleSubmit(onSubmitForm)} noValidate className="flex flex-col max-h-[90dvh] overflow-hidden">
                <div className="flex items-center justify-between border-b border-rule bg-paper shrink-0 px-5 py-3.5">
                    <h2 className="font-serif text-[20px] font-medium text-ink">New Study Plan</h2>
                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="p-1 text-ink-secondary hover:text-ink transition-colors"
                    >
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                            id="cp-name"
                            label="Plan name"
                            placeholder="e.g. Computer Science"
                            errorMessage={errors.name?.message}
                            {...register("name")}
                        />

                        <div className="flex flex-col mb-4">
                            <label htmlFor="cp-semester" className="af-label">
                                Semester
                            </label>
                            <select
                                id="cp-semester"
                                className="input-af cursor-pointer"
                                {...register("semester")}
                            >
                                {semesterOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                            id="cp-max"
                            label="Max concurrent subjects (1–10)"
                            type="number"
                            min={1}
                            max={10}
                            errorMessage={errors.max_concurrent?.message}
                            {...register("max_concurrent", { valueAsNumber: true })}
                        />

                        <InputField
                            id="cp-start"
                            label="Start date"
                            type="date"
                            min={dateBounds.min}
                            max={dateBounds.max}
                            errorMessage={errors.start_date?.message}
                            {...register("start_date")}
                            onBlur={handleDateAutofix}
                        />
                    </div>

                    <div className="mb-2">
                        <span className="af-label block">Plan color marker</span>
                        <div className="flex items-center gap-2.5 mt-1">
                            {PLAN_ACCENT_COLORS.map((c) => {
                                const isSelected = watchedColorId === c.id
                                return (
                                    <button
                                        key={c.id}
                                        type="button"
                                        aria-label={c.label}
                                        aria-pressed={isSelected}
                                        onClick={() => setValue("accent_color", c.id)}
                                        className={`w-6 h-6 rounded-[2px] border transition-transform ${
                                            isSelected ? "border-rule-strong ring-2 ring-ink ring-offset-2" : "border-rule"
                                        }`}
                                        style={{ backgroundColor: c.color }}
                                    />
                                )
                            })}
                        </div>
                    </div>

                    {apiError && (
                        <div
                            role="alert"
                            className="mt-4 p-3 border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger text-[13px] rounded-[2px]"
                        >
                            {apiError}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 border-t border-rule bg-paper shrink-0 px-5 py-3">
                    <Button variant="ghost" size="sm" fullWidth={false} onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" fullWidth={false} disabled={isSubmitting}>
                        {isSubmitting ? "Creating…" : "Create plan"}
                    </Button>
                </div>
            </form>
        </ModalOverlay>
    )
}

export default CreatePlanModal
