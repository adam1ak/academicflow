import { useMemo, useState } from "react"
import { X } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import api from "../../api/client"
import InputField from "../ui/InputField"
import ModalOverlay from "../ui/ModalOverlay"
import Button from "../ui/Button"
import { PlanData } from "../../types/plan"
import { usePlan } from "../../context/PlanContext"
import { formatSemester } from "../../utils/formatters"

interface EditPlanModalProps {
    plan: PlanData
    onClose: () => void
}

const PLAN_ACCENT_COLORS = [
    { id: "red", label: "Vermilion", color: "var(--color-accent)" },
    { id: "blue", label: "Cobalt", color: "var(--color-accent-blue)" },
    { id: "green", label: "Forest", color: "var(--color-accent-green)" },
    { id: "teal", label: "Petrol", color: "var(--color-accent-teal)" },
    { id: "amber", label: "Ochre", color: "var(--color-accent-amber)" },
    { id: "purple", label: "Iris", color: "var(--color-accent-purple)" },
]

const editPlanSchema = z.object({
    name: z.string().min(1, "Plan name is required").max(50, "Name is too long"),
    semester: z.string().min(1, "Semester is required"),
    max_concurrent: z
        .number({ error: "Enter a number between 1 and 10" })
        .min(1, "Minimum 1 subject")
        .max(10, "Maximum 10 subjects"),
    start_date: z.string().min(1, "Start date is required"),
    accent_color: z.string().min(1, "Required"),
})

type EditPlanFormData = z.infer<typeof editPlanSchema>

function EditPlanModal({ plan, onClose }: EditPlanModalProps) {
    const { refreshPlans } = usePlan()
    const [apiError, setApiError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [selectedColor, setSelectedColor] = useState<string>(plan.accent_color ?? "red")

    const semesterOptions = useMemo(() => {
        const options: { value: string; label: string }[] = []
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
        if (plan.semester && !options.find((o) => o.value === plan.semester)) {
            options.unshift({ value: plan.semester, label: formatSemester(plan.semester) })
        }
        return options
    }, [plan.semester])

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<EditPlanFormData>({
        resolver: zodResolver(editPlanSchema),
        defaultValues: {
            name: plan.name,
            semester: plan.semester ?? semesterOptions[0]?.value ?? "",
            max_concurrent: plan.max_concurrent ?? 4,
            start_date: plan.start_date ?? new Date().toISOString().split("T")[0],
            accent_color: plan.accent_color ?? "red",
        },
    })

    const onSubmitForm = async (data: EditPlanFormData) => {
        setIsSubmitting(true)
        setApiError("")
        try {
            await api.patch(`/api/v1/plans/${plan.id}`, { ...data, accent_color: selectedColor })
            await refreshPlans()
            onClose()
        } catch (error: unknown) {
            const detail = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setApiError(detail || "Failed to update study plan")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <ModalOverlay onClose={onClose} ariaLabel="Edit Study Plan">
            <form onSubmit={handleSubmit(onSubmitForm)} noValidate className="flex flex-col max-h-[90dvh] overflow-hidden">
                <div className="flex items-center justify-between border-b border-rule bg-paper shrink-0 px-5 py-3.5">
                    <h2 className="font-serif text-[20px] font-medium text-ink">Edit Study Plan</h2>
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
                            id="ep-name"
                            label="Plan name"
                            placeholder="e.g. Computer Science"
                            errorMessage={errors.name?.message}
                            {...register("name")}
                        />

                        <div className="flex flex-col mb-4">
                            <label htmlFor="ep-semester" className="af-label">
                                Semester
                            </label>
                            <select
                                id="ep-semester"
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
                            id="ep-max"
                            label="Max concurrent subjects (1–10)"
                            type="number"
                            min={1}
                            max={10}
                            errorMessage={errors.max_concurrent?.message}
                            {...register("max_concurrent", { valueAsNumber: true })}
                        />

                        <InputField
                            id="ep-start"
                            label="Start date"
                            type="date"
                            errorMessage={errors.start_date?.message}
                            {...register("start_date")}
                        />
                    </div>

                    <div className="mb-2">
                        <span className="af-label block">Plan color marker</span>
                        <div className="flex items-center gap-2.5 mt-1">
                            {PLAN_ACCENT_COLORS.map((c) => {
                                const isSelected = selectedColor === c.id
                                return (
                                    <button
                                        key={c.id}
                                        type="button"
                                        aria-label={c.label}
                                        aria-pressed={isSelected}
                                        onClick={() => setSelectedColor(c.id)}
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
                        {isSubmitting ? "Saving…" : "Save changes"}
                    </Button>
                </div>
            </form>
        </ModalOverlay>
    )
}

export default EditPlanModal
