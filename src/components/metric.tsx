import type { LucideIcon } from "lucide-react"

type MetricProps = {
    icon: LucideIcon
    label: string
    value: string | number
    detail: string
}

export function Metric({ icon: Icon, label, value, detail }: MetricProps) {
    return (
        <div className="glass min-w-0 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-medium">
                <Icon size={17} className="text-primary" /> {label}
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums break-words">{value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
        </div>
    )
}
