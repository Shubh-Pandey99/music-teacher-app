
"use client"

import { Metric } from "@/components/metric"
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Download, TrendingUp, TrendingDown, Percent } from "lucide-react"
import { attendanceRate, csvName } from "@/lib/report-utils"
import { cn } from "@/lib/utils"

interface ReportStudent {
    id: string; name: string; present: number; absent: number
    quota: number; batchProgress: number; fee: number; paid: number; pending: number; status: string
}

interface ReportSummary { totalCollected: number; totalPending: number }

export function ReportsView({ data, summary, month, year }: {
    data: ReportStudent[], summary: ReportSummary, month: number, year: number
}) {
    const handleExportCSV = () => {
        const headers = ["Name", "Present", "Absent", "Quota", "Fee", "Paid this month", "Current pending", "Current status"]
        const rows = data.map(s => [csvName(s.name), s.present, s.absent, s.quota, s.fee, s.paid, s.pending, s.status])
        const csv = [headers, ...rows].map(row => row.join(",")).join("\r\n")
        const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }))
        const a = document.createElement("a")
        a.href = url
        a.download = `report_${year}_${month + 1}.csv`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    const present = data.reduce((sum, student) => sum + student.present, 0)
    const absent = data.reduce((sum, student) => sum + student.absent, 0)
    const avgAtt = attendanceRate(present, absent)

    return (
        <div className="space-y-5 animate-fade-in">
            {/* Summary cards */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <Metric icon={TrendingUp} label="Collected" value={`₹${summary.totalCollected.toLocaleString("en-IN")}`} detail="For the selected month" />
                <Metric icon={TrendingDown} label="Pending" value={`₹${summary.totalPending.toLocaleString("en-IN")}`} detail="Across all cycles" />
                <Metric icon={Percent} label="Attendance" value={avgAtt} detail="Of marked classes" />
            </div>

            {/* Detailed table */}
            <div className="rounded-2xl overflow-hidden border border-border bg-card animate-float-up stagger-4">
                <div className="flex items-center justify-between p-4 border-b border-border/60">
                    <div>
                        <h3 className="font-bold">Detailed Report</h3>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{data.length} {data.length === 1 ? "student" : "students"}</p>
                    </div>
                    <button
                        aria-label="Export CSV"
                        onClick={handleExportCSV}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold border border-border bg-secondary hover:bg-accent transition-all text-muted-foreground hover:text-foreground"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Export CSV</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border/40 hover:bg-transparent">
                                {["Student", "Attendance", "Current cycle", "Fee", "Paid this month", "Current dues", "Current status"].map(h => (
                                    <TableHead key={h} className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                                        {h}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((s) => {
                                const attPct = attendanceRate(s.present, s.absent)
                                const batchPct = Math.min(100, Math.round((s.batchProgress / Math.max(1, s.quota)) * 100))
                                const isPaid   = s.status === "PAID"
                                const isPartial = s.status === "PARTIAL"

                                return (
                                    <TableRow key={s.id} className="border-border/30 hover:bg-muted/30 transition-colors">
                                        <TableCell className="font-semibold text-sm whitespace-nowrap py-3.5">
                                            <div className="flex items-center gap-2">
                                                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                                                    {s.name[0]}
                                                </div>
                                                {s.name}
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-center py-3.5">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className="text-sm font-bold">{s.present} / {s.present + s.absent}</span>
                                                <div className="h-1 w-12 bg-muted rounded-full overflow-hidden">
                                                    <div className="h-full rounded-full" style={{ width: attPct === "—" ? "0%" : attPct, background: 'oklch(0.55 0.18 200)' }} />
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-center py-3.5">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className="text-sm font-bold text-violet-600 dark:text-violet-400">{s.batchProgress}/{s.quota}</span>
                                                <div className="h-1 w-12 bg-muted rounded-full overflow-hidden">
                                                    <div className="h-full rounded-full" style={{
                                                        width: `${batchPct}%`,
                                                        background: s.batchProgress >= s.quota ? '#10b981' : '#8b5cf6'
                                                    }} />
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-right py-3.5 font-medium">₹{Number(s.fee).toLocaleString("en-IN")}</TableCell>
                                        <TableCell className="text-right py-3.5 font-bold text-emerald-600 dark:text-emerald-400">₹{Number(s.paid).toLocaleString("en-IN")}</TableCell>
                                        <TableCell className={cn("text-right py-3.5 font-bold", s.pending > 0 ? "text-orange-600 dark:text-orange-400" : "text-emerald-600 dark:text-emerald-400")}>
                                            ₹{Number(s.pending).toLocaleString("en-IN")}
                                        </TableCell>

                                        <TableCell className="text-center py-3.5">
                                            <span className={cn(
                                                "text-[11px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border",
                                                isPaid    && "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40",
                                                isPartial && "text-amber-700  dark:text-amber-400  bg-amber-50  dark:bg-amber-950/30  border-amber-200  dark:border-amber-800/40",
                                                !isPaid && !isPartial && "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/40"
                                            )}>
                                                {s.status}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    )
}
