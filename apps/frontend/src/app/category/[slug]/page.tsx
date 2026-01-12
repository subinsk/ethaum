"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ChevronRight, Home, LayoutGrid, ListFilter, SlidersHorizontal, ArrowUpDown, ArrowUpRight,
    Brain, MessageSquare, Eye, TrendingUp, Cog,
    Code, CheckCircle, GitBranch, Webhook, Layers,
    Shield, Lock, Key, AlertTriangle, FileCheck,
    Database, Server, BarChart, Zap,
    Briefcase, Trello, Users, BookOpen, Clock,
    Mail, Presentation, PieChart,
    Cloud, CloudLightning, Activity, FileCode, DollarSign,
    Heart, Headphones, MessageCircle, BarChart2, Target
} from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/launches/ProductCard";
import { PageShell } from "@/components/layout/PageShell";
import { fetchCategoryBySlug, fetchCategoryLaunches, fetchMarketPulse, Category, CategoryWithProducts } from "@/lib/api";

import { MomentumChart } from "@/components/insights/MomentumChart";
import { HiddenGems } from "@/components/insights/HiddenGems";
import { SentimentHeatmap } from "@/components/insights/SentimentHeatmap";
import { PersonaBreakdown } from "@/components/insights/PersonaBreakdown";
import { FeatureGapMatrix } from "@/components/insights/FeatureGapMatrix";
import { MarketSplitCard } from "@/components/insights/MarketSplitCard";

// Map string icon names to Lucide components
const iconMap: Record<string, any> = {
    "Brain": Brain, "MessageSquare": MessageSquare, "Eye": Eye, "TrendingUp": TrendingUp, "Cog": Cog,
    "Code": Code, "CheckCircle": CheckCircle, "GitBranch": GitBranch, "Webhook": Webhook, "Layers": Layers,
    "Shield": Shield, "Lock": Lock, "Key": Key, "AlertTriangle": AlertTriangle, "FileCheck": FileCheck,
    "Database": Database, "Server": Server, "BarChart": BarChart, "Zap": Zap,
    "Briefcase": Briefcase, "Trello": Trello, "Users": Users, "BookOpen": BookOpen, "Clock": Clock,
    "Mail": Mail, "Presentation": Presentation, "PieChart": PieChart,
    "Cloud": Cloud, "CloudLightning": CloudLightning, "Activity": Activity, "FileCode": FileCode, "DollarSign": DollarSign,
    "Heart": Heart, "Headphones": Headphones, "MessageCircle": MessageCircle, "BarChart2": BarChart2, "Target": Target
};

export default function CategoryPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [category, setCategory] = useState<CategoryWithProducts | null>(null);
    const [launches, setLaunches] = useState<any[]>([]);
    const [pulse, setPulse] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    useEffect(() => {
        if (!slug) return;

        const loadData = async () => {
            setLoading(true);
            try {
                // 1. Fetch Category Info
                const catData = await fetchCategoryBySlug(slug);
                if (!catData) {
                    setCategory(null);
                    setLoading(false);
                    return;
                }
                setCategory(catData);

                // 2. Fetch Launches & Pulse in Parallel
                const [launchesData, pulseData] = await Promise.all([
                    fetchCategoryLaunches(slug),
                    fetchMarketPulse(catData.name) // Use Name (e.g. "DevTools") as the key
                ]);

                setLaunches(launchesData?.launches || []);
                setPulse(pulseData);
            } catch (error) {
                console.error("Failed to load category data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="h-64 bg-muted/50 rounded-2xl animate-pulse" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-80 bg-muted/50 rounded-xl animate-pulse" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!category) {
        return (
            <div className="min-h-screen bg-background pt-24 pb-12 flex flex-col items-center justify-center">
                <div className="p-8 bg-muted/30 rounded-full mb-6">
                    <LayoutGrid size={48} className="text-muted-foreground" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Category Not Found</h1>
                <p className="text-muted-foreground mb-6">The category you are looking for does not exist.</p>
                <Link href="/">
                    <Button>Return Home</Button>
                </Link>
            </div>
        );
    }

    const IconComponent = category.icon && iconMap[category.icon] ? iconMap[category.icon] : LayoutGrid;

    return (
        <PageShell fullWidth>
            {/* Header Section */}
            <div className="relative pt-32 pb-16 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-background pointer-events-none" />

                {/* Abstract Background Element */}
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <div className="container relative z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                    {/* Breadcrumbs */}
                    <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
                        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                            <Home size={14} />
                            Home
                        </Link>
                        <ChevronRight size={14} />
                        <span className="text-foreground font-medium">{category.name}</span>
                    </nav>

                    <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                        <div className="flex gap-6 items-start">
                            <div className="p-4 rounded-2xl bg-primary/10 text-primary shrink-0 border border-primary/20 backdrop-blur-sm">
                                <IconComponent size={40} strokeWidth={1.5} />
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                                        {category.name}
                                    </h1>
                                    {category.description && (
                                        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                                            {category.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <div className="px-3 py-1 rounded-full bg-muted border border-border text-muted-foreground font-medium">
                                        {category.product_count} Products
                                    </div>
                                    {/* Add more stats here if available */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subcategories (if any) */}
            {category.children && category.children.length > 0 && (
                <div className="border-y border-border/50 bg-muted/30 backdrop-blur-sm">
                    <div className="container max-w-7xl mx-auto px-4 py-4 overflow-x-auto">
                        <div className="flex gap-3">
                            {category.children.map((sub) => {
                                const SubIcon = sub.icon && iconMap[sub.icon] ? iconMap[sub.icon] : null;
                                return (
                                    <Link
                                        key={sub.id}
                                        href={`/category/${sub.slug}`}
                                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium whitespace-nowrap group"
                                    >
                                        {SubIcon && <SubIcon size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />}
                                        {sub.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Content Section */}
            <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Controls */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <h2 className="text-xl font-semibold">All Products</h2>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <Button variant="outline" size="sm" className="gap-2">
                            <ListFilter size={16} />
                            Filter
                        </Button>
                        <div className="h-4 w-px bg-border hidden sm:block" />
                        <div className="bg-muted p-1 rounded-lg flex items-center gap-1">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`p-1.5 rounded-md transition-all ${viewMode === "grid" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                <LayoutGrid size={16} />
                            </button>
                            <button
                                onClick={() => setViewMode("list")}
                                className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                                <ArrowUpDown size={16} className="rotate-90" />
                            </button>
                        </div>
                        <Button variant="outline" size="sm" className="gap-2">
                            <SlidersHorizontal size={16} />
                            Sort
                        </Button>
                    </div>
                </div>

                {/* Grid */}
                {launches.length > 0 ? (
                    <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
                        {launches.map((launch) => (
                            <ProductCard key={launch.id} product={launch} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-24 bg-muted/10 rounded-2xl border border-dashed border-border/50">
                        <div className="p-4 rounded-full bg-muted/30 w-fit mx-auto mb-4">
                            <Layers size={32} className="text-muted-foreground/50" />
                        </div>
                        <h3 className="text-lg font-medium mb-1">No products found</h3>
                        <p className="text-muted-foreground">This category doesn't have any products yet.</p>
                    </div>
                )}

                {/* Deep Dive Insights (Conditionally Rendered if Pulse Exists) */}
                {pulse && (
                    <div className="mt-20 border-t border-border/50 pt-10">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold tracking-tight text-foreground">Market Intelligence</h2>
                            <Link href="/insights">
                                <Button variant="ghost" className="text-indigo-600 gap-1 hover:text-indigo-700 hover:bg-indigo-50">
                                    View Full Report <ArrowUpRight size={14} />
                                </Button>
                            </Link>
                        </div>

                        {/* Row 1: Momentum & Gems */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                            <div className="lg:col-span-2">
                                <MomentumChart data={pulse.momentum} />
                            </div>
                            <div className="lg:col-span-1">
                                <HiddenGems products={pulse.hidden_gems} />
                            </div>
                        </div>

                        {/* Row 2: Metrics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="col-span-1 lg:col-span-1">
                                <PersonaBreakdown data={pulse.personas} />
                            </div>
                            <div className="col-span-1 lg:col-span-1">
                                <FeatureGapMatrix data={pulse.feature_gap} />
                            </div>
                            <div className="col-span-1 lg:col-span-1">
                                <MarketSplitCard data={pulse.market_split} />
                            </div>
                            <div className="col-span-1 lg:col-span-1">
                                <SentimentHeatmap data={pulse.sentiment_heatmap} />
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </PageShell>
    );
}
