"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Gem, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface HiddenGem {
    id: string;
    name: string;
    description: string;
    rating: number;
    reviews: number;
}

interface HiddenGemsProps {
    products: HiddenGem[];
}

export function HiddenGems({ products }: HiddenGemsProps) {
    return (
        <Card className="h-full bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <Gem size={16} className="text-indigo-600" />
                    Hidden Gems
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    High-potential products with excellent user ratings (+4.0) but fewer than 20 reviews.
                </p>
            </CardHeader>
            <CardContent>
                {(!products || products.length === 0) ? (
                    <div className="text-sm text-muted-foreground text-center py-8">No hidden gems found.</div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        {products.map((p) => (
                            <Link key={p.id} href={`/launches/${p.id}`} className="block group">
                                <div className="bg-white p-3 rounded-xl border border-border/50 shadow-sm transition-all duration-300 hover:shadow-[0_0_15px_rgba(99,102,241,0.15)] hover:border-indigo-200">
                                    <div className="flex justify-between items-start mb-1.5">
                                        <div className="font-semibold text-gray-900 truncate pr-2 group-hover:text-indigo-600 transition-colors">{p.name}</div>
                                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 flex items-center gap-1 h-5 text-[10px] px-1.5 border border-indigo-100">
                                            <Star size={8} fill="currentColor" />
                                            {p.rating}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-gray-500 line-clamp-1 mb-1.5">{p.description}</p>
                                    <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                                        Explored by {p.reviews} users
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
