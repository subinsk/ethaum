"use client"

import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface FilterChipProps {
    label: string
    selected: boolean
    onClick: () => void
}

export function FilterChip({ label, selected, onClick }: FilterChipProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-full transition-all duration-200",
                "border hover:scale-105 active:scale-95",
                selected
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-card text-card-foreground border-border hover:border-primary/50 hover:bg-primary/10"
            )}
        >
            {label}
            {selected && <X className="inline-block ml-1 h-3 w-3" />}
        </button>
    )
}

interface FilterSectionProps {
    title: string
    children: React.ReactNode
}

export function FilterSection({ title, children }: FilterSectionProps) {
    return (
        <div className="space-y-3">
            <h3 className="text-sm font-semibold text-card-foreground uppercase tracking-wider">{title}</h3>
            <div className="flex flex-wrap gap-2">
                {children}
            </div>
        </div>
    )
}
