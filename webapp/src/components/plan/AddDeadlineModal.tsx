import { useEffect, useMemo, useState } from "react"
import { X } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { usePlan } from "../../context/PlanContext"
import PillTab from "../ui/PillTab"
import InputField from "../ui/InputField"
import ModalOverlay from "../ui/ModalOverlay"
import Button from "../ui/Button"
import { createDeadline } from "../../api/deadlines"

interface AddDeadlineModalProps {
    onClose: () => void
    onSuccess: () => void
}

const ENGLISH_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]

const currentYear = new Date().getFullYear()
const deadlineSchema = z
    .object({
        title: z.string().min(1, "Event title is required").max(100),
        classroom: z.string(),
        type: z.enum(["assignment", "exam", "project", "task"]),
        monthIndex: z.number(),
        day: z.number({ error: "Enter a valid day" }).gte(1, "Day must be at least 1").lte(31, "Day cannot exceed 31"),
        time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
    })
    .refine(
        (data) => {
            const maxDays = new Date(currentYear, data.monthIndex + 1, 0).getDate()
            return data.day <= maxDays
        },
        {
            message: "Invalid day for the selected month",
            path: ["day"],
        }
    )

type DeadlineFormData = z.infer<typeof deadlineSchema>

function AddDeadlineModal({ onClose, onSuccess }: AddDeadlineModalProps) {
    const { activePlanId } = usePlan()
    const [apiError, setApiError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<DeadlineFormData>({
        resolver: zodResolver(deadlineSchema),
        defaultValues: {
            title: "",
            classroom: "",
            type: "assignment",
            monthIndex: new Date().getMonth(),
            day: new Date().getDate(),
            time: "12:00",
        },
    })

    const watchedType = watch("type")
    const watchedMonth = watch("monthIndex")
    const watchedDay = watch("day")
    const watchedTime = watch("time")

    useEffect(() => {
        reset()
        setApiError("")
    }, [reset])

    const assembledIsoDate = useMemo(() => {
        const [hours, minutes] = (watchedTime || "12:00").split(":")
        const today = new Date()
        let targetDate = new Date(currentYear, watchedMonth, Math.max(1, watchedDay || 1))
        if (targetDate < today && targetDate.toDateString() !== today.toDateString()) {
            targetDate = new Date(currentYear + 1, watchedMonth, Math.max(1, watchedDay || 1))
        }
        const year = targetDate.getFullYear()
        const monthStr = String(targetDate.getMonth() + 1).padStart(2, "0")
        const dayStr = String(targetDate.getDate()).padStart(2, "0")
        return `${year}-${monthStr}-${dayStr}T${hours}:${minutes}:00`
    }, [watchedMonth, watchedDay, watchedTime])

    const onSubmitForm = async (data: DeadlineFormData) => {
        if (!activePlanId) {
            setApiError("Active plan context missing")
            return
        }
        setIsSubmitting(true)
        setApiError("")
        try {
            await createDeadline({
                title: data.title.trim(),
                type: data.type,
                due_date: assembledIsoDate,
                classroom: data.classroom.trim() || null,
                plan_id: activePlanId,
            })
            onSuccess()
            onClose()
        } catch (error: unknown) {
            const detail = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setApiError(detail || "Failed to add deadline")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <ModalOverlay onClose={onClose} ariaLabel="Add Deadline">
            <form onSubmit={handleSubmit(onSubmitForm)} noValidate className="flex flex-col max-h-[90dvh] overflow-hidden">
                <div className="flex items-center justify-between border-b border-rule bg-paper shrink-0 px-5 py-3.5">
                    <h2 className="font-serif text-[20px] font-medium text-ink">Add Deadline</h2>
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

                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                            id="deadline-title"
                            label="Event title"
                            placeholder="e.g. Algorithms Midterm"
                            errorMessage={errors.title?.message}
                            {...register("title")}
                        />
                        <InputField
                            id="classroom"
                            label="Location / Room"
                            placeholder="e.g. Room C-204"
                            {...register("classroom")}
                        />
                    </div>

                    <div className="mb-4">
                        <span className="af-label block">Event type</span>
                        <div className="flex flex-wrap gap-2">
                            {(["assignment", "exam", "project", "task"] as const).map((item) => (
                                <PillTab
                                    key={item}
                                    label={item}
                                    isActive={watchedType === item}
                                    onClick={() => setValue("type", item)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col mb-4">
                            <label htmlFor="month-select" className="af-label">
                                Month
                            </label>
                            <select
                                id="month-select"
                                className="input-af cursor-pointer"
                                {...register("monthIndex", { valueAsNumber: true })}
                            >
                                {ENGLISH_MONTHS.map((m, idx) => (
                                    <option key={m} value={idx}>
                                        {m}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <InputField
                            id="deadline-day"
                            label="Day"
                            type="number"
                            min={1}
                            max={31}
                            errorMessage={errors.day?.message}
                            {...register("day", { valueAsNumber: true })}
                        />

                        <InputField
                            id="deadline-time"
                            label="Time"
                            type="time"
                            errorMessage={errors.time?.message}
                            {...register("time")}
                        />
                    </div>

                    {apiError && (
                        <div
                            role="alert"
                            className="p-3 border border-status-danger border-l-[3px] bg-status-danger-bg text-status-danger text-[13px] rounded-[2px]"
                        >
                            {apiError}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 border-t border-rule bg-paper shrink-0 px-5 py-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        fullWidth={false}
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        fullWidth={false}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Adding…" : "Add Deadline"}
                    </Button>
                </div>
            </form>
        </ModalOverlay>
    )
}

export default AddDeadlineModal
