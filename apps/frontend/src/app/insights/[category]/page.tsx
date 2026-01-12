"use client";

import { use, useEffect, useState } from "react";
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
import { ArrowUpRight, TrendingUp, Users, MessageSquare, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { MomentumChart } from "@/components/insights/MomentumChart";
import { HiddenGems } from "@/components/insights/HiddenGems";
import { SentimentHeatmap } from "@/components/insights/SentimentHeatmap";
import { PersonaBreakdown } from "@/components/insights/PersonaBreakdown";
import { FeatureGapMatrix } from "@/components/insights/FeatureGapMatrix";
import { TechStackCloud } from "@/components/insights/TechStackCloud";
import { MarketSplitCard } from "@/components/insights/MarketSplitCard";

const COLORS = ['#10B981', '#6B7280', '#EF4444']; // Green, Gray, Red

export default function InsightsPage({ params }: { params: Promise<{ category: string }> }) {
    const { category } = use(params);
    const decodedCategory = decodeURIComponent(category);
    const [data, setData] = useState<any[]>([]);
    const [pulse, setPulse] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetchQuadrant(decodedCategory),
            fetchMarketPulse(decodedCategory)
        ]).then(([quadrantRes, pulseRes]) => {
            setData(quadrantRes || []);
            setPulse(pulseRes);
            setLoading(false);
        });
    }, [decodedCategory]);

    // Derived Lists
    const leaders = data.filter(d => d.maturity_score > 50 && d.traction_score > 50);
    const contenders = data.filter(d => d.maturity_score > 50 && d.traction_score <= 50);

    const sentimentData = pulse ? [
        { name: 'Positive', value: pulse.sentiment_breakdown.positive },
        { name: 'Neutral', value: pulse.sentiment_breakdown.neutral },
        { name: 'Negative', value: pulse.sentiment_breakdown.negative },
    ] : [];

    return (
        <PageShell>
            <div className="max-w-7xl mx-auto space-y-8 pb-12">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <div className="text-xs md:text-sm font-bold text-indigo-600 uppercase tracking-wide mb-1">Market Intelligence</div>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 capitalize tracking-tight">{decodedCategory} Landscape</h1>
                        <p className="text-gray-500 mt-2 text-sm md:text-lg max-w-2xl">
                            Real-time market analysis based on {pulse?.total_reviews || 0} authenticated reviews and {pulse?.total_products || 0} active products.
                        </p>
                    </div>
                    <div className="hidden md:flex gap-3">
                        <Button variant="outline">Export Data</Button>
                        <Button className="bg-indigo-600 hover:bg-indigo-700">Subscribe into Insights</Button>
                    </div>
                </div>

                {/* Pulse Stats Grid */}
                {pulse && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Market Sentiment</p>
                                        <h3 className="text-2xl font-bold text-gray-900 mt-2">{pulse.average_sentiment}</h3>
                                    </div>
                                    <div className={`p-2 rounded-lg ${pulse.average_sentiment > 60 ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                        <Activity size={20} />
                                    </div>
                                </div>
                                <div className="mt-4 text-xs text-gray-400">Score based on review NLP</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Active Products</p>
                                        <h3 className="text-2xl font-bold text-gray-900 mt-2">{pulse.total_products}</h3>
                                    </div>
                                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                                        <Users size={20} />
                                    </div>
                                </div>
                                <div className="mt-4 text-xs text-gray-400">Verified companies</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-white/50 backdrop-blur border-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Total Reviews</p>
                                        <h3 className="text-2xl font-bold text-gray-900 mt-2">{pulse.total_reviews}</h3>
                                    </div>
                                    <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                                        <MessageSquare size={20} />
                                    </div>
                                </div>
                                <div className="mt-4 text-xs text-gray-400">Last 30 days activity</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-0 shadow-lg shadow-indigo-200">
                            <CardContent className="p-6">
                                <p className="text-indigo-100 text-sm font-medium mb-1">Top Trending</p>
                                {pulse.trending_products.length > 0 ? (
                                    <div>
                                        <div className="text-xl font-bold truncate">{pulse.trending_products[0].name}</div>
                                        <div className="text-xs text-indigo-200 mt-1 truncate">{pulse.trending_products[0].description}</div>
                                        <div className="mt-3 flex items-center gap-1 text-xs bg-white/20 w-fit px-2 py-1 rounded-full">
                                            <TrendingUp size={12} />
                                            +{pulse.trending_products[0].upvotes} upvotes
                                        </div>
                                    </div>
                                ) : (
                                    <div className="opacity-70 text-sm">No trending data</div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Quadrant Chart */}
                    <Card className="lg:col-span-2 h-[600px] relative overflow-hidden bg-white border-gray-200 shadow-sm">
                        <CardHeader>
                            <CardTitle>Competitive Landscape</CardTitle>
                        </CardHeader>
                        <div className="absolute inset-0 pt-16 pointer-events-none flex flex-col p-12 opacity-50 z-0">
                            <div className="flex-1 flex flex-row">
                                <div className="flex-1 border-r border-b border-gray-100 flex items-start justify-start p-4 font-bold text-gray-200 text-2xl uppercase tracking-widest">Niche</div>
                                <div className="flex-1 border-b border-gray-100 flex items-start justify-end p-4 font-bold text-gray-200 text-2xl uppercase tracking-widest">Visionary</div>
                            </div>
                            <div className="flex-1 flex flex-row">
                                <div className="flex-1 border-r border-gray-100 flex items-end justify-start p-4 font-bold text-gray-200 text-2xl uppercase tracking-widest">Contender</div>
                                <div className="flex-1 flex items-end justify-end p-4 font-bold text-gray-200 text-2xl uppercase tracking-widest">Leader</div>
                            </div>
                        </div>

                        <div className="w-full h-full p-4 relative z-10">
                            <ResponsiveContainer width="100%" height="90%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <XAxis type="number" dataKey="traction_score" name="Traction" domain={[0, 100]} hide />
                                    <YAxis type="number" dataKey="maturity_score" name="Maturity" domain={[0, 100]} hide />
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
                                        if (payload && payload.length) {
                                            const d = payload[0].payload;
                                            return (
                                                <div className="bg-white/90 backdrop-blur p-4 rounded-xl border border-gray-200 shadow-xl">
                                                    <p className="font-bold text-gray-900 mb-1">{d.company_id.substring(0, 8)}</p>
                                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-2">{d.quadrant}</p>
                                                    <div className="flex gap-4 text-xs">
                                                        <span>Traction: <b className="text-indigo-600">{d.traction_score}</b></span>
                                                        <span>Maturity: <b className="text-indigo-600">{d.maturity_score}</b></span>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }} />

                                    <Scatter name="Companies" data={data}>
                                        {data.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.maturity_score > 50 && entry.traction_score > 50 ? '#4f46e5' : '#94a3b8'}
                                                stroke="white"
                                                strokeWidth={2}
                                                r={entry.maturity_score > 80 ? 12 : 8}
                                                className="cursor-pointer hover:opacity-80 transition-opacity"
                                                onClick={() => window.location.href = `/company/${entry.company_id}`}
                                            />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Sidebar Analysis */}
                    <div className="space-y-6">
                        {/* Market Split */}
                        <MarketSplitCard data={pulse?.market_split} />

                        {/* Trending List */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <TrendingUp size={16} className="text-indigo-600" />
                                    Trending Products
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {pulse?.trending_products?.length > 0 ? (
                                    <ul className="space-y-4">
                                        {pulse.trending_products.map((p: any) => (
                                            <li key={p.id} className="group cursor-pointer">
                                                <Link href={`/launches/${p.id}`} className="block">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{p.name}</span>
                                                        <Badge variant="secondary" className="text-[10px] h-5">+{p.upvotes}</Badge>
                                                    </div>
                                                    <p className="text-xs text-gray-500 line-clamp-2">{p.description}</p>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-gray-500">No trending products yet.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Deep Dive Section */}
                <div className="space-y-8 animate-in slide-in-from-bottom-10 fade-in duration-700">
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">Deep Dive Analysis</h2>

                    {/* Row 1: Momentum & Gems */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <MomentumChart data={pulse?.momentum} />
                        </div>
                        <div className="lg:col-span-1">
                            <HiddenGems products={pulse?.hidden_gems} />
                        </div>
                    </div>

                    {/* Row 2: Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="col-span-1 lg:col-span-1">
                            <PersonaBreakdown data={pulse?.personas} />
                        </div>
                        <div className="col-span-1 lg:col-span-1">
                            <FeatureGapMatrix data={pulse?.feature_gap} />
                        </div>
                        <div className="col-span-1 lg:col-span-1">
                            <TechStackCloud data={pulse?.tech_stack} />
                        </div>
                        <div className="col-span-1 lg:col-span-1">
                            <SentimentHeatmap data={pulse?.sentiment_heatmap} />
                        </div>
                    </div>
                </div>
            </div>
        </PageShell>
    );
}
