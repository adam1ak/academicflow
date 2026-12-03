import { useMemo } from "react"
import DAGStyles from "./DAGStyles"

export interface DAGNodeItem {
    id: string
    label: string
    classroom: string | null
    status: "completed" | "ready" | "blocked"
    duration: number
    x: number
    y: number
}

export interface DAGEdgeItem {
    id: string
    path: string
    status: "completed" | "ready" | "blocked"
    source: string
    target: string
    targetX: number
    targetY: number
}

interface DAGCanvasProps {
    nodes: DAGNodeItem[]
    edges: DAGEdgeItem[]
    svgWidth: number
    svgHeight: number
    zoom: number
    nodeWidth: number
    nodeHeight: number
    activeId: string | null
    selectedId: string | null
    connectedIds: Set<string>
    onNodeClick: (id: string) => void
    onNodeMouseEnter: (id: string) => void
    onNodeMouseLeave: () => void
    onBackgroundClick: () => void
    hoveredLegendStatus: "completed" | "ready" | "blocked" | null
    isFullscreen: boolean
}

export default function DAGCanvas({
    nodes,
    edges,
    svgWidth,
    svgHeight,
    zoom,
    nodeWidth,
    nodeHeight,
    activeId,
    selectedId,
    connectedIds,
    onNodeClick,
    onNodeMouseEnter,
    onNodeMouseLeave,
    onBackgroundClick,
    hoveredLegendStatus,
    isFullscreen,
}: DAGCanvasProps) {
    const isNodeDimmed = useMemo(() => {
        return (nodeId: string, nodeStatus: string) => {
            if (activeId) {
                return activeId !== nodeId && !connectedIds.has(nodeId)
            }
            if (hoveredLegendStatus) {
                return nodeStatus !== hoveredLegendStatus
            }
            return false
        }
    }, [activeId, connectedIds, hoveredLegendStatus])

    const isEdgeDimmed = useMemo(() => {
        return (edgeSource: string, edgeTarget: string, edgeStatus: string) => {
            if (activeId) {
                return edgeSource !== activeId && edgeTarget !== activeId
            }
            if (hoveredLegendStatus) {
                return edgeStatus !== hoveredLegendStatus
            }
            return false
        }
    }, [activeId, hoveredLegendStatus])

    const isEdgeHighlighted = useMemo(() => {
        return (edgeSource: string, edgeTarget: string) => {
            if (activeId) {
                return edgeSource === activeId || edgeTarget === activeId
            }
            return false
        }
    }, [activeId])

    const dividerY = isFullscreen ? 48 : 42

    return (
        <svg
            width={svgWidth * zoom}
            height={svgHeight * zoom}
            role="img"
            aria-label="Course prerequisite dependency graph"
            style={{ display: "block" }}
            onClick={onBackgroundClick}
        >
            <DAGStyles />

            <defs>
                <pattern
                    id="dag-blocked-hatch"
                    width="6"
                    height="6"
                    patternTransform="rotate(45)"
                    patternUnits="userSpaceOnUse"
                >
                    <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="6"
                        stroke="#141414"
                        strokeOpacity="0.14"
                        strokeWidth="1.5"
                    />
                </pattern>
            </defs>

            <g transform={`scale(${zoom})`}>
                <g id="dag-edges">
                    {edges.map((edge) => {
                        const isHi = isEdgeHighlighted(edge.source, edge.target)
                        const isDim = isEdgeDimmed(edge.source, edge.target, edge.status)

                        return (
                            <g key={edge.id}>
                                <path
                                    d={edge.path}
                                    fill="none"
                                    strokeDasharray={edge.status === "blocked" && !isHi ? "4 3" : undefined}
                                    stroke={isHi ? "#B83A17" : "#4A4843"}
                                    strokeWidth={isHi ? 2 : 1.25}
                                    opacity={isDim ? 0.14 : isHi ? 1 : 0.65}
                                    className="transition-opacity duration-150"
                                />
                                {/* Minimalist 3x3px terminal square on highlighted edge */}
                                {isHi && (
                                    <rect
                                        x={edge.targetX - 2.5}
                                        y={edge.targetY - 1.5}
                                        width="3"
                                        height="3"
                                        fill="#B83A17"
                                    />
                                )}
                            </g>
                        )
                    })}
                </g>

                <g id="dag-nodes">
                    {nodes.map((node) => {
                        const isSel = selectedId === node.id
                        const isDim = isNodeDimmed(node.id, node.status)

                        const fill =
                            node.status === "completed"
                                ? "#ECF5F0"
                                : node.status === "blocked"
                                  ? "url(#dag-blocked-hatch)"
                                  : "#F6F5F2"

                        const stroke = isSel
                            ? "#B83A17"
                            : node.status === "completed"
                              ? "#1E6B42"
                              : node.status === "blocked"
                                ? "#4A4843"
                                : "#141414"

                        const maxChars = isFullscreen ? 26 : 21
                        const displayLabel =
                            node.label.length > maxChars
                                ? `${node.label.slice(0, maxChars - 1)}…`
                                : node.label

                        return (
                            <g
                                key={node.id}
                                transform={`translate(${node.x}, ${node.y})`}
                                tabIndex={0}
                                role="button"
                                aria-pressed={isSel}
                                aria-label={`${node.label}, ${node.status}, ${node.classroom || "no room"}, ${node.duration} weeks`}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onNodeClick(node.id)
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        onNodeClick(node.id)
                                    }
                                }}
                                onMouseEnter={() => onNodeMouseEnter(node.id)}
                                onMouseLeave={onNodeMouseLeave}
                                className="cursor-pointer transition-opacity duration-150 focus:outline-none"
                                style={{ opacity: isDim ? 0.2 : 1 }}
                            >
                                <rect
                                    width={nodeWidth}
                                    height={nodeHeight}
                                    rx="2"
                                    fill={fill}
                                    stroke={stroke}
                                    strokeWidth={isSel ? 2 : 1}
                                    strokeDasharray={node.status === "blocked" ? "4 3" : undefined}
                                />

                                <line
                                    x1="0"
                                    y1={dividerY}
                                    x2={nodeWidth}
                                    y2={dividerY}
                                    stroke="#DAD7CF"
                                    strokeWidth="1"
                                />

                                <text
                                    x="12"
                                    y={isFullscreen ? 30 : 26}
                                    fontSize={isFullscreen ? "14" : "13"}
                                    fontWeight="500"
                                    fill="#141414"
                                >
                                    {displayLabel}
                                </text>

                                <text
                                    x="12"
                                    y={nodeHeight - 10}
                                    fontSize="11.5"
                                    className="classroom-text"
                                    fill="#4A4843"
                                >
                                    {node.classroom || "No room"} · {node.status}
                                </text>

                                <text
                                    x={nodeWidth - 12}
                                    y={nodeHeight - 10}
                                    textAnchor="end"
                                    fontSize="11.5"
                                    className="classroom-text"
                                    fill="#4A4843"
                                >
                                    {node.duration}W
                                </text>
                            </g>
                        )
                    })}
                </g>
            </g>
        </svg>
    )
}
