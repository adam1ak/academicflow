interface SkeletonProps {
    className?: string
}

export function Skeleton({ className = "" }: SkeletonProps) {
    return (
        <div
            aria-hidden="true"
            className={`bg-rule/45 border border-rule rounded-[2px] skeleton-pulse ${className}`}
        />
    )
}

export default Skeleton
