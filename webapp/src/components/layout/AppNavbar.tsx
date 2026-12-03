import { useState, useEffect, useRef } from "react"
import { ChevronDown, Download, Calendar, FileText } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import LogoutModal from "../ui/LogoutModal"
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from "../ui/Dropdown"
import { useAuth } from "../../context/AuthContext"
import { useError } from "../../context/ErrorContext"
import { usePlan } from "../../context/PlanContext"
import { useAdvisor } from "../../context/AdvisorContext"
import { useDashboardView, DashboardView } from "../../context/DashboardViewContext"
import { tokenStorage } from "../../services/tokenStorage"
import api from "../../api/client"
import { exportPlanICS, exportPlanPDF, downloadBlob } from "../../api/plans"
import { PlanData } from "../../types/plan"
import PlanSelector from "../plan/PlanSelector"
import CreatePlanModal from "../plan/CreatePlanModal"
import EditPlanModal from "../plan/EditPlanModal"
import ConfirmDeleteModal from "../ui/ConfirmDeleteModal"
import { useDeletePlanMutation } from "../../hooks/queries/useDeletePlanMutation"

const NAV_TABS: { id: DashboardView; label: string }[] = [
    { id: "now", label: "Now" },
    { id: "timeline", label: "Timeline" },
    { id: "graph", label: "Graph" },
]

function AppNavbar() {
    const queryClient = useQueryClient()
    const { user, logoutState } = useAuth()
    const { showSuccess, showError } = useError()
    const { activePlan, setActivePlanId, refreshPlans } = usePlan()
    const deletePlanMutation = useDeletePlanMutation()
    const { isOpen: isAdvisorOpen, toggleAdvisor } = useAdvisor()
    const { activeView, setActiveView } = useDashboardView()

    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
    const [isExporting, setIsExporting] = useState(false)

    const [isSelectorOpen, setIsSelectorOpen] = useState(false)
    const [selectorPos, setSelectorPos] = useState({ top: 48, left: 16 })
    const triggerRef = useRef<HTMLButtonElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const [isCreatePlanModalOpen, setIsCreatePlanModalOpen] = useState(false)
    const [editingPlan, setEditingPlan] = useState<PlanData | null>(null)
    const [deletingPlan, setDeletingPlan] = useState<PlanData | null>(null)

    const userInitials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
        : user?.email?.slice(0, 2).toUpperCase() || "??"

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(target) &&
                triggerRef.current &&
                !triggerRef.current.contains(target)
            ) {
                setIsSelectorOpen(false)
            }
        }
        if (isSelectorOpen) {
            document.addEventListener("mousedown", handleClickOutside)
        }
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [isSelectorOpen])

    const handleToggleSelector = () => {
        if (!isSelectorOpen && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect()
            setSelectorPos({ top: rect.bottom + 2, left: rect.left })
        }
        setIsSelectorOpen((prev) => !prev)
    }

    const handleConfirmDelete = () => {
        if (deletingPlan) {
            deletePlanMutation.mutate(deletingPlan.id, {
                onSuccess: () => {
                    showSuccess(`Deleted plan "${deletingPlan.name}".`)
                    setDeletingPlan(null)
                },
            })
        }
    }

    const handleExportICS = async () => {
        if (!activePlan || isExporting) return
        try {
            setIsExporting(true)
            const blob = await exportPlanICS(activePlan.id)
            downloadBlob(blob, `academicflow_plan_${activePlan.id}.ics`)
            showSuccess("Calendar (.ics) exported.")
        } catch {
            showError("Failed to export calendar file.")
        } finally {
            setIsExporting(false)
        }
    }

    const handleExportPDF = async () => {
        if (!activePlan || isExporting) return
        try {
            setIsExporting(true)
            const blob = await exportPlanPDF(activePlan.id)
            downloadBlob(blob, `academicflow_plan_${activePlan.id}.pdf`)
            showSuccess("Academic summary (.pdf) downloaded.")
        } catch {
            showError("Failed to generate PDF report.")
        } finally {
            setIsExporting(false)
        }
    }

    const handleLogout = async () => {
        try {
            const refreshToken = tokenStorage.getRefreshToken()
            await api.post("/api/v1/logout", { refresh_token: refreshToken })
        } catch (error) {
            console.error("Backend token revocation failed: ", error)
        } finally {
            tokenStorage.clear()
            queryClient.clear()
            logoutState()
            setIsLogoutModalOpen(false)
        }
    }

    return (
        <>
            <LogoutModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onConfirm={handleLogout}
            />

            <PlanSelector
                isOpen={isSelectorOpen}
                onClose={() => setIsSelectorOpen(false)}
                createPlanModal={() => {
                    setIsCreatePlanModalOpen(true)
                    setIsSelectorOpen(false)
                }}
                onEditPlan={(plan) => setEditingPlan(plan)}
                onDeletePlan={(plan) => setDeletingPlan(plan)}
                position={selectorPos}
                innerRef={dropdownRef}
            />

            {deletingPlan && (
                <ConfirmDeleteModal
                    isOpen={!!deletingPlan}
                    title="Delete Study Plan"
                    description="All subjects, prerequisite links, and deadlines associated with this plan will be permanently removed."
                    itemName={deletingPlan.name}
                    isDeleting={deletePlanMutation.isPending}
                    onClose={() => setDeletingPlan(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}

            {isCreatePlanModalOpen && (
                <CreatePlanModal
                    onClose={() => setIsCreatePlanModalOpen(false)}
                    onSuccess={async (newPlanId) => {
                        await refreshPlans()
                        setActivePlanId(newPlanId)
                    }}
                />
            )}

            {editingPlan && (
                <EditPlanModal
                    key={editingPlan.id}
                    plan={editingPlan}
                    onClose={() => setEditingPlan(null)}
                />
            )}

            <header className="bg-paper border-b border-rule-strong shrink-0 z-20">
                <div className="flex flex-wrap md:flex-nowrap items-stretch min-h-[44px] md:h-12">
                    {/* Brand mark (desktop & tablet) */}
                    <div className="hidden md:flex items-center gap-2 px-4 border-r border-rule shrink-0">
                        <span className="w-2 h-2 bg-accent inline-block shrink-0" aria-hidden="true" />
                        <span className="font-serif text-[18px] font-medium tracking-[-0.01em] text-ink">
                            AcademicFlow
                        </span>
                    </div>

                    {/* Plan selector trigger (accessible button, never truncated to 2 chars) */}
                    <button
                        ref={triggerRef}
                        type="button"
                        onClick={handleToggleSelector}
                        aria-expanded={isSelectorOpen}
                        aria-haspopup="menu"
                        aria-label="Select study plan"
                        className="flex-1 md:flex-none flex items-center justify-between md:justify-start gap-2 px-3 md:px-4 h-11 md:h-auto md:border-r border-rule hover:bg-surface/60 transition-colors min-w-0 max-w-full md:max-w-[240px]"
                    >
                        <span className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 bg-accent inline-block md:hidden shrink-0" aria-hidden="true" />
                            <span className="text-[13.5px] font-semibold text-ink truncate">
                                {activePlan ? activePlan.name : "Select plan"}
                            </span>
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-ink-secondary shrink-0" aria-hidden="true" />
                    </button>

                    {/* Primary view tabs (full-width row 2 on mobile, inline on desktop) */}
                    <nav
                        role="tablist"
                        aria-label="Primary views"
                        className="order-10 md:order-none w-full md:w-auto flex items-stretch border-t md:border-t-0 border-rule h-10 md:h-auto"
                    >
                        {NAV_TABS.map((tab) => {
                            const isSelected = activeView === tab.id
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setActiveView(tab.id)}
                                    className={`flex-1 md:flex-none px-3 md:px-5 text-[13.5px] font-medium border-r border-rule last:border-r-0 md:last:border-r relative transition-colors ${
                                        isSelected
                                            ? "bg-surface text-ink"
                                            : "text-ink-secondary hover:text-ink"
                                    }`}
                                >
                                    {tab.label}
                                    {isSelected && (
                                        <span
                                            className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            )
                        })}
                    </nav>

                    <div className="hidden md:block flex-1" />

                    {/* Export menu (extracted from LogoutModal) */}
                    {activePlan && (
                        <Dropdown>
                            <DropdownTrigger asChild>
                                <button
                                    type="button"
                                    disabled={isExporting}
                                    aria-label="Export study plan"
                                    className="flex items-center gap-1.5 px-3 md:px-3.5 h-11 md:h-auto text-[13px] font-medium text-ink border-l border-rule hover:bg-surface transition-colors disabled:opacity-50 shrink-0"
                                >
                                    <Download className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
                                    <span className="hidden sm:inline">Export</span>
                                </button>
                            </DropdownTrigger>
                            <DropdownContent align="end">
                                <DropdownItem onSelect={handleExportICS} disabled={isExporting}>
                                    <span className="flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
                                        Calendar (.ics)
                                    </span>
                                    <span className="font-mono text-[12px] text-ink-secondary">iCal</span>
                                </DropdownItem>
                                <DropdownItem onSelect={handleExportPDF} disabled={isExporting}>
                                    <span className="flex items-center gap-2">
                                        <FileText className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
                                        Academic Summary (.pdf)
                                    </span>
                                    <span className="font-mono text-[12px] text-ink-secondary">A4</span>
                                </DropdownItem>
                            </DropdownContent>
                        </Dropdown>
                    )}

                    {/* AI Academic Advisor toggle */}
                    <button
                        type="button"
                        onClick={toggleAdvisor}
                        aria-pressed={isAdvisorOpen}
                        aria-label="Toggle AI Academic Advisor"
                        className={`flex items-center gap-1.5 px-3 md:px-4 h-11 md:h-auto text-[13px] font-medium border-l border-rule transition-colors shrink-0 ${
                            isAdvisorOpen
                                ? "bg-ink text-surface"
                                : "text-ink hover:bg-surface"
                        }`}
                    >
                        <span
                            className={`w-1.5 h-1.5 inline-block shrink-0 ${
                                isAdvisorOpen ? "bg-accent" : "bg-accent"
                            }`}
                            aria-hidden="true"
                        />
                        <span>Advisor</span>
                    </button>

                    {/* Account / Sign out */}
                    <button
                        type="button"
                        aria-label="Account and sign out"
                        onClick={() => setIsLogoutModalOpen(true)}
                        title={user?.name || user?.email || "Account"}
                        className="flex items-center justify-center px-3 md:px-4 h-11 md:h-auto border-l border-rule hover:bg-surface transition-colors font-mono text-[12px] font-medium text-ink shrink-0"
                    >
                        {userInitials}
                    </button>
                </div>
            </header>
        </>
    )
}

export default AppNavbar
