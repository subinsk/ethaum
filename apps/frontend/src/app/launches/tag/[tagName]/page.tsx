"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { PageShell } from "@/components/layout/PageShell"
import { LaunchItem } from "@/components/ui/LaunchItem"
import { Button } from "@/components/ui/Button"
import { fetchLiveLaunches, PaginatedLaunches } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { Search, Rocket, TrendingUp, Clock, ChevronLeft, ChevronRight, ArrowLeft, Tag } from "lucide-react"
import Link from "next/link"
import { use } from "react"

export default function TagFilterPage({ params }: { params: Promise<{ tagName: string }> }) {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()
    const { token } = useAuth()

    // Unwrap the params Promise using React.use()
    const { tagName: encodedTagName } = use(params)

    // Decode the tag name from URL
    const tagName = decodeURIComponent(encodedTagName)

    const [data, setData] = useState<PaginatedLaunches | null>(null)
    const [loading, setLoading] = useState(true)

    // Params state
    const page = Number(searchParams.get("page")) || 1
    const sort = searchParams.get("sort") || "newest"
    const search = searchParams.get("search") || ""

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const res = await fetchLiveLaunches({
                    page,
                    size: 10,
                    sort,
                    search,
                    tags: tagName,  // Filter by this specific tag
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
    }, [page, sort, search, tagName, token])


    const updateParam = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        // Reset page on filter change
        if (key !== "page") params.set("page", "1")
        router.push(`${pathname}?${params.toString()}`)
    }

    return (
        <PageShell>
            {/* Modern Hero Section */}
            <div className="relative overflow-hidden mb-12">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50 via-white to-white opacity-70" />
                <div className="absolute inset-0 bg-grid-slate-50/[0.05] [mask-image:linear-gradient(0deg,white,transparent)]" />

                <div className="relative max-w-3xl mx-auto pt-20 pb-16 px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Back Button */}
                        <Link
                            href="/launches"
                            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 transition-colors mb-6 group"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            Back to all launches
                        </Link>

                        {/* Tag Icon and Heading */}
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                                <Tag className="h-6 w-6 text-indigo-600" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 font-display">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                                    {tagName}
                                </span>
                            </h1>
                        </div>

                        <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
                            Discover all product launches tagged with <span className="font-semibold text-gray-700">{tagName}</span>
                        </p>
                    </motion.div>

                    {/* Floating Glass Search Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="relative max-w-xl mx-auto"
                    >
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-indigo-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-11 pr-4 py-4 bg-white/80 backdrop-blur-xl border border-gray-200/60 rounded-2xl shadow-lg shadow-indigo-500/5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-gray-400 text-gray-900"
                            placeholder={`Search ${tagName} launches...`}
                            defaultValue={search}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    updateParam("search", (e.target as HTMLInputElement).value)
                                }
                            }}
                            onBlur={(e) => updateParam("search", e.target.value)}
                        />
                    </motion.div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-20">
                {/* Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                    <div className="flex bg-gray-100/50 p-1.5 rounded-xl">
                        <button
                            onClick={() => updateParam("sort", "newest")}
                            className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-2 transition-all ${sort === "newest"
                                ? "bg-white text-indigo-600 shadow-sm ring-1 ring-black/5"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                                }`}
                        >
                            <Clock size={16} /> Newest
                        </button>
                        <button
                            onClick={() => updateParam("sort", "popular")}
                            className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-2 transition-all ${sort === "popular"
                                ? "bg-white text-indigo-600 shadow-sm ring-1 ring-black/5"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                                }`}
                        >
                            <TrendingUp size={16} /> Popular
                        </button>
                    </div>

                    <div className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                        {data?.total ? `${data.total} ${data.total === 1 ? 'launch' : 'launches'} found` : 'Loading...'}
                    </div>
                </div>

                {/* List */}
                <div className="flex flex-col gap-5 min-h-[400px]">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-32 bg-gray-50 rounded-2xl animate-pulse" />
                        ))
                    ) : data?.items?.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-24 bg-white/50 backdrop-blur-sm rounded-3xl border border-dashed border-gray-200"
                        >
                            <div className="h-16 w-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-500 shadow-sm">
                                <Rocket size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">No launches found</h3>
                            <p className="text-gray-500 mt-2 max-w-sm mx-auto">
                                We couldn't find any launches tagged with <span className="font-semibold">{tagName}</span>.
                            </p>
                            <Link href="/launches">
                                <Button
                                    variant="outline"
                                    className="mt-6 border-gray-200 hover:bg-gray-50"
                                >
                                    View All Launches
                                </Button>
                            </Link>
                        </motion.div>
                    ) : (
                        <AnimatePresence mode="popLayout">
                            {data?.items.map((launch: any, index: number) => (
                                <motion.div
                                    key={launch.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: index * 0.05, duration: 0.4 }}
                                >
                                    <LaunchItem launch={launch} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}
                </div>

                {/* Pagination */}
                {data && data.pages > 1 && (
                    <div className="flex justify-center items-center mt-12 gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1}
                            onClick={() => updateParam("page", (page - 1).toString())}
                            className="bg-white hover:bg-gray-50 border-gray-200 text-gray-700"
                        >
                            <ChevronLeft size={16} className="mr-1" /> Previous
                        </Button>
                        <span className="text-sm text-gray-500 font-medium bg-gray-50 px-3 py-1 rounded-full">
                            Page <span className="text-gray-900">{page}</span> of {data.pages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= data.pages}
                            onClick={() => updateParam("page", (page + 1).toString())}
                            className="bg-white hover:bg-gray-50 border-gray-200 text-gray-700"
                        >
                            Next <ChevronRight size={16} className="ml-1" />
                        </Button>
                    </div>
                )}
            </div>
        </PageShell>
    )
}
