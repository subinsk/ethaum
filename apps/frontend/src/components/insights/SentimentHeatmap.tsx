"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { ThermometerSun } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";

interface SentimentPoint {
    topic: string;
    sentiment: number;
    intensity: number;
}

interface SentimentHeatmapProps {
    data: SentimentPoint[];
}

export function SentimentHeatmap({ data }: SentimentHeatmapProps) {
    const getColor = (sentiment: number) => {
        if (sentiment >= 80) return "bg-emerald-500";
        if (sentiment >= 60) return "bg-emerald-400";
        if (sentiment >= 40) return "bg-yellow-400";
        if (sentiment >= 20) return "bg-orange-400";
        return "bg-red-500";
    };

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <ThermometerSun size={16} className="text-indigo-600" />
                    Review Sentiment Heatmap
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    What are users talking about? Visualizing average sentiment across key topics.
                </p>
            </CardHeader>
            <CardContent>
                {(!data || data.length === 0) ? (
                    <div className="text-sm text-muted-foreground text-center py-8">Not enough review data.</div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                        {data.map((item) => (
                            <Tooltip content={`${item.sentiment}% positive sentiment for ${item.topic}`} key={item.topic}>
                                <div className="relative overflow-hidden rounded-xl border border-border/50 bg-gray-50/50 p-3 transition-all hover:shadow-md hover:border-indigo-100 group cursor-default">
                                    <div className={`absolute top-0 right-0 p-1.5 opacity-10 group-hover:opacity-20 transition-opacity ${getColor(item.sentiment).replace('bg-', 'text-')}`}>
                                        <ThermometerSun size={40} />
                                    </div>

                                    <div className="relative z-10">
                                        <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">{item.topic}</div>
                                        <div className={`text-2xl font-bold ${item.sentiment >= 60 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {item.sentiment}%
                                        </div>
                                    </div>

                                    <div className="mt-3 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${getColor(item.sentiment)} transition-all duration-1000 ease-out`}
                                            style={{ width: `${item.sentiment}%` }}
                                        />
                                    </div>
                                </div>
                            </Tooltip>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
