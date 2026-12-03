import { Minus, Plus, RotateCcw } from "lucide-react"

interface ZoomControlsProps {
    zoom: number
    onZoomIn: () => void
    onZoomOut: () => void
    onReset: () => void
}

export default function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset }: ZoomControlsProps) {
    return (
        <div
            role="group"
            aria-label="Graph zoom controls"
            className="absolute bottom-3 right-3 z-10 flex items-center bg-surface border border-rule-strong rounded-[2px] shadow-sm"
        >
            <button
                type="button"
                onClick={onZoomOut}
                className="w-8 h-8 flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-paper transition-colors border-r border-rule"
                aria-label="Zoom out"
                title="Zoom out"
            >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="font-mono text-[12px] text-ink px-2.5 min-w-[50px] text-center select-none">
                {Math.round(zoom * 100)}%
            </span>
            <button
                type="button"
                onClick={onZoomIn}
                className="w-8 h-8 flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-paper transition-colors border-l border-rule"
                aria-label="Zoom in"
                title="Zoom in"
            >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
                type="button"
                onClick={onReset}
                className="w-8 h-8 flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-paper transition-colors border-l border-rule"
                aria-label="Reset zoom"
                title="Reset zoom"
            >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
        </div>
    )
}
