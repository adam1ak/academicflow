import { useState, useMemo, useRef, useEffect } from "react"
import { Check } from "lucide-react"
import PillTab from "../ui/PillTab"
import { SubjectDetailResponse } from "../../types/plan"

interface DependentsSelectProps {
    subjects: SubjectDetailResponse[]
    selectedIds: number[]
    onSelectedIdsChange: (ids: number[]) => void
}

function DependentsSelect({ subjects, selectedIds, onSelectedIdsChange }: DependentsSelectProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const filteredSubjects = useMemo(() => {
        const query = searchQuery.toLowerCase().trim()
        if (!query) return subjects
        return subjects.filter((subject) => subject.name.toLowerCase().includes(query))
    }, [searchQuery, subjects])

    const selectedSubjects = useMemo(
        () => subjects.filter((subject) => selectedIds.includes(subject.id)),
        [selectedIds, subjects]
    )

    const handleToggleSubject = (id: number) => {
        const nextIds = selectedIds.includes(id)
            ? selectedIds.filter((item) => item !== id)
            : [...selectedIds, id]
        onSelectedIdsChange(nextIds)
    }

    return (
        <div ref={containerRef} className="flex flex-col gap-1.5 relative w-full">
            <div className="flex items-baseline justify-between">
                <label htmlFor="dependents-search" className="af-label mb-0">
                    Unlocks / Dependents
                </label>
                <span className="text-[12px] text-ink-secondary">Click to toggle</span>
            </div>

            <div className="input-af flex flex-wrap gap-1.5 items-center min-h-[42px]">
                {selectedSubjects.map((subject) => (
                    <PillTab
                        key={subject.id}
                        label={`${subject.name} ×`}
                        isActive={true}
                        onClick={() => handleToggleSubject(subject.id)}
                    />
                ))}

                <input
                    id="dependents-search"
                    className={`w-full bg-transparent text-[13.5px] text-ink placeholder:text-ink-secondary outline-none ${
                        selectedSubjects.length > 0 ? "mt-1.5" : ""
                    }`}
                    placeholder="Search subjects…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsDropdownOpen(true)}
                />
            </div>

            {isDropdownOpen && (
                <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-surface border border-rule-strong rounded-[2px] max-h-[168px] overflow-y-auto z-50 shadow-md">
                    {filteredSubjects.length === 0 ? (
                        <div className="py-4 text-center text-[13px] text-ink-secondary">
                            No subjects found
                        </div>
                    ) : (
                        filteredSubjects.map((subject) => {
                            const isChecked = selectedIds.includes(subject.id)
                            return (
                                <button
                                    key={subject.id}
                                    type="button"
                                    onClick={() => handleToggleSubject(subject.id)}
                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 border-b border-rule last:border-b-0 text-left transition-colors ${
                                        isChecked ? "bg-paper" : "hover:bg-paper"
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="text-[13px] font-medium text-ink truncate">
                                            {subject.name}
                                        </p>
                                        <p className="text-[12px] font-mono text-ink-secondary">
                                            {subject.status} · {subject.classroom || "No room"}
                                        </p>
                                    </div>
                                    {isChecked && (
                                        <Check className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                                    )}
                                </button>
                            )
                        })
                    )}
                </div>
            )}
        </div>
    )
}

export default DependentsSelect
