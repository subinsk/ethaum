"use client"

import { motion } from "framer-motion"

interface CredibilityBreakdownProps {
    total: number
    signals: {
        label: string
        value: number
        max: number
        color: string
    }[]
}

export function CredibilityBreakdown({ total, signals }: CredibilityBreakdownProps) {
    return (
        <div className="w-full space-y-6">
            <div className="flex items-end justify-between border-b pb-4 mb-6">
                <div>
                    <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Enterprise Readiness Score</span>
                    <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-5xl font-bold tracking-tight text-foreground">{total}</span>
                        <span className="text-lg text-muted-foreground font-medium">/ 100</span>
                    </div>
                </div>
                <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-success/20 text-success rounded-full text-xs font-bold">
                        {total > 80 ? "Top Tier" : total > 60 ? "Verified" : "Emerging"}
                    </span>
                </div>
            </div>

            <div className="space-y-4">
                {signals.map((signal, i) => (
                    <div key={signal.label}>
                        <div className="flex justify-between text-sm mb-1.5">
                            <span className="font-medium text-card-foreground">{signal.label}</span>
                            <span className="text-muted-foreground">{signal.value} / {signal.max}</span>
                        </div>
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(signal.value / signal.max) * 100}%` }}
                                transition={{ duration: 1, delay: 0.2 + (i * 0.1), ease: "easeOut" }}
                                className={`h-full rounded-full ${signal.color}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
