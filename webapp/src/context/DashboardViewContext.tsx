import { createContext, useContext, useState, useCallback, ReactNode } from "react"

export type DashboardView = "now" | "timeline" | "graph"

interface DashboardViewContextType {
    activeView: DashboardView
    setActiveView: (view: DashboardView) => void
    focusedSubjectId: string | null
    setFocusedSubjectId: (id: string | null) => void
    inspectSubjectInGraph: (subjectId: string) => void
    selectedWeek: number | null
    setSelectedWeek: (week: number | null) => void
}

const DashboardViewContext = createContext<DashboardViewContextType | undefined>(undefined)

export function DashboardViewProvider({ children }: { children: ReactNode }) {
    const [activeView, setActiveView] = useState<DashboardView>("now")
    const [focusedSubjectId, setFocusedSubjectId] = useState<string | null>(null)
    const [selectedWeek, setSelectedWeek] = useState<number | null>(null)

    const inspectSubjectInGraph = useCallback((subjectId: string) => {
        setFocusedSubjectId(subjectId)
        setActiveView("graph")
    }, [])

    return (
        <DashboardViewContext.Provider
            value={{
                activeView,
                setActiveView,
                focusedSubjectId,
                setFocusedSubjectId,
                inspectSubjectInGraph,
                selectedWeek,
                setSelectedWeek,
            }}
        >
            {children}
        </DashboardViewContext.Provider>
    )
}

export function useDashboardView(): DashboardViewContextType {
    const ctx = useContext(DashboardViewContext)
    if (!ctx) {
        throw new Error("useDashboardView must be used within a DashboardViewProvider")
    }
    return ctx
}
