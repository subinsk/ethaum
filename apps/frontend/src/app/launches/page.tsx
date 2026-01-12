"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { PageShell } from "@/components/layout/PageShell"
import { LaunchItem } from "@/components/ui/LaunchItem"
import { Button } from "@/components/ui/Button"
import { FilterSidebar } from "@/components/ui/FilterSidebar"
import { fetchLiveLaunches, PaginatedLaunches } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { Search, Rocket, TrendingUp, Clock, ChevronLeft, ChevronRight } from "lucide-react"

export default function LaunchesPage() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()
    const { token } = useAuth()

    const [data, setData] = useState<PaginatedLaunches | null>(null)
    const [loading, setLoading] = useState(true)

    // Parse all filter params from URL
    const page = Number(searchParams.get("page")) || 1
    const sort = searchParams.get("sort") || "newest"
    const search = searchParams.get("search") || ""
    const selectedTags = searchParams.get("tags")?.split(",").filter(Boolean) || []
    const dateFrom = searchParams.get("date_from") || ""
    const dateTo = searchParams.get("date_to") || ""
    const minUpvotes = searchParams.get("min_upvotes") || ""
    const maxUpvotes = searchParams.get("max_upvotes") || ""
    const companyTypes = searchParams.get("company_type")?.split(",").filter(Boolean) || []
    const fundingStages = searchParams.get("funding_stage")?.split(",").filter(Boolean) || []
    const companySizes = searchParams.get("company_size")?.split(",").filter(Boolean) || []

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const res = await fetchLiveLaunches({
                    page,
                    size: 10,
                    sort,
                    search,
                    tags: selectedTags.join(","),
                    dateFrom,
                    dateTo,
                    minUpvotes: minUpvotes ? parseInt(minUpvotes) : undefined,
                    maxUpvotes: maxUpvotes ? parseInt(maxUpvotes) : undefined,
                    companyType: companyTypes.join(","),
                    fundingStage: fundingStages.join(","),
                    companySize: companySizes.join(","),
                    token: token || undefined
                })
                setData(res)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [page, sort, search, selectedTags.join(","), dateFrom, dateTo, minUpvotes, maxUpvotes, companyTypes.join(","), fundingStages.join(","), companySizes.join(","), token])

    const updateParams = (updates: Record<string, string | string[] | null>) => {
        const params = new URLSearchParams(searchParams.toString())

        Object.entries(updates).forEach(([key, value]) => {
            if (value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
                params.delete(key)
            } else if (Array.isArray(value)) {
                params.set(key, value.join(","))
            } else {
                params.set(key, value)
            }
        })

        // Reset page when filters change
        if (!updates.page) params.set("page", "1")

        router.push(`${pathname}?${params.toString()}`)
    }

    const clearAllFilters = () => {
        router.push(pathname)
    }

    const activeFilterCount =
        selectedTags.length +
        (dateFrom ? 1 : 0) +
        (dateTo ? 1 : 0) +
        (minUpvotes ? 1 : 0) +
        (maxUpvotes ? 1 : 0) +
        companyTypes.length +
        fundingStages.length +
        companySizes.length

    return (
        <PageShell>
            {/* Compact Hero */}
            <div className="relative overflow-hidden mb-8">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50 via-white to-white opacity-70" />

                <div className="relative max-w-7xl mx-auto pt-12 pb-8 px-6">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                        Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Enterprise Launches</span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl">
                        Filter and explore the latest B2B innovations. Vote on the next unicorn.
                    </p>
                </div>
            </div>

            {/* Main Content with Sidebar Layout */}
            <div className="max-w-7xl mx-auto px-6 mb-20">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filter Sidebar */}
                    <aside className="lg:col-span-1">
                        <div className="sticky top-6">
                            <FilterSidebar
                                selectedTags={selectedTags}
                                onTagsChange={(tags) => updateParams({ tags })}
                                dateFrom={dateFrom}
                                dateTo={dateTo}
                                onDateFromChange={(date) => updateParams({ date_from: date })}
                                onDateToChange={(date) => updateParams({ date_to: date })}
                                minUpvotes={minUpvotes}
                                maxUpvotes={maxUpvotes}
                                onMinUpvotesChange={(val) => updateParams({ min_upvotes: val })}
                                onMaxUpvotesChange={(val) => updateParams({ max_upvotes: val })}
                                companyTypes={companyTypes}
                                onCompanyTypesChange={(types) => updateParams({ company_type: types })}
                                fundingStages={fundingStages}
                                onFundingStagesChange={(stages) => updateParams({ funding_stage: stages })}
                                companySizes={companySizes}
                                onCompanySizesChange={(sizes) => updateParams({ company_size: sizes })}
                                onClearAll={clearAllFilters}
                                activeFilterCount={activeFilterCount}
                            />
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="lg:col-span-3 space-y-6">
                        {/* Search and Sort Bar */}
                        <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
                            <div className="flex flex-col sm:flex-row gap-4">
                                {/* Search */}
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <input
                                        type="text"
                                        className="w-full pl-10 pr-4 py-2.5 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
                                        placeholder="Search launches..."
                                        defaultValue={search}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                updateParams({ search: (e.target as HTMLInputElement).value })
                                            }
                                        }}
                                        onBlur={(e) => updateParams({ search: e.target.value })}
                                    />
                                </div>

                                {/* Sort */}
                                <div className="flex bg-muted p-1 rounded-lg">
                                    <button
                                        onClick={() => updateParams({ sort: "newest" })}
                                        className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${sort === "newest"
                                                ? "bg-card text-primary shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <Clock size={16} /> Newest
                                    </button>
                                    <button
                                        onClick={() => updateParams({ sort: "popular" })}
                                        className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${sort === "popular"
                                                ? "bg-card text-primary shadow-sm"
                                                : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <TrendingUp size={16} /> Popular
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Results Count */}
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                {data?.total !== undefined ? (
                                    <><span className="font-semibold text-foreground">{data.total}</span> launches found</>
                                ) : (
                                    "Loading..."
                                )}
                            </p>
                        </div>

                        {/* Launch List */}
                        <div className="space-y-4">
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="h-32 bg-background rounded-xl animate-pulse" />
                                ))
                            ) : data?.items?.length === 0 ? (
                                <div className="text-center py-16 bg-card rounded-xl border border-dashed border-input">
                                    <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Rocket size={32} className="text-indigo-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-foreground mb-2">No launches found</h3>
                                    <p className="text-muted-foreground mb-4">Try adjusting your filters</p>
                                    {activeFilterCount > 0 && (
                                        <Button variant="outline" onClick={clearAllFilters}>
                                            Clear all filters
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <AnimatePresence mode="popLayout">
                                    {data?.items.map((launch: any, index: number) => (
                                        <motion.div
                                            key={launch.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ delay: index * 0.05, duration: 0.3 }}
                                        >
                                            <LaunchItem launch={launch} />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Pagination */}
                        {data && data.pages > 1 && (
                            <div className="flex justify-center items-center gap-4 pt-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page <= 1}
                                    onClick={() => updateParams({ page: (page - 1).toString() })}
                                >
                                    <ChevronLeft size={16} className="mr-1" /> Previous
                                </Button>
                                <span className="text-sm text-muted-foreground">
                                    Page <span className="font-semibold text-foreground">{page}</span> of {data.pages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page >= data.pages}
                                    onClick={() => updateParams({ page: (page + 1).toString() })}
                                >
                                    Next <ChevronRight size={16} className="ml-1" />
                                </Button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </PageShell>
    )
}
