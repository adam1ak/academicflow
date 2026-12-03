import { useRef, useState } from "react"
import { Download, Maximize2, Minimize2, Plus } from "lucide-react"
import { useFullscreen } from "../../../hooks/useFullscreen"
import AddSubjectModal from "../../plan/AddSubjectModal"
import DAGRender, { DAGRendererRef } from "./DAGRenderer"
import { usePlan } from "../../../context/PlanContext"
import Skeleton from "../../ui/Skeleton"
import Button from "../../ui/Button"

export function DAGPanel() {
    const dagRef = useRef<HTMLElement>(null)
    const rendererRef = useRef<DAGRendererRef>(null)
    const { isFullscreen, toggle } = useFullscreen(dagRef)
    const { isLoadingDetails } = usePlan()

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [hoveredLegendStatus, setHoveredLegendStatus] = useState<"completed" | "ready" | "blocked" | null>(null)

    return (
        <>
            {isModalOpen && <AddSubjectModal onClose={() => setIsModalOpen(false)} />}

            <section
                ref={dagRef}
                className={`min-w-0 bg-surface flex flex-col overflow-hidden ${
                    isFullscreen ? "panel-full-screen" : "min-h-full"
                }`}
            >
                <header className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-4 border-b border-rule bg-paper shrink-0">
                    <div>
                        <h1 className="font-serif text-[22px] font-medium text-ink leading-tight">
                            Prerequisite graph
                        </h1>
                        <p className="text-[12.5px] text-ink-secondary mt-0.5">
                            Select a subject to inspect its prerequisite chain and actions
                        </p>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="hidden md:flex items-center gap-4 text-[12px] text-ink-secondary mr-1">
                            <button
                                type="button"
                                onMouseEnter={() => setHoveredLegendStatus("completed")}
                                onMouseLeave={() => setHoveredLegendStatus(null)}
                                className="flex items-center gap-1.5 hover:text-ink transition-colors"
                            >
                                <span className="w-2.5 h-2.5 border border-status-done bg-status-done-bg inline-block" aria-hidden="true" />
                                Completed
                            </button>
                            <button
                                type="button"
                                onMouseEnter={() => setHoveredLegendStatus("ready")}
                                onMouseLeave={() => setHoveredLegendStatus(null)}
                                className="flex items-center gap-1.5 hover:text-ink transition-colors"
                            >
                                <span className="w-2.5 h-2.5 border border-ink bg-paper inline-block" aria-hidden="true" />
                                Active
                            </button>
                            <button
                                type="button"
                                onMouseEnter={() => setHoveredLegendStatus("blocked")}
                                onMouseLeave={() => setHoveredLegendStatus(null)}
                                className="flex items-center gap-1.5 hover:text-ink transition-colors"
                            >
                                <span className="w-2.5 h-2.5 border border-dashed border-ink-secondary inline-block" aria-hidden="true" />
                                Blocked
                            </button>
                        </div>

                        <Button
                            variant="primary"
                            size="sm"
                            fullWidth={false}
                            onClick={() => setIsModalOpen(true)}
                        >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Add subject
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            fullWidth={false}
                            onClick={() => rendererRef.current?.exportPNG()}
                            title="Export graph as PNG"
                            aria-label="Export graph as PNG"
                        >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            fullWidth={false}
                            onClick={toggle}
                            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                        >
                            {isFullscreen ? (
                                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                        </Button>
                    </div>
                </header>

                <div className="flex-1 min-h-0 flex flex-col">
                    {isLoadingDetails ? (
                        <div className="p-6">
                            <Skeleton className="w-full h-[360px]" />
                        </div>
                    ) : (
                        <DAGRender
                            ref={rendererRef}
                            isFullscreen={isFullscreen}
                            hoveredLegendStatus={hoveredLegendStatus}
                        />
                    )}
                </div>
            </section>
        </>
    )
}
