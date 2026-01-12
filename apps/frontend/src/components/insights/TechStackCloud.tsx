"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Code2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface TechStackPoint {
    tech: string;
    count: number;
}

interface TechStackCloudProps {
    data: TechStackPoint[];
}

export function TechStackCloud({ data }: TechStackCloudProps) {
    // Normalizing size for tag cloud effect (simple version)
    const maxCount = data?.length ? Math.max(...data.map(d => d.count)) : 0;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <Code2 size={16} className="text-indigo-600" />
                    Popular Tech Stack
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                    The most common technologies and frameworks used to build products in this space.
                </p>
            </CardHeader>
            <CardContent>
                {(!data || data.length === 0) ? (
                    <div className="text-sm text-muted-foreground text-center py-4">No tech stack data.</div>
                ) : (
                    <div className="flex flex-wrap gap-2 justify-center py-2 h-[200px] overflow-auto content-start">
                        {data.map((item) => {
                            const sizeClass = item.count > maxCount * 0.8 ? "text-sm px-3 py-1.5" :
                                item.count > maxCount * 0.4 ? "text-xs px-2.5 py-1" : "text-[10px] px-2 py-0.5";

                            const isPopular = item.count > maxCount * 0.5;

                            return (
                                <Badge
                                    key={item.tech}
                                    variant="secondary"
                                    className={`
                                        ${sizeClass} transition-all hover:scale-105 cursor-default
                                        ${isPopular
                                            ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-indigo-200"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200 border-gray-200"} 
                                        border font-medium
                                    `}
                                >
                                    {item.tech}
                                    {isPopular && <span className="ml-1.5 opacity-60 text-[0.8em] font-light">×{item.count}</span>}
                                </Badge>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
