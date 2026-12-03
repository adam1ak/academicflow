interface PreviewProps {
    start: number
    duration: number
}

function GanttPreviewBar({ start, duration }: PreviewProps) {
    const safeStart = Math.max(1, Math.min(12, Number.isFinite(start) ? start : 1))
    const safeDuration = Math.max(1, Math.min(12 - safeStart + 1, Number.isFinite(duration) ? duration : 1))

    const leftPercent = ((safeStart - 1) / 12) * 100
    const widthPercent = (safeDuration / 12) * 100

    return (
        <div className="bg-paper mt-1 rounded-[2px] border border-rule px-3 py-2.5">
            <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-medium text-ink-secondary">Timeline placement preview</span>
                <span className="font-mono text-[12px] text-ink">
                    W{safeStart}–W{safeStart + safeDuration - 1} ({safeDuration}w)
                </span>
            </div>

            <div
                className="relative h-5 bg-surface border border-rule overflow-hidden"
                style={{
                    backgroundImage: "linear-gradient(to right, var(--color-rule) 1px, transparent 1px)",
                    backgroundSize: `${100 / 12}% 100%`,
                }}
            >
                <div
                    className="absolute top-[2px] bottom-[2px] bg-ink rounded-[1px] transition-all duration-150"
                    style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                    }}
                />
            </div>

            <div className="flex justify-between mt-1 font-mono text-[12px] text-ink-secondary">
                <span>W1</span>
                <span>W6</span>
                <span>W12</span>
            </div>
        </div>
    )
}

export default GanttPreviewBar
