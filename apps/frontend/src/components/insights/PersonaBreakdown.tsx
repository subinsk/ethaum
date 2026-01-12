"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Users } from "lucide-react";

interface PersonaPoint {
    role: string;
    count: number;
    percentage: number;
    [key: string]: any;
}

interface PersonaBreakdownProps {
    data: PersonaPoint[];
}

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export function PersonaBreakdown({ data }: PersonaBreakdownProps) {
    return (
        <Card className="h-[300px]">
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <Users size={16} className="text-indigo-600" />
                    Who Uses This?
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    Breakdown of verified roles. Helps you understand if these tools are for startups or enterprises.
                </p>
            </CardHeader>
            <CardContent className="h-[220px] w-full relative">
                {(!data || data.length === 0) ? (
                    <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No persona data available.</div>
                ) : (
                    <>
                        <div className="absolute inset-0 flex items-center justify-center pb-8 pointer-events-none">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900">{data.reduce((acc, curr) => acc + curr.count, 0)}</div>
                                <div className="text-[10px] uppercase tracking-wide text-gray-500 font-medium">Users</div>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="role"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.role === 'Enterprise' ? '#4f46e5' : '#f97316'} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: number | undefined, name: string | undefined) => [`${value} Users`, name || 'Unknown']}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
