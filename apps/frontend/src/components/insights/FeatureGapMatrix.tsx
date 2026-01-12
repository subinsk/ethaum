"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { CheckSquare } from "lucide-react";

interface FeatureGap {
    feature_name: string;
    coverage_percentage: number;
}

interface FeatureGapMatrixProps {
    data: FeatureGap[];
}

export function FeatureGapMatrix({ data }: FeatureGapMatrixProps) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <CheckSquare size={16} className="text-indigo-600" />
                    Feature Adoption Rates
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    The percentage of products in this category that offer these key capabilities. High % = Standard.
                </p>
            </CardHeader>
            <CardContent>
                {(!data || data.length === 0) ? (
                    <div className="text-sm text-muted-foreground text-center py-8">No feature data.</div>
                ) : (
                    <div className="space-y-5">
                        {data.slice(0, 5).map((item) => (
                            <div key={item.feature_name}>
                                <div className="flex justify-between text-sm mb-1.5 items-end">
                                    <span className="font-medium text-gray-700">{item.feature_name}</span>
                                    <div className="text-right">
                                        <span className="text-gray-900 font-bold">{item.coverage_percentage}%</span>
                                        {item.coverage_percentage < 30 && (
                                            <span className="ml-2 text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded font-medium border border-amber-100">RARE</span>
                                        )}
                                    </div>
                                </div>
                                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${item.coverage_percentage > 70 ? 'bg-emerald-500' :
                                                item.coverage_percentage < 30 ? 'bg-purple-500' : 'bg-indigo-500'
                                            }`}
                                        style={{ width: `${item.coverage_percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
