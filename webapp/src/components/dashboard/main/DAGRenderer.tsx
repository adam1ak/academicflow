import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react"
import { usePlan } from "../../../context/PlanContext"
import { useDashboardView } from "../../../context/DashboardViewContext"
import { useError } from "../../../context/ErrorContext"
import { deleteSubject } from "../../../api/plans"
import { useToggleCompleteMutation } from "../../../hooks/queries/useToggleCompleteMutation"
import { calculateLevels } from "./dag/dagUtils"
import ZoomControls from "./dag/ZoomControls"
import DAGCanvas, { DAGNodeItem, DAGEdgeItem } from "./dag/DAGCanvas"
import { useDAGCanvasInteraction } from "./dag/useDAGCanvasInteraction"
import EditSubjectModal from "../../plan/EditSubjectModal"
import ConfirmDeleteModal from "../../ui/ConfirmDeleteModal"
import Button from "../../ui/Button"
import { SubjectDetailResponse } from "../../../types/plan"

export interface DAGRendererRef {
    exportPNG: () => void
}

interface DAGRendererProps {
    isFullscreen?: boolean
    hoveredLegendStatus?: "completed" | "ready" | "blocked" | null
}

function generateOrthogonalPath(x1: number, y1: number, x2: number, y2: number, colDelta: number): string {
    if (colDelta > 1 && Math.abs(y1 - y2) < 12) {
        const midX = (x1 + x2) / 2
        const offsetY = y1 - 48
        return `M ${x1} ${y1} L ${x1 + 24} ${y1} L ${x1 + 24} ${offsetY} L ${midX} ${offsetY} L ${x2 - 24} ${offsetY} L ${x2 - 24} ${y2} L ${x2} ${y2}`
    }
    const midX = (x1 + x2) / 2
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`
}

const DAGRenderer = forwardRef<DAGRendererRef, DAGRendererProps>(
    ({ isFullscreen = false, hoveredLegendStatus = null }, ref) => {
        const { subjects, activePlanId, refreshPlans, refreshDetails } = usePlan()
        const { focusedSubjectId, setFocusedSubjectId } = useDashboardView()
        const { showError, showSuccess } = useError()
        const toggleComplete = useToggleCompleteMutation(activePlanId)

        const [containerNode, setContainerNode] = useState<HTMLDivElement | null>(null)
        const [selectedId, setSelectedId] = useState<string | null>(null)
        const [hoveredId, setHoveredId] = useState<string | null>(null)
        const [editingSubject, setEditingSubject] = useState<SubjectDetailResponse | null>(null)
        const [deletingSubject, setDeletingSubject] = useState<SubjectDetailResponse | null>(null)
        const [isDeleting, setIsDeleting] = useState(false)

        const { zoom, setZoom, handleMouseDown, isDragging } = useDAGCanvasInteraction(
            containerNode,
            () => {}
        )

        // Sync focus when navigated from Alerts ("Inspect in graph")
        useEffect(() => {
            if (focusedSubjectId) {
                setSelectedId(focusedSubjectId)
                setFocusedSubjectId(null)
            }
        }, [focusedSubjectId, setFocusedSubjectId])

        // Auto-select first subject if none selected and subjects exist
        useEffect(() => {
            if (subjects.length > 0 && selectedId && !subjects.some((s) => String(s.id) === selectedId)) {
                setSelectedId(null)
            }
        }, [subjects, selectedId])

        const nodeWidth = isFullscreen ? 240 : 196
        const nodeHeight = isFullscreen ? 78 : 68
        const colGap = isFullscreen ? 320 : 270
        const rowGap = isFullscreen ? 120 : 104

        const handleContainerClick = useCallback(() => {
            if (!isDragging.current) {
                setSelectedId(null)
            }
        }, [isDragging])

        const { nodes, edges, svgWidth, svgHeight } = useMemo(() => {
            if (!subjects || subjects.length === 0) {
                return { nodes: [] as DAGNodeItem[], edges: [] as DAGEdgeItem[], svgWidth: 0, svgHeight: 0 }
            }

            const { levels, subjectByName } = calculateLevels(subjects)
            const levelCounts: Record<number, number> = {}

            const generatedNodes: DAGNodeItem[] = subjects.map((subject) => {
                const column = levels[subject.id] || 0
                const row = levelCounts[column] || 0
                levelCounts[column] = row + 1

                return {
                    id: String(subject.id),
                    label: subject.name,
                    classroom: subject.classroom,
                    status: subject.status as "completed" | "ready" | "blocked",
                    duration: subject.duration,
                    x: column * colGap + 24,
                    y: row * rowGap + 28,
                }
            })

            const nodePositionMap = new Map(generatedNodes.map((n) => [n.id, n]))
            const generatedEdges: DAGEdgeItem[] = []

            subjects.forEach((subject) => {
                if (subject.dependents) {
                    subject.dependents.forEach((depName) => {
                        const childSubject = subjectByName.get(depName)
                        if (childSubject) {
                            const sourceNode = nodePositionMap.get(String(subject.id))
                            const targetNode = nodePositionMap.get(String(childSubject.id))
                            if (sourceNode && targetNode) {
                                const x1 = sourceNode.x + nodeWidth
                                const y1 = sourceNode.y + nodeHeight / 2
                                const x2 = targetNode.x
                                const y2 = targetNode.y + nodeHeight / 2
                                const colDelta = (levels[childSubject.id] || 0) - (levels[subject.id] || 0)

                                generatedEdges.push({
                                    id: `e-${subject.id}-${childSubject.id}`,
                                    path: generateOrthogonalPath(x1, y1, x2, y2, colDelta),
                                    status: childSubject.status as "completed" | "ready" | "blocked",
                                    source: String(subject.id),
                                    target: String(childSubject.id),
                                    targetX: x2,
                                    targetY: y2,
                                })
                            }
                        }
                    })
                }
            })

            const maxX = generatedNodes.length > 0 ? Math.max(...generatedNodes.map((n) => n.x)) + nodeWidth : 740
            const maxY = generatedNodes.length > 0 ? Math.max(...generatedNodes.map((n) => n.y)) + nodeHeight : 380

            return {
                nodes: generatedNodes,
                edges: generatedEdges,
                svgWidth: maxX + 40,
                svgHeight: maxY + 40,
            }
        }, [subjects, nodeWidth, nodeHeight, colGap, rowGap])

        useImperativeHandle(ref, () => ({
            exportPNG() {
                const svgElement = containerNode?.querySelector("svg")
                if (!svgElement) return

                const svgString = new XMLSerializer().serializeToString(svgElement)
                const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" })
                const urlApi = window.URL || window.webkitURL
                const blobURL = urlApi.createObjectURL(svgBlob)

                const image = new Image()
                image.onload = () => {
                    const canvas = document.createElement("canvas")
                    canvas.width = svgWidth * zoom
                    canvas.height = svgHeight * zoom
                    const context = canvas.getContext("2d")
                    if (context) {
                        context.fillStyle = "#FFFFFF"
                        context.fillRect(0, 0, canvas.width, canvas.height)
                        context.drawImage(image, 0, 0)
                        const pngURL = canvas.toDataURL("image/png")
                        const downloadLink = document.createElement("a")
                        downloadLink.href = pngURL
                        downloadLink.download = "academicflow-prerequisite-graph.png"
                        document.body.appendChild(downloadLink)
                        downloadLink.click()
                        document.body.removeChild(downloadLink)
                    }
                    urlApi.revokeObjectURL(blobURL)
                }
                image.src = blobURL
            },
        }))

        const activeId = selectedId || hoveredId

        const connectedIds = useMemo(() => {
            if (!activeId) return new Set<string>()
            const ids = new Set<string>()
            edges.forEach((edge) => {
                if (edge.source === activeId) ids.add(edge.target)
                if (edge.target === activeId) ids.add(edge.source)
            })
            return ids
        }, [activeId, edges])

        const selectedSubject = useMemo(
            () => subjects.find((s) => String(s.id) === selectedId) || null,
            [subjects, selectedId]
        )

        const prerequisitesOfSelected = useMemo(() => {
            if (!selectedSubject) return []
            return subjects
                .filter((s) => s.dependents?.includes(selectedSubject.name))
                .map((s) => s.name)
        }, [subjects, selectedSubject])

        const handleConfirmDelete = async () => {
            if (!activePlanId || !deletingSubject) return
            try {
                setIsDeleting(true)
                await deleteSubject(activePlanId, deletingSubject.id)
                await refreshPlans()
                await refreshDetails()
                showSuccess(`Deleted subject "${deletingSubject.name}".`)
                if (selectedId === String(deletingSubject.id)) {
                    setSelectedId(null)
                }
                setDeletingSubject(null)
            } catch (error: unknown) {
                const detail = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail
                showError(detail || "Failed to delete subject.")
            } finally {
                setIsDeleting(false)
            }
        }

        if (!subjects || subjects.length === 0) {
            return (
                <div className="flex-1 w-full flex items-center justify-center text-ink-secondary text-[13.5px] min-h-[300px] px-4 text-center">
                    No subjects in this plan yet. Add a subject to build the prerequisite graph.
                </div>
            )
        }

        return (
            <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-[1fr_300px] min-h-[460px]">
                <div className="relative min-w-0 border-b lg:border-b-0 lg:border-r border-rule overflow-hidden flex flex-col">
                    <div
                        ref={setContainerNode}
                        onMouseDown={handleMouseDown}
                        onClick={handleContainerClick}
                        className="flex-1 w-full h-full overflow-auto select-none p-4"
                        style={{ cursor: "grab" }}
                    >
                        <DAGCanvas
                            nodes={nodes}
                            edges={edges}
                            svgWidth={svgWidth}
                            svgHeight={svgHeight}
                            zoom={zoom}
                            nodeWidth={nodeWidth}
                            nodeHeight={nodeHeight}
                            activeId={activeId}
                            selectedId={selectedId}
                            connectedIds={connectedIds}
                            onNodeClick={(id) => setSelectedId((prev) => (prev === id ? null : id))}
                            onNodeMouseEnter={(id) => setHoveredId(id)}
                            onNodeMouseLeave={() => setHoveredId(null)}
                            onBackgroundClick={() => setSelectedId(null)}
                            hoveredLegendStatus={hoveredLegendStatus}
                            isFullscreen={isFullscreen}
                        />
                    </div>

                    <ZoomControls
                        zoom={zoom}
                        onZoomIn={() => setZoom((z) => Math.min(1.75, z + 0.1))}
                        onZoomOut={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                        onReset={() => setZoom(1)}
                    />
                </div>

                {/* Accessible Subject Inspector (replaces right-click-only context menu) */}
                <aside
                    aria-label="Subject inspector"
                    className="bg-paper p-5 flex flex-col gap-4 min-w-0"
                >
                    <p className="text-[12px] font-medium text-ink-secondary">Subject inspector</p>

                    {!selectedSubject ? (
                        <p className="text-[13.5px] text-ink-secondary leading-relaxed">
                            Select any subject in the graph to inspect its prerequisites, downstream courses, or edit and delete it.
                        </p>
                    ) : (
                        <>
                            <h3 className="font-serif text-[21px] font-medium leading-snug text-ink">
                                {selectedSubject.name}
                            </h3>

                            <dl className="border-t border-rule text-[13px]">
                                <div className="flex justify-between gap-2 py-2 border-b border-rule">
                                    <dt className="text-ink-secondary">Status</dt>
                                    <dd className="font-mono text-ink capitalize">{selectedSubject.status}</dd>
                                </div>
                                <div className="flex justify-between gap-2 py-2 border-b border-rule">
                                    <dt className="text-ink-secondary">Duration</dt>
                                    <dd className="font-mono text-ink">{selectedSubject.duration} weeks</dd>
                                </div>
                                <div className="flex justify-between gap-2 py-2 border-b border-rule">
                                    <dt className="text-ink-secondary">Room</dt>
                                    <dd className="font-mono text-ink">{selectedSubject.classroom || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-2 py-2 border-b border-rule">
                                    <dt className="text-ink-secondary">Prerequisites</dt>
                                    <dd className="text-right text-ink">
                                        {prerequisitesOfSelected.length > 0
                                            ? prerequisitesOfSelected.join(", ")
                                            : "None"}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2 py-2 border-b border-rule">
                                    <dt className="text-ink-secondary">Unlocks</dt>
                                    <dd className="text-right text-ink">
                                        {selectedSubject.dependents?.length
                                            ? selectedSubject.dependents.join(", ")
                                            : "None"}
                                    </dd>
                                </div>
                            </dl>

                            <div className="flex flex-col gap-2 mt-auto pt-2">
                                <Button
                                    variant={selectedSubject.status === "completed" ? "secondary" : "primary"}
                                    size="sm"
                                    disabled={toggleComplete.isPending}
                                    onClick={() => toggleComplete.mutate(selectedSubject.id)}
                                >
                                    {selectedSubject.status === "completed" ? "Done (Click to undo)" : "Mark Complete"}
                                </Button>

                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => setEditingSubject(selectedSubject)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="border-status-danger text-status-danger hover:bg-status-danger-bg hover:border-status-danger hover:text-status-danger"
                                        onClick={() => setDeletingSubject(selectedSubject)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </aside>

                {editingSubject && (
                    <EditSubjectModal
                        subject={editingSubject}
                        onClose={() => setEditingSubject(null)}
                    />
                )}

                {deletingSubject && (
                    <ConfirmDeleteModal
                        isOpen={!!deletingSubject}
                        title="Delete Subject"
                        description="Removing this subject will also remove its prerequisite links from dependent courses."
                        itemName={deletingSubject.name}
                        isDeleting={isDeleting}
                        onClose={() => setDeletingSubject(null)}
                        onConfirm={handleConfirmDelete}
                    />
                )}
            </div>
        )
    }
)

DAGRenderer.displayName = "DAGRenderer"

export default DAGRenderer
