import type { LucideIcon } from "lucide-react"

type MetricProps = {
    icon: LucideIcon
    label: string
    value: string | number
    detail: string
}

export function Metric({ icon: Icon, label, value, detail }: MetricProps) {
    return (
        <div className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-2 px-5 py-4 sm:block">
            <div className="flex items-center gap-2 text-sm font-medium">
                <Icon size={17} className="text-primary" /> {label}
            </div>
            <p className="row-span-2 text-2xl sm:mt-3 sm:text-3xl font-semibold tracking-tight tabular-nums break-words">{value}</p>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{detail}</p>
        </div>
    )
}
