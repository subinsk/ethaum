"use client"

import { useState } from "react"
import { ChevronDown, X, SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./Button"

interface FilterSidebarProps {
    selectedTags: string[]
    onTagsChange: (tags: string[]) => void
    dateFrom: string
    dateTo: string
    onDateFromChange: (date: string) => void
    onDateToChange: (date: string) => void
    minUpvotes: string
    maxUpvotes: string
    onMinUpvotesChange: (value: string) => void
    onMaxUpvotesChange: (value: string) => void
    companyTypes: string[]
    onCompanyTypesChange: (types: string[]) => void
    fundingStages: string[]
    onFundingStagesChange: (stages: string[]) => void
    companySizes: string[]
    onCompanySizesChange: (sizes: string[]) => void
    onClearAll: () => void
    activeFilterCount: number
}

const AVAILABLE_TAGS = ["AI", "Cloud", "Security", "Ops", "Data", "Low-code", "SaaS", "B2B", "Enterprise", "DevTools"]
const COMPANY_TYPES = [
    { value: "STARTUP", label: "Startup" },
    { value: "ENTERPRISE", label: "Enterprise" },
    { value: "HYBRID", label: "Hybrid" }
]
const FUNDING_STAGES = [
    { value: "BOOTSTRAPPED", label: "Bootstrapped" },
    { value: "PRE_SEED", label: "Pre-Seed" },
    { value: "SEED", label: "Seed" },
    { value: "SERIES_A", label: "Series A" },
    { value: "SERIES_B", label: "Series B" },
    { value: "SERIES_C", label: "Series C" },
    { value: "SERIES_D", label: "Series D+" }
]
const COMPANY_SIZES = [
    { value: "1-10", label: "1-10" },
    { value: "11-50", label: "11-50" },
    { value: "51-200", label: "51-200" },
    { value: "201-1000", label: "201-1000" },
    { value: "1000+", label: "1000+" }
]

function FilterSection({ title, children, defaultOpen = true }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) {
    const [isOpen, setIsOpen] = useState(defaultOpen)

    return (
        <div className="border-b border-border last:border-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between py-4 px-1 text-left hover:bg-background/50 transition-colors rounded-lg"
            >
                <span className="font-semibold text-sm text-foreground uppercase tracking-wide">{title}</span>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
                <div className="pb-4 px-1 space-y-2">
                    {children}
                </div>
            )}
        </div>
    )
}

function Checkbox({ label, checked, onChange }: { label: string, checked: boolean, onChange: () => void }) {
    return (
        <label className="flex items-center gap-2 cursor-pointer group">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="w-4 h-4 rounded border-input text-primary focus:ring-primary cursor-pointer"
            />
            <span className="text-sm text-card-foreground group-hover:text-foreground">{label}</span>
        </label>
    )
}

export function FilterSidebar(props: FilterSidebarProps) {
    const {
        selectedTags, onTagsChange,
        dateFrom, dateTo, onDateFromChange, onDateToChange,
        minUpvotes, maxUpvotes, onMinUpvotesChange, onMaxUpvotesChange,
        companyTypes, onCompanyTypesChange,
        fundingStages, onFundingStagesChange,
        companySizes, onCompanySizesChange,
        onClearAll, activeFilterCount
    } = props

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            onTagsChange(selectedTags.filter(t => t !== tag))
        } else {
            onTagsChange([...selectedTags, tag])
        }
    }

    const toggleCompanyType = (type: string) => {
        if (companyTypes.includes(type)) {
            onCompanyTypesChange(companyTypes.filter(t => t !== type))
        } else {
            onCompanyTypesChange([...companyTypes, type])
        }
    }

    const toggleFundingStage = (stage: string) => {
        if (fundingStages.includes(stage)) {
            onFundingStagesChange(fundingStages.filter(s => s !== stage))
        } else {
            onFundingStagesChange([...fundingStages, stage])
        }
    }

    const toggleCompanySize = (size: string) => {
        if (companySizes.includes(size)) {
            onCompanySizesChange(companySizes.filter(s => s !== size))
        } else {
            onCompanySizesChange([...companySizes, size])
        }
    }

    return (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal className="h-5 w-5 text-primary" />
                        <h2 className="text-lg font-bold text-foreground">Filters</h2>
                        {activeFilterCount > 0 && (
                            <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                                {activeFilterCount}
                            </span>
                        )}
                    </div>
                    {activeFilterCount > 0 && (
                        <button
                            onClick={onClearAll}
                            className="text-sm text-primary hover:text-primary font-medium flex items-center gap-1"
                        >
                            <X size={14} /> Clear all
                        </button>
                    )}
                </div>
            </div>

            {/* Filter Sections */}
            <div className="p-6 space-y-0 max-h-[calc(100vh-300px)] overflow-y-auto">
                <FilterSection title="Tags">
                    <div className="flex flex-wrap gap-2">
                        {AVAILABLE_TAGS.map(tag => (
                            <button
                                key={tag}
                                onClick={() => toggleTag(tag)}
                                className={cn(
                                    "px-3 py-1.5 text-sm font-medium rounded-full transition-all border",
                                    selectedTags.includes(tag)
                                        ? "bg-primary text-white border-primary"
                                        : "bg-card text-card-foreground border-border hover:border-primary/50 hover:bg-primary/10"
                                )}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </FilterSection>

                <FilterSection title="Launch Date">
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">From</label>
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => onDateFromChange(e.target.value)}
                                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">To</label>
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => onDateToChange(e.target.value)}
                                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                </FilterSection>

                <FilterSection title="Upvotes">
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">Minimum</label>
                            <input
                                type="number"
                                value={minUpvotes}
                                onChange={(e) => onMinUpvotesChange(e.target.value)}
                                placeholder="0"
                                min="0"
                                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">Maximum</label>
                            <input
                                type="number"
                                value={maxUpvotes}
                                onChange={(e) => onMaxUpvotesChange(e.target.value)}
                                placeholder="No limit"
                                min="0"
                                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                </FilterSection>

                <FilterSection title="Company Type">
                    <div className="space-y-2">
                        {COMPANY_TYPES.map(type => (
                            <Checkbox
                                key={type.value}
                                label={type.label}
                                checked={companyTypes.includes(type.value)}
                                onChange={() => toggleCompanyType(type.value)}
                            />
                        ))}
                    </div>
                </FilterSection>

                <FilterSection title="Funding Stage" defaultOpen={false}>
                    <div className="space-y-2">
                        {FUNDING_STAGES.map(stage => (
                            <Checkbox
                                key={stage.value}
                                label={stage.label}
                                checked={fundingStages.includes(stage.value)}
                                onChange={() => toggleFundingStage(stage.value)}
                            />
                        ))}
                    </div>
                </FilterSection>

                <FilterSection title="Company Size" defaultOpen={false}>
                    <div className="space-y-2">
                        {COMPANY_SIZES.map(size => (
                            <Checkbox
                                key={size.value}
                                label={`${size.label} employees`}
                                checked={companySizes.includes(size.value)}
                                onChange={() => toggleCompanySize(size.value)}
                            />
                        ))}
                    </div>
                </FilterSection>
            </div>
        </div>
    )
}
