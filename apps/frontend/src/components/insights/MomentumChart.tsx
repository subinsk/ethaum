"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { TrendingUp } from "lucide-react";

interface MomentumChartProps {
    data: { date: string; count: number }[];
}

export function MomentumChart({ data }: MomentumChartProps) {
    if (!data || data.length === 0) {
        return (
            <Card className="h-full">
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp size={16} className="text-indigo-600" />
                        Momentum Velocity
                    </CardTitle>
                </CardHeader>
                <CardContent className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
                    No momentum data available
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="h-[300px]">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp size={16} className="text-indigo-600" />
                    Momentum Velocity (30 Days)
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    Tracking the daily growth velocity of upvotes and reviews. This chart highlights products that are currently trending up.
                </p>
            </CardHeader>
            <CardContent className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis
                            dataKey="date"
                            tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            tick={{ fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis hide />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelFormatter={(label) => new Date(label).toLocaleDateString()}
                        />
                        <Line
                            type="monotone"
                            dataKey="count"
                            stroke="#6366f1"
                            strokeWidth={3}
                            dot={{ r: 3, fill: '#6366f1' }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
