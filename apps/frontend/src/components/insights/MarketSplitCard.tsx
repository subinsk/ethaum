"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Building2, Rocket } from "lucide-react";
import Link from "next/link";

interface ProductSimple {
    id: string;
    name: string;
}

interface MarketSplit {
    startup_winners: ProductSimple[];
    enterprise_winners: ProductSimple[];
}

interface MarketSplitCardProps {
    data: MarketSplit | null;
}

export function MarketSplitCard({ data }: MarketSplitCardProps) {
    return (
        <Card className="h-full">
            <CardHeader className="pb-2">
                <CardTitle className="text-base text-gray-900">Market Split: Startup vs Enterprise</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    Highest-rated tools specifically preferred by Startups versus larger Enterprises.
                </p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Startups */}
                <div className="bg-orange-50 rounded-xl p-4 border border-orange-100/50">
                    <div className="flex items-center gap-2 mb-4 text-orange-800 font-semibold text-sm">
                        <div className="p-1.5 bg-white rounded-md shadow-sm text-orange-600 border border-orange-100">
                            <Rocket size={14} />
                        </div>
                        Best for Startups
                    </div>
                    {data?.startup_winners?.length ? (
                        <div className="space-y-3">
                            {data.startup_winners.map((p, i) => (
                                <Link key={p.id} href={`/launches/${p.id}`} className="flex items-center gap-3 group bg-white p-2 rounded-lg border border-transparent hover:border-orange-200 shadow-sm transition-all">
                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-600">
                                        {i + 1}
                                    </div>
                                    <span className="text-sm text-gray-700 font-medium group-hover:text-orange-700 truncate">{p.name}</span>
                                </Link>
                            ))}
                        </div>
                    ) : <div className="text-xs text-orange-400 italic py-2">Not enough startup data</div>}
                </div>

                {/* Enterprise */}
                <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100/50">
                    <div className="flex items-center gap-2 mb-4 text-indigo-800 font-semibold text-sm">
                        <div className="p-1.5 bg-white rounded-md shadow-sm text-indigo-600 border border-indigo-100">
                            <Building2 size={14} />
                        </div>
                        Best for Enterprise
                    </div>
                    {data?.enterprise_winners?.length ? (
                        <div className="space-y-3">
                            {data.enterprise_winners.map((p, i) => (
                                <Link key={p.id} href={`/launches/${p.id}`} className="flex items-center gap-3 group bg-white p-2 rounded-lg border border-transparent hover:border-indigo-200 shadow-sm transition-all">
                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-600">
                                        {i + 1}
                                    </div>
                                    <span className="text-sm text-gray-700 font-medium group-hover:text-indigo-700 truncate">{p.name}</span>
                                </Link>
                            ))}
                        </div>
                    ) : <div className="text-xs text-indigo-400 italic py-2">Not enough enterprise data</div>}
                </div>
            </CardContent>
        </Card>
    );
}
