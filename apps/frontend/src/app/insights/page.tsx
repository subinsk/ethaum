"use client";

import { useEffect, useState } from "react";
import { fetchQuadrant, fetchMarketPulse } from "@/lib/api";
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
    PieChart, Pie, Legend
} from 'recharts';
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowUpRight, TrendingUp, Users, MessageSquare, Activity, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { MomentumChart } from "@/components/insights/MomentumChart";
import { HiddenGems } from "@/components/insights/HiddenGems";
import { SentimentHeatmap } from "@/components/insights/SentimentHeatmap";
import { PersonaBreakdown } from "@/components/insights/PersonaBreakdown";
import { FeatureGapMatrix } from "@/components/insights/FeatureGapMatrix";
import { TechStackCloud } from "@/components/insights/TechStackCloud";
import { MarketSplitCard } from "@/components/insights/MarketSplitCard";

const COLORS = ['#10B981', '#6B7280', '#EF4444']; // Green, Gray, Red

// Hardcoded categories for now - in production, fetch from API
const CATEGORIES = [
    "Developer Tools",
    "DevTools",
    "Marketing",
    "Sales",
    "Design",
    "Productivity",
    "Analytics",
    "Communication"
];

export default function InsightsPage() {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [data, setData] = useState<any[]>([]);
    const [pulse, setPulse] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const categoryParam = selectedCategory || undefined;

        Promise.all([
            fetchQuadrant(categoryParam),
            fetchMarketPulse(categoryParam)
        ]).then(([quadrantRes, pulseRes]) => {
            setData(quadrantRes || []);
            setPulse(pulseRes);
            setLoading(false);
        });
    }, [selectedCategory]);

    // Derived Lists
    const leaders = data.filter(d => d.maturity_score > 50 && d.traction_score > 50);
    const contenders = data.filter(d => d.maturity_score > 50 && d.traction_score <= 50);

    const sentimentData = pulse ? [
        { name: 'Positive', value: pulse.sentiment_breakdown.positive },
        { name: 'Neutral', value: pulse.sentiment_breakdown.neutral },
        { name: 'Negative', value: pulse.sentiment_breakdown.negative },
    ] : [];

    const isGlobalView = !selectedCategory;

    return (
        <PageShell>
            <div className="max-w-7xl mx-auto space-y-8 pb-12">

                {/* Header */}
                <div className="flex flex-col gap-4">
                    <div>
                        <div className="text-xs md:text-sm font-bold text-indigo-600 uppercase tracking-wide mb-1">Market Intelligence</div>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
                            {isGlobalView ? "Global Insights Dashboard" : `${selectedCategory} Landscape`}
                        </h1>
                        <p className="text-gray-500 mt-2 text-sm md:text-lg max-w-3xl">
                            {isGlobalView
                                ? `Real-time analysis across ${pulse?.total_products || 0} products, ${pulse?.total_reviews || 0} reviews, and all market categories.`
                                : `Deep-dive into ${selectedCategory} with ${pulse?.total_products || 0} products and ${pulse?.total_reviews || 0} reviews.`
                            }
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Filter size={16} />
                            <span className="font-medium">Filter by Category:</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                onClick={() => setSelectedCategory(null)}
                                variant={isGlobalView ? "default" : "outline"}
                                size="sm"
                                className={isGlobalView ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                            >
                                All Categories
                            </Button>

                            {CATEGORIES.map(cat => (
                                <Button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    variant={selectedCategory === cat ? "default" : "outline"}
                                    size="sm"
                                    className={selectedCategory === cat ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                                >
                                    {cat}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="hidden md:flex gap-3 ml-auto">
                        <Button variant="outline">Export Data</Button>
                        <Button className="bg-indigo-600 hover:bg-indigo-700">Subscribe to Insights</Button>
                    </div>
                </div>

                {/* Pulse Stats Grid */}
                {pulse && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Market Sentiment</div>
                                        <div className="text-3xl font-extrabold text-gray-900">{pulse.average_sentiment}</div>
                                        <div className="text-xs text-gray-400 mt-1">Score based on review NLP</div>
                                    </div>
                                    <div className="p-2 bg-green-50 rounded-lg">
                                        <Activity className="text-green-600" size={18} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Active Products</div>
                                        <div className="text-3xl font-extrabold text-gray-900">{pulse.total_products}</div>
                                        <div className="text-xs text-gray-400 mt-1">Verified companies</div>
                                    </div>
                                    <div className="p-2 bg-indigo-50 rounded-lg">
                                        <Users className="text-indigo-600" size={18} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Total Reviews</div>
                                        <div className="text-3xl font-extrabold text-gray-900">{pulse.total_reviews}</div>
                                        <div className="text-xs text-gray-400 mt-1">Last 30 days activity</div>
                                    </div>
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <MessageSquare className="text-blue-600" size={18} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-100">
                            <CardContent className="p-6">
                                <div className="text-xs text-purple-700 uppercase tracking-wide font-bold mb-1">Top Trending</div>
                                <div className="text-xl font-bold text-purple-900 truncate">
                                    {pulse?.trending_products?.[0]?.name || "N/A"}
                                </div>
                                <Badge className="mt-2 bg-purple-100 text-purple-700 text-[10px] border-purple-200">
                                    {pulse?.trending_products?.[0]?.upvotes || 0} upvotes
                                </Badge>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Main Quadrant Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">
                            {isGlobalView ? "Global Competitive Landscape" : `${selectedCategory} Competitive Landscape`}
                        </CardTitle>
                        <p className="text-sm text-gray-500 mt-1">
                            {isGlobalView
                                ? "Visualizing all products across maturity and traction axes."
                                : "Products positioned by market maturity vs. growth momentum."
                            }
                        </p>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="h-96 flex items-center justify-center text-gray-400">Loading quadrant data...</div>
                        ) : data.length === 0 ? (
                            <div className="h-96 flex items-center justify-center text-gray-400">No data available for this selection.</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={400}>
                                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis
                                        type="number"
                                        dataKey="traction_score"
                                        name="Traction"
                                        domain={[0, 100]}
                                        tick={{ fontSize: 12, fill: '#6B7280' }}
                                        label={{ value: 'Traction Score →', position: 'bottom', offset: 0, style: { fontSize: 12, fill: '#6B7280' } }}
                                    />
                                    <YAxis
                                        type="number"
                                        dataKey="maturity_score"
                                        name="Maturity"
                                        domain={[0, 100]}
                                        tick={{ fontSize: 12, fill: '#6B7280' }}
                                        label={{ value: '← Maturity Score', angle: -90, position: 'left', offset: 0, style: { fontSize: 12, fill: '#6B7280' } }}
                                    />
                                    <ReferenceLine x={50} stroke="#D1D5DB" strokeDasharray="5 5" />
                                    <ReferenceLine y={50} stroke="#D1D5DB" strokeDasharray="5 5" />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                                                        <p className="font-semibold text-gray-900 mb-1">{data.company_name}</p>
                                                        <p className="text-xs text-gray-600">Traction: {data.traction_score}</p>
                                                        <p className="text-xs text-gray-600">Maturity: {data.maturity_score}</p>
                                                        <p className="text-xs text-indigo-600 mt-1 font-medium">{data.quadrant}</p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Scatter name="Companies" data={data} fill="#6366f1">
                                        {data.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={
                                                    entry.quadrant === 'LEADER' ? '#10B981' :
                                                        entry.quadrant === 'CHALLENGER' ? '#6366f1' :
                                                            entry.quadrant === 'NICHE' ? '#F59E0B' : '#6B7280'
                                                }
                                            />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* GLOBAL INSIGHTS (Always Visible) */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Global Market Insights</h2>
                    <p className="text-sm text-gray-600 mb-6">
                        These insights analyze {isGlobalView ? "all products" : `products filtered by ${selectedCategory}`} across the platform.
                    </p>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <MomentumChart data={pulse?.momentum || []} />
                        <HiddenGems products={pulse?.hidden_gems || []} />
                    </div>
                </div>

                {/* CATEGORY-SPECIFIC INSIGHTS */}
                {!isGlobalView && pulse && (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Deep Dive: {selectedCategory}</h2>
                        <p className="text-sm text-gray-600 mb-6">
                            Detailed analytics specific to the {selectedCategory} category.
                        </p>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <SentimentHeatmap data={pulse.sentiment_heatmap || []} />
                            <PersonaBreakdown data={pulse.personas || []} />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                            <FeatureGapMatrix data={pulse.feature_gap || []} />
                            <TechStackCloud data={pulse.tech_stack || []} />
                            <MarketSplitCard data={pulse.market_split} />
                        </div>
                    </div>
                )}

                {isGlobalView && (
                    <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100">
                        <CardContent className="p-8 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 mb-3">
                                <Filter className="text-indigo-600" size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Select a Category for Deep Insights</h3>
                            <p className="text-sm text-gray-600 max-w-xl mx-auto mb-4">
                                Category-specific insights like Sentiment Analysis, Tech Stack, and Feature Gaps are available when you filter by a specific category above.
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Trending Products */}
                {pulse?.trending_products && pulse.trending_products.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <TrendingUp size={16} className="text-indigo-600" />
                                Trending Products
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-3">
                                {pulse.trending_products.map((product: any) => (
                                    <div key={product.id} className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200">
                                        <div className="font-semibold text-gray-900 mb-1">{product.name}</div>
                                        <div className="text-xs text-gray-500 mb-3 line-clamp-2">{product.description}</div>
                                        <div className="flex items-center justify-between">
                                            <Badge variant="secondary" className="text-[10px]">{product.upvotes} upvotes</Badge>
                                            <Link href={`/launches/${product.id}`}>
                                                <Button variant="ghost" size="sm" className="h-7 text-xs">
                                                    View <ArrowUpRight size={12} className="ml-1" />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

            </div>
        </PageShell>
    );
}
