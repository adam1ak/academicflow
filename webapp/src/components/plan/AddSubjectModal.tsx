import { useEffect, useMemo, useState } from "react"
import { X } from "lucide-react"
import { useForm, useFieldArray } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import DependentsSelect from "./DependentsSelect"
import GanttPreviewBar from "../ui/GanttPreviewBar"
import InputField from "../ui/InputField"
import ModalOverlay from "../ui/ModalOverlay"
import Button from "../ui/Button"
import { usePlan } from "../../context/PlanContext"
import { useAddSubjectMutation } from "../../hooks/queries/useAddSubjectMutation"

const subjectSchema = z.object({
    name: z.string().min(1, "Subject name is required").max(100),
    classroom: z.string(),
    field: z.string(),
    duration: z
        .number({ error: "Enter a valid number of weeks" })
        .min(1, "Duration must be at least 1 week")
        .max(12, "Duration cannot exceed 12 weeks"),
    dependents: z.array(
        z.object({
            id: z.number(),
            name: z.string(),
        })
    ),
})

type SubjectFormData = z.infer<typeof subjectSchema>

function AddSubjectModal({ onClose }: { onClose: () => void }) {
    const { activePlanId, subjects } = usePlan()
    const [apiError, setApiError] = useState("")
    const addSubjectMutation = useAddSubjectMutation(activePlanId)

    const {
        register,
        handleSubmit,
        control,
        watch,
        reset,
        formState: { errors },
    } = useForm<SubjectFormData>({
        resolver: zodResolver(subjectSchema),
        defaultValues: {
            name: "",
            classroom: "",
            field: "General",
            duration: 2,
            dependents: [],
        },
    })

    const { replace } = useFieldArray({ control, name: "dependents" })
    const watchedDuration = watch("duration")
    const watchedDependents = watch("dependents")

    const selectedDepIds = useMemo(
        () => (watchedDependents || []).map((f) => f.id),
        [watchedDependents]
    )

    useEffect(() => {
        reset()
        setApiError("")
    }, [reset])

    const handleDepsChange = (nextIds: number[]) => {
        const nextFields = nextIds.map((id) => {
            const sub = subjects.find((s) => s.id === id)
            return { id, name: sub ? sub.name : "" }
        })
        replace(nextFields)
    }

    const onSubmitForm = (data: SubjectFormData) => {
        if (!activePlanId) {
            setApiError("Active plan context missing")
            return
        }

        setApiError("")
        addSubjectMutation.mutate(
            {
                name: data.name.trim(),
                field: data.field.trim() || "General",
                duration: data.duration,
                classroom: data.classroom.trim() || null,
                dependents: data.dependents.map((d) => d.name),
            },
            {
                onSuccess: () => onClose(),
                onError: (error: unknown) => {
                    const detail = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail
                    setApiError(detail || "Failed to add subject")
                },
            }
        )
    }

    return (
        <ModalOverlay onClose={onClose} className="max-h-[90dvh]" ariaLabel="Add Subject">
            <form onSubmit={handleSubmit(onSubmitForm)} noValidate className="flex flex-col max-h-[90dvh] overflow-hidden">
                <div className="flex items-center justify-between border-b border-rule bg-paper shrink-0 px-5 py-3.5">
                    <h2 className="font-serif text-[20px] font-medium text-ink">Add Subject</h2>
                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={onClose}
                        disabled={addSubjectMutation.isPending}
                        className="p-1 text-ink-secondary hover:text-ink transition-colors"
                    >
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputField
                            id="subject-name"
                            label="Subject name"
                            placeholder="e.g. Algorithms"
                            errorMessage={errors.name?.message}
                            {...register("name")}
                        />
                        <InputField
                            id="classroom"
                            label="Classroom"
                            placeholder="e.g. Room C-204"
                            {...register("classroom")}
                        />
                    </div>

                    <InputField
                        id="field"
                        label="Field"
                        placeholder="e.g. Computer Science"
                        {...register("field")}
                    />

                    <div>
                        <InputField
                            id="duration"
                            label="Duration (weeks, 1–12)"
                            type="number"
                            min={1}
                            max={12}
                            errorMessage={errors.duration?.message}
                            {...register("duration", { valueAsNumber: true })}
                        />
                        <GanttPreviewBar start={1} duration={watchedDuration || 1} />
                    </div>

                    <div className="pt-2">
                        <DependentsSelect
                            subjects={subjects}
                            selectedIds={selectedDepIds}
                            onSelectedIdsChange={handleDepsChange}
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
                        disabled={addSubjectMutation.isPending}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        fullWidth={false}
                        disabled={addSubjectMutation.isPending}
                    >
                        {addSubjectMutation.isPending ? "Adding…" : "Add Subject"}
                    </Button>
                </div>
            </form>
        </ModalOverlay>
    )
}

export default AddSubjectModal
